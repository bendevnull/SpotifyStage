import { useState, useEffect, useRef } from 'react';
import styles from './Clock.module.css';

function pad(n) {
  return String(n).padStart(2, '0');
}

/**
 * Single animated character — fades out showing old value,
 * then fades in showing the new value when it changes.
 */
function AnimatedChar({ value, className }) {
  const [shown, setShown] = useState(value);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'out' | 'in'
  const pending = useRef(value);
  const prev = useRef(value);

  useEffect(() => {
    if (value !== prev.current) {
      pending.current = value;
      prev.current = value;
      setPhase('out');
    }
  }, [value]);

  function onAnimEnd() {
    if (phase === 'out') {
      setShown(pending.current);
      setPhase('in');
    } else {
      setPhase('idle');
    }
  }

  const animCls =
    phase === 'out' ? styles.charOut : phase === 'in' ? styles.charIn : '';

  return (
    <span
      className={[className, animCls].filter(Boolean).join(' ')}
      onAnimationEnd={onAnimEnd}
    >
      {shown}
    </span>
  );
}

/**
 * Colon that fades out then back in whenever the hour changes.
 */
function AnimatedColon({ trigger }) {
  const [phase, setPhase] = useState('idle');
  const prev = useRef(trigger);

  useEffect(() => {
    if (trigger !== prev.current) {
      prev.current = trigger;
      setPhase('out');
    }
  }, [trigger]);

  function onAnimEnd() {
    if (phase === 'out') {
      setPhase('in');
    } else {
      setPhase('idle');
    }
  }

  const animCls = phase === 'out' ? styles.charOut : phase === 'in' ? styles.charIn : '';

  return (
    <span
      className={[styles.colon, animCls].filter(Boolean).join(' ')}
      onAnimationEnd={onAnimEnd}
    >
      :
    </span>
  );
}

export function Clock() {
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const rawHour = time.getHours();
  const h12 = rawHour % 12 || 12;
  const minutes = pad(time.getMinutes());
  const ampm = rawHour >= 12 ? 'PM' : 'AM';

  // U+2007 FIGURE SPACE  same width as a digit in tabular-nums fonts
  const hourStr = String(h12).padStart(2, '\u2007');

  return (
    <div className={styles.clock} aria-live="polite" aria-label="Current time">
      <span className={styles.time}>
        <AnimatedChar value={hourStr[0]} className={styles.digit} />
        <AnimatedChar value={hourStr[1]} className={styles.digit} />
        <AnimatedColon trigger={h12} />
        <AnimatedChar value={minutes[0]} className={styles.digit} />
        <AnimatedChar value={minutes[1]} className={styles.digit} />
      </span>
      <span className={styles.ampm}>
        <AnimatedChar value={ampm[0]} />
        <AnimatedChar value={ampm[1]} />
      </span>
    </div>
  );
}
