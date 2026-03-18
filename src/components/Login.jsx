import { login } from '../spotify/auth.js';
import styles from './Login.module.css';

function SpotifyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="1.2em" height="1.2em" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424a.623.623 0 0 1-.857.207c-2.348-1.435-5.304-1.76-8.785-.964a.623.623 0 1 1-.277-1.215c3.809-.87 7.076-.496 9.712 1.115a.623.623 0 0 1 .207.857zm1.224-2.722a.78.78 0 0 1-1.072.257c-2.687-1.652-6.785-2.131-9.965-1.166a.78.78 0 0 1-.973-.519.781.781 0 0 1 .519-.972c3.632-1.102 8.147-.568 11.234 1.328a.78.78 0 0 1 .257 1.072zm.105-2.835C14.692 8.95 9.375 8.775 6.297 9.71a.937.937 0 1 1-.543-1.793c3.563-1.08 9.488-.872 13.234 1.297a.937.937 0 0 1-.073 1.653z" />
    </svg>
  );
}

export function Login({ error }) {
  return (
    <div className={styles.root}>
      <div className={styles.card}>
        <div className={styles.appName}>Spotify Stage</div>
        <p className={styles.tagline}>A clean, full-screen Spotify display for your TV or desktop.</p>
        {error && (
          <div className={styles.error} role="alert">
            <strong>Authentication failed:</strong> {error}
          </div>
        )}
        <button className={styles.loginBtn} onClick={login}>
          <SpotifyIcon />
          Connect with Spotify
        </button>
        <p className={styles.note}>
          You'll be redirected to Spotify to authorize. No data is stored on any server.
        </p>
      </div>
    </div>
  );
}
