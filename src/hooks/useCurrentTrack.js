import { useState, useEffect, useRef, useCallback } from 'react';
import { getCurrentTrack, pausePlayback, resumePlayback, skipNext, skipPrevious } from '../spotify/api.js';

const POLL_INTERVAL_MS = 2000;

/**
 * Polls Spotify's currently-playing endpoint every 2 seconds.
 * Between polls the progress_ms value is interpolated using requestAnimationFrame
 * so the progress bar moves smoothly.
 *
 * Returns:
 *   track       — the raw Spotify track object (or null)
 *   isPlaying   — boolean
 *   progressMs  — smoothly interpolated playback position in ms
 *   durationMs  — total track duration in ms
 *   loading     — true on first fetch
 *   error       — string or null
 *   controls    — { pause, resume, next, previous }
 */
export function useCurrentTrack() {
  const [track, setTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressMs, setProgressMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Refs used by the rAF interpolation loop so it doesn't need state in its closure
  const rafRef = useRef(null);
  const interpolationRef = useRef({ baseProgress: 0, baseTime: 0, playing: false, duration: 0 });
  const backOffRef = useRef(POLL_INTERVAL_MS);
  const pollTimerRef = useRef(null);

  // -------------------------------------------------------------------------
  // rAF-driven smooth progress
  // -------------------------------------------------------------------------
  const startInterpolation = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const tick = () => {
      const { baseProgress, baseTime, playing, duration } = interpolationRef.current;
      if (!playing || duration === 0) return;

      const elapsed = Date.now() - baseTime;
      const interpolated = Math.min(baseProgress + elapsed, duration);
      setProgressMs(interpolated);

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const stopInterpolation = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // -------------------------------------------------------------------------
  // Poll Spotify
  // -------------------------------------------------------------------------
  const poll = useCallback(async () => {
    const data = await getCurrentTrack();

    if (data?._rateLimited) {
      // Back off for the retry-after period
      backOffRef.current = (data.retryAfter ?? 5) * 1000;
      setError('Rate limited by Spotify — pausing updates briefly.');
      schedulePoll();
      return;
    }

    backOffRef.current = POLL_INTERVAL_MS;
    setError(null);
    setLoading(false);

    if (!data || data.currently_playing_type !== 'track') {
      setTrack(null);
      setIsPlaying(false);
      stopInterpolation();
      schedulePoll();
      return;
    }

    const item = data.item;
    const playing = data.is_playing;
    const duration = item?.duration_ms ?? 0;
    const progress = data.progress_ms ?? 0;

    setTrack(item ?? null);
    setIsPlaying(playing);
    setDurationMs(duration);
    setProgressMs(progress);

    interpolationRef.current = {
      baseProgress: progress,
      baseTime: Date.now(),
      playing,
      duration,
    };

    if (playing) {
      startInterpolation();
    } else {
      stopInterpolation();
    }

    schedulePoll();
  }, [startInterpolation, stopInterpolation]); // eslint-disable-line react-hooks/exhaustive-deps

  const schedulePoll = useCallback(() => {
    if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    pollTimerRef.current = setTimeout(poll, backOffRef.current);
  }, [poll]);

  useEffect(() => {
    poll(); // kick off immediately
    return () => {
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
      stopInterpolation();
    };
  }, [poll, stopInterpolation]);

  // -------------------------------------------------------------------------
  // Playback controls — optimistic UI update then re-poll quickly
  // -------------------------------------------------------------------------
  const controls = {
    pause: async () => {
      await pausePlayback();
      setIsPlaying(false);
      stopInterpolation();
      // Re-poll after a short delay to sync state
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
      pollTimerRef.current = setTimeout(poll, 500);
    },
    resume: async () => {
      await resumePlayback();
      setIsPlaying(true);
      interpolationRef.current = { ...interpolationRef.current, playing: true, baseTime: Date.now() };
      startInterpolation();
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
      pollTimerRef.current = setTimeout(poll, 500);
    },
    next: async () => {
      await skipNext();
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
      pollTimerRef.current = setTimeout(poll, 800);
    },
    previous: async () => {
      await skipPrevious();
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
      pollTimerRef.current = setTimeout(poll, 800);
    },
  };

  return { track, isPlaying, progressMs, durationMs, loading, error, controls };
}
