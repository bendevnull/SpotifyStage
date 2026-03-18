import { generateCodeVerifier, generateCodeChallenge } from './pkce.js';

const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
const REDIRECT_URI = import.meta.env.VITE_REDIRECT_URI;
const SCOPES = [
  'user-read-currently-playing',
  'user-read-playback-state',
  'user-modify-playback-state',
].join(' ');

const TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token';
const AUTH_ENDPOINT = 'https://accounts.spotify.com/authorize';

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'smm_access_token',
  REFRESH_TOKEN: 'smm_refresh_token',
  EXPIRES_AT: 'smm_expires_at',
  CODE_VERIFIER: 'smm_code_verifier',
};

// ---------------------------------------------------------------------------
// Login — redirects to Spotify
// ---------------------------------------------------------------------------
export async function login() {
  const verifier = generateCodeVerifier();
  const challenge = await generateCodeChallenge(verifier);

  localStorage.setItem(STORAGE_KEYS.CODE_VERIFIER, verifier);

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    scope: SCOPES,
  });

  window.location.href = `${AUTH_ENDPOINT}?${params.toString()}`;
}

// ---------------------------------------------------------------------------
// Handle the OAuth callback — exchange code for tokens
// ---------------------------------------------------------------------------
export async function handleCallback(code) {
  const verifier = localStorage.getItem(STORAGE_KEYS.CODE_VERIFIER);
  if (!verifier) throw new Error('Code verifier missing. Make sure the app was opened and redirected within the same browser.');

  const body = new URLSearchParams({
    client_id: CLIENT_ID,
    grant_type: 'authorization_code',
    code,
    redirect_uri: REDIRECT_URI,
    code_verifier: verifier,
  });

  const response = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Token exchange failed: ${err}`);
  }

  const data = await response.json();
  _storeTokens(data);
  localStorage.removeItem(STORAGE_KEYS.CODE_VERIFIER);
  // Remove ?code=... from the URL without triggering a reload
  window.history.replaceState({}, document.title, window.location.pathname);
}

// ---------------------------------------------------------------------------
// Get a valid access token, refreshing if necessary
// ---------------------------------------------------------------------------
export async function getValidToken() {
  const expiresAt = parseInt(localStorage.getItem(STORAGE_KEYS.EXPIRES_AT) ?? '0', 10);
  const now = Date.now();
  const BUFFER_MS = 60_000; // refresh 1 minute before expiry

  if (now < expiresAt - BUFFER_MS) {
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  }

  return refreshAccessToken();
}

// ---------------------------------------------------------------------------
// Silently refresh using the stored refresh token
// ---------------------------------------------------------------------------
export async function refreshAccessToken() {
  const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  if (!refreshToken) return null;

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: CLIENT_ID,
  });

  const response = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!response.ok) {
    logout();
    return null;
  }

  const data = await response.json();
  _storeTokens(data);
  return data.access_token;
}

// ---------------------------------------------------------------------------
// Logout — clear all stored tokens
// ---------------------------------------------------------------------------
export function logout() {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
}

// ---------------------------------------------------------------------------
// Check whether we have a stored session (may still need refreshing)
// ---------------------------------------------------------------------------
export function isLoggedIn() {
  return !!localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
}

// ---------------------------------------------------------------------------
// Internal helper
// ---------------------------------------------------------------------------
function _storeTokens({ access_token, refresh_token, expires_in }) {
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, access_token);
  if (refresh_token) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refresh_token);
  }
  localStorage.setItem(STORAGE_KEYS.EXPIRES_AT, String(Date.now() + expires_in * 1000));
}
