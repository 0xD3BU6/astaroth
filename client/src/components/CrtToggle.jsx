import { useEffect, useRef, useState } from 'react';

const KEY = 'crt-mode';

/**
 * Retro CRT mode: scanlines, a rolling band, vignette and a slow flicker.
 * Switching it on plays a short "power on" flash, like an old tube waking up.
 * The choice persists in localStorage.
 */
export default function CrtToggle() {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch {
      return false;
    }
  });
  const firstRun = useRef(true);

  useEffect(() => {
    document.body.classList.toggle('crt-on', on);
    try {
      localStorage.setItem(KEY, on ? '1' : '0');
    } catch {
      /* storage unavailable (private mode) — the effect still applies this session */
    }

    // Only play the power-on flash on a real toggle, not on initial hydration.
    if (firstRun.current) {
      firstRun.current = false;
      return undefined;
    }
    if (!on) return undefined;
    document.body.classList.add('crt-booting');
    const id = setTimeout(() => document.body.classList.remove('crt-booting'), 520);
    return () => {
      clearTimeout(id);
      document.body.classList.remove('crt-booting');
    };
  }, [on]);

  return (
    <>
      <div className="crt-overlay" aria-hidden="true" />
      <button
        className={`crt-toggle ${on ? 'is-on' : ''}`}
        onClick={() => setOn((v) => !v)}
        aria-pressed={on}
        aria-label="Toggle CRT display mode"
        title="Toggle CRT mode"
      >
        <span className="crt-toggle__dot" aria-hidden="true" />
        CRT
      </button>
    </>
  );
}
