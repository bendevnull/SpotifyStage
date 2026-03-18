import { useState, useEffect, useRef } from 'react';
import { AlbumArt } from './AlbumArt.jsx';
import { TrackInfo } from './TrackInfo.jsx';
import { ProgressBar } from './ProgressBar.jsx';
import { Controls } from './Controls.jsx';
import { Clock } from './Clock.jsx';
import { BackgroundBlur } from './BackgroundBlur.jsx';
import { Settings } from './Settings.jsx';
import { useCurrentTrack } from '../hooks/useCurrentTrack.js';
import { useSettings } from '../context/SettingsContext.jsx';
import styles from './NowPlaying.module.css';

function SettingsToggleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true">
      <path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.47.47 0 0 0-.59.22L2.74 8.87a.47.47 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.47.47 0 0 0-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
    </svg>
  );
}

export function NowPlaying() {
  const { track, isPlaying, progressMs, durationMs, loading, error, controls } = useCurrentTrack();
  const { settings } = useSettings();
  const [showSettings, setShowSettings] = useState(false);

  const CURSOR_HIDE_DELAY_MS = 500;

  // Hide cursor
  const cursorTimer = useRef(null);
  useEffect(() => {
    const showCursor = () => {
      document.body.style.cursor = '';
      clearTimeout(cursorTimer.current);
      cursorTimer.current = setTimeout(() => {
        document.body.style.cursor = 'none';
      }, CURSOR_HIDE_DELAY_MS);
    };
    document.addEventListener('mousemove', showCursor);
    document.addEventListener('mousedown', showCursor);
    // Start the timer immediately so cursor hides on load if untouched
    cursorTimer.current = setTimeout(() => {
      document.body.style.cursor = 'none';
    }, CURSOR_HIDE_DELAY_MS);
    return () => {
      document.removeEventListener('mousemove', showCursor);
      document.removeEventListener('mousedown', showCursor);
      clearTimeout(cursorTimer.current);
      document.body.style.cursor = '';
    };
  }, []);

  const artSrc = track?.album?.images?.[0]?.url ?? null;

  // Hold back the displayed content until the new album art is fully loaded,
  // so the track name, album art, and background all flip at the same moment.
  const [displayedTrack, setDisplayedTrack] = useState(null);
  const [displayedArtSrc, setDisplayedArtSrc] = useState(null);
  const committedArtRef = useRef(null);

  useEffect(() => {
    if (!track) {
      setDisplayedTrack(null);
      setDisplayedArtSrc(null);
      committedArtRef.current = null;
      return;
    }

    // Same album art already on screen — update text info immediately
    if (!artSrc || artSrc === committedArtRef.current) {
      setDisplayedTrack(track);
      return;
    }

    // New art URL — preload the image before committing anything visible
    let cancelled = false;
    const img = new Image();
    const commit = () => {
      if (cancelled) return;
      committedArtRef.current = artSrc;
      setDisplayedArtSrc(artSrc);
      setDisplayedTrack(track);
    };
    img.onload = commit;
    img.onerror = commit; // don't get permanently stuck on a failed image
    img.src = artSrc;

    return () => {
      cancelled = true;
      img.onload = null;
      img.onerror = null;
    };
  }, [track?.id, artSrc]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={styles.root}>
      {/* Background layer */}
      {settings.showBgBlur && displayedArtSrc && <BackgroundBlur src={displayedArtSrc} />}

      {/* Main content — left-aligned, vertically centered */}
      <main className={styles.content} aria-label="Now playing">
        {(loading || (!displayedTrack && !!track)) ? (
          <p className={styles.idle}>Connecting to Spotify…</p>
        ) : !displayedTrack ? (
          <div className={styles.idleBlock}>
            <p className={styles.idle}>Nothing playing right now.</p>
            <p className={styles.idleSub}>Start playing a track on Spotify to see it here.</p>
          </div>
        ) : (
          <div className={styles.card}>
            <AlbumArt src={displayedArtSrc} alt={`${displayedTrack.name} album art`} />
            <div className={styles.details}>
              <TrackInfo
                track={displayedTrack}
                showAlbumName={settings.showAlbumName}
              />
              <div className={styles.progressWrap}>
                <ProgressBar progressMs={progressMs} durationMs={durationMs} />
              </div>
              {settings.showControls && (
                <Controls isPlaying={isPlaying} controls={controls} />
              )}
            </div>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className={styles.errorBanner} role="alert">{error}</div>
        )}
      </main>

      {/* Clock when nothing is playing and showClock is on */}

      {/* Top-right controls */}
      <div className={`${styles.overlay} ${showSettings ? styles.overlayOpen : ''}`}>
        <button
          className={styles.settingsBtn}
          onClick={() => setShowSettings((v) => !v)}
          aria-label="Toggle settings"
          aria-expanded={showSettings}
          title="Settings"
        >
          <SettingsToggleIcon />
        </button>
        <div className={`${styles.settingsPanelWrap} ${showSettings ? styles.settingsPanelOpen : ''}`}>
          <Settings />
        </div>
      </div>

      {/* Bottom bar — Spotify logo left, clock right, naturally centered */}
      <div className={styles.bottomBar}>
        <div aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.516 17.32a.748.748 0 0 1-1.03.25c-2.818-1.723-6.365-2.112-10.541-1.157a.749.749 0 0 1-.333-1.462c4.571-1.044 8.492-.594 11.655 1.339a.748.748 0 0 1 .249 1.03zm1.472-3.274a.936.936 0 0 1-1.288.308c-3.225-1.982-8.142-2.557-11.958-1.399a.937.937 0 0 1-.543-1.792c4.358-1.323 9.776-.682 13.481 1.594a.937.937 0 0 1 .308 1.289zm.127-3.408c-3.868-2.297-10.246-2.509-13.942-1.388a1.123 1.123 0 0 1-.652-2.147c4.244-1.29 11.298-1.04 15.757 1.605a1.122 1.122 0 1 1-1.163 1.93z"/>
          </svg>
        </div>
        {settings.showClock && <Clock />}
      </div>
    </div>
  );
}
