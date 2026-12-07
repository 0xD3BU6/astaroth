import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Konami code easter egg. Enter the sequence and the whole page cycles hue
 * while confetti falls. Press it again (or Escape) to stop.
 */
const SEQUENCE = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
  'b', 'a',
];

const COLORS = ['#fd5e3a', '#ea9d34', '#37d99e', '#3e8fb0', '#c4a7e7', '#ea9a97', '#fdfbd4'];

export default function PartyMode() {
  const [on, setOn] = useState(false);
  const [pieces, setPieces] = useState([]);
  const progress = useRef(0);
  const timers = useRef([]);

  const later = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  // Drop a burst of confetti.
  const burst = useCallback(
    (count = 70) => {
      const batch = Array.from({ length: count }, (_, i) => ({
        id: `${Date.now()}-${i}`,
        left: `${Math.random() * 100}vw`,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        duration: 2.4 + Math.random() * 2.2,
        delay: Math.random() * 0.8,
        skew: Math.random() * 40 - 20,
      }));
      setPieces((p) => [...p, ...batch]);
      later(() => setPieces((p) => p.filter((x) => !batch.some((b) => b.id === x.id))), 6000);
    },
    [later]
  );

  useEffect(() => {
    const onKey = (e) => {
      // don't hijack typing in the editor / search box
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;

      if (e.key === 'Escape' && on) {
        setOn(false);
        return;
      }

      const expected = SEQUENCE[progress.current];
      const hit = e.key === expected || e.key.toLowerCase() === String(expected).toLowerCase();
      progress.current = hit ? progress.current + 1 : 0;

      if (progress.current === SEQUENCE.length) {
        progress.current = 0;
        setOn((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [on]);

  // Toggle the body class and keep confetti coming while it's on.
  useEffect(() => {
    document.body.classList.toggle('party-mode', on);
    if (!on) return undefined;
    burst(90);
    const interval = setInterval(() => burst(40), 2600);
    return () => clearInterval(interval);
  }, [on, burst]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      document.body.classList.remove('party-mode');
    },
    []
  );

  if (!on && !pieces.length) return null;

  return (
    <>
      {on && <div className="party-banner" aria-hidden="true">↑↑↓↓←→←→BA — party mode</div>}
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          aria-hidden="true"
          style={{
            left: p.left,
            background: p.color,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            transform: `skewY(${p.skew}deg)`,
          }}
        />
      ))}
    </>
  );
}
