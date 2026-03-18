import { useEffect, useRef } from 'react';
import styles from './BackgroundBlur.module.css';

/**
 * Full-screen blurred album art backdrop.
 * Crossfades to a new image when the src changes.
 */
export function BackgroundBlur({ src }) {
  const currentRef = useRef(null);
  const nextRef = useRef(null);
  const prevSrc = useRef(null);

  useEffect(() => {
    if (!src || src === prevSrc.current) return;
    prevSrc.current = src;

    const current = currentRef.current;
    const next = nextRef.current;
    if (!current || !next) return;

    next.style.backgroundImage = `url(${src})`;
    next.style.opacity = '0';
    // Force reflow
    void next.offsetHeight;
    next.style.transition = 'opacity 1s ease';
    next.style.opacity = '1';

    const onTransitionEnd = () => {
      current.style.backgroundImage = `url(${src})`;
      current.style.opacity = '1';
      next.style.transition = 'none';
      next.style.opacity = '0';
    };

    next.addEventListener('transitionend', onTransitionEnd, { once: true });
  }, [src]);

  return (
    <div className={styles.wrapper} aria-hidden="true">
      <div ref={currentRef} className={styles.layer} />
      <div ref={nextRef} className={styles.layer} />
      <div className={styles.overlay} />
    </div>
  );
}
