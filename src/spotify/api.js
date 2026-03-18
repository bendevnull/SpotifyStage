import { getValidToken, logout } from './auth.js';

const BASE = 'https://api.spotify.com/v1';

// ---------------------------------------------------------------------------
// Internal fetch wrapper — handles auth headers, 401 → logout, 429 back-off
// ---------------------------------------------------------------------------
async function spotifyFetch(path, options = {}) {
  const token = await getValidToken();
  if (!token) return null;

  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  });

  if (response.status === 401) {
    logout();
    return null;
  }

  if (response.status === 429) {
    // Return a sentinel so the caller knows to back off
    const retryAfter = parseInt(response.headers.get('Retry-After') ?? '5', 10);
    return { _rateLimited: true, retryAfter };
  }

  return response;
}

// ---------------------------------------------------------------------------
// Currently playing track
// Returns the parsed JSON body, null if nothing is playing, or
// { _rateLimited: true, retryAfter: N } if rate limited.
// ---------------------------------------------------------------------------
export async function getCurrentTrack() {
  const res = await spotifyFetch('/me/player/currently-playing');
  if (!res) return null;
  if (res._rateLimited) return res;
  if (res.status === 204 || res.status === 404) return null; // nothing playing
  if (!res.ok) return null;
  return res.json();
}

// ---------------------------------------------------------------------------
// Playback controls
// ---------------------------------------------------------------------------
export async function pausePlayback() {
  await spotifyFetch('/me/player/pause', { method: 'PUT' });
}

export async function resumePlayback() {
  await spotifyFetch('/me/player/play', { method: 'PUT' });
}

export async function skipNext() {
  await spotifyFetch('/me/player/next', { method: 'POST' });
}

export async function skipPrevious() {
  await spotifyFetch('/me/player/previous', { method: 'POST' });
}
