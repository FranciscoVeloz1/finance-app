import { useEffect, useRef, useState } from 'react';

const DURATION_MS = 280;

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Eases a displayed amount toward its new value when it changes while mounted (display only; the exact
// string always lands at the end). First paint, reduced motion, and non-numeric values skip the motion.
export function useEasedAmount(target: string | undefined): string | undefined {
  const [shown, setShown] = useState<string | undefined>(target);
  const shownRef = useRef<string | undefined>(target);

  useEffect(() => {
    if (target === undefined) {
      shownRef.current = undefined;
      setShown(undefined);

      return;
    }

    const from = Number(shownRef.current ?? target);
    const to = Number(target);

    if (Number.isNaN(from) || Number.isNaN(to) || from === to || prefersReducedMotion()) {
      shownRef.current = target;
      setShown(target);

      return;
    }

    const start = performance.now();
    let frame = 0;

    function step(now: number) {
      const progress = Math.min((now - start) / DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = progress >= 1 ? target : (from + (to - from) * eased).toFixed(2);

      shownRef.current = next;
      setShown(next);

      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    }

    frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [target]);

  return shown;
}
