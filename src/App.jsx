import { useEffect, useState } from 'react';
import { isLoggedIn, handleCallback } from './spotify/auth.js';
import { SettingsProvider } from './context/SettingsContext.jsx';
import { NowPlaying } from './components/NowPlaying.jsx';
import { Login } from './components/Login.jsx';

export default function App() {
  const [authed, setAuthed] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const error = params.get('error');

    if (error) {
      // Spotify returned an error (e.g. user denied access)
      window.history.replaceState({}, document.title, window.location.pathname);
      setAuthError(`Spotify authorization error: ${error}`);
      setInitializing(false);
      return;
    }

    if (code) {
      handleCallback(code)
        .then(() => setAuthed(true))
        .catch((err) => {
          console.error('Auth callback failed:', err);
          setAuthError(err.message);
          // Clean up the code from the URL
          window.history.replaceState({}, document.title, window.location.pathname);
        })
        .finally(() => setInitializing(false));
    } else {
      setAuthed(isLoggedIn());
      setInitializing(false);
    }
  }, []);

  if (initializing) {
    return null;
  }

  return authed ? (
    <SettingsProvider>
      <NowPlaying />
    </SettingsProvider>
  ) : (
    <Login error={authError} />
  );
}
