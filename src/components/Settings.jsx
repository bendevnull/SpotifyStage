import { useSettings } from '../context/SettingsContext.jsx';
import { logout } from '../spotify/auth.js';
import styles from './Settings.module.css';

const OPTIONS = [
  { key: 'showAlbumName', label: 'Album name' },
  { key: 'showControls', label: 'Playback controls' },
  { key: 'showBgBlur', label: 'Background blur' },
  { key: 'showClock', label: 'Clock' },
];

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true">
      <path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.47.47 0 0 0-.59.22L2.74 8.87a.47.47 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.47.47 0 0 0-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
    </svg>
  );
}

export function Settings() {
  const { settings, toggle } = useSettings();

  function handleSignOut() {
    logout();
    window.location.reload();
  }

  return (
    <div className={styles.panel} role="region" aria-label="Display settings">
      <div className={styles.header}>
        <GearIcon />
        <span>Display</span>
      </div>
      <ul className={styles.list}>
        {OPTIONS.map(({ key, label }) => (
          <li key={key} className={styles.item}>
            <label className={styles.label} htmlFor={`setting-${key}`}>
              {label}
            </label>
            <button
              id={`setting-${key}`}
              role="switch"
              aria-checked={settings[key]}
              className={`${styles.toggle} ${settings[key] ? styles.on : ''}`}
              onClick={() => toggle(key)}
              aria-label={`${settings[key] ? 'Disable' : 'Enable'} ${label}`}
            >
              <span className={styles.thumb} />
            </button>
          </li>
        ))}
      </ul>
      <div className={styles.divider} />
      <button className={styles.signOutBtn} onClick={handleSignOut}>
        Sign Out
      </button>
    </div>
  );
}
