import { useEffect, useRef, useState } from 'react';

/**
 * Fade-and-rise an element in as it scrolls into view.
 *
 * Returns [ref, visible] rather than toggling a class imperatively: the
 * element's className is owned by React, so a classList.add() here would be
 * wiped the next time the component re-rendered.
 */
export function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    // If the ref never attached, fail open — never leave content invisible.
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.05 }
    );
    observer.observe(el);
    // Safety net: if the observer somehow never fires, reveal anyway.
    const failsafe = setTimeout(() => setVisible(true), 1200);
    return () => {
      observer.disconnect();
      clearTimeout(failsafe);
    };
  }, []);

  return [ref, visible];
}
