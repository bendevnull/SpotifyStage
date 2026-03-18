import { useState, useEffect } from 'react';
import styles from './AlbumArt.module.css';

export function AlbumArt({ src, alt }) {
  const [displayed, setDisplayed] = useState(src);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!src || src === displayed) return;
    setFading(true);
    const t = setTimeout(() => {
      setDisplayed(src);
      setFading(false);
    }, 300);
    return () => clearTimeout(t);
  }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!displayed) {
    return <div className={styles.placeholder} aria-hidden="true" />;
  }

  return (
    <div className={`${styles.wrapper} ${fading ? styles.fading : ''}`}>
      <img
        className={styles.image}
        src={displayed}
        alt={alt ?? 'Album art'}
        draggable="false"
      />
    </div>
  );
}
