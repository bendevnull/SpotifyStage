import styles from './Controls.module.css';

function PrevIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true">
      <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
    </svg>
  );
}

function NextIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true">
      <path d="M6 18l8.5-6L6 6v12zm8.5-6v6h2V6h-2z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true">
      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

export function Controls({ isPlaying, controls }) {
  return (
    <div className={styles.wrapper} role="group" aria-label="Playback controls">
      <button
        className={styles.btn}
        onClick={controls.previous}
        aria-label="Previous track"
        title="Previous"
      >
        <PrevIcon />
      </button>

      {isPlaying ? (
        <button
          className={`${styles.btn} ${styles.primary}`}
          onClick={controls.pause}
          aria-label="Pause"
          title="Pause"
        >
          <PauseIcon />
        </button>
      ) : (
        <button
          className={`${styles.btn} ${styles.primary}`}
          onClick={controls.resume}
          aria-label="Play"
          title="Play"
        >
          <PlayIcon />
        </button>
      )}

      <button
        className={styles.btn}
        onClick={controls.next}
        aria-label="Next track"
        title="Next"
      >
        <NextIcon />
      </button>
    </div>
  );
}
