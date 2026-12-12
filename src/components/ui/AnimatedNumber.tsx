import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  /** Duration of the smooth easing animation in ms (default 380ms) */
  duration?: number;
  /** Formatter applied to each interpolated frame */
  format?: (val: number) => string;
  /** Animate from 0 on initial mount (useful when entering a Results step) */
  animateOnMount?: boolean;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function formatInrValue(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Smooth ease-out numerical counter for live financial, salary, and DA arrear outputs.
 * Uses requestAnimationFrame, tabular numerals to avoid horizontal jitter,
 * and respects prefers-reduced-motion.
 */
export function AnimatedNumber({
  value,
  duration = 380,
  format = formatInrValue,
  animateOnMount = true,
  prefix = '',
  suffix = '',
  className = '',
}: AnimatedNumberProps) {
  const safeTarget = Number.isFinite(value) ? value : 0;
  const reduced = prefersReducedMotion();

  const [displayValue, setDisplayValue] = useState<number>(() =>
    animateOnMount && !reduced ? 0 : safeTarget
  );
  const currentRef = useRef<number>(animateOnMount && !reduced ? 0 : safeTarget);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (reduced || duration <= 0) {
      currentRef.current = safeTarget;
      setDisplayValue(safeTarget);
      return;
    }

    const from = currentRef.current;
    const delta = safeTarget - from;
    if (Math.abs(delta) < 0.001) {
      currentRef.current = safeTarget;
      setDisplayValue(safeTarget);
      return;
    }

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Smooth cubic ease-out settling curve
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + delta * eased;
      currentRef.current = next;
      setDisplayValue(next);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        currentRef.current = safeTarget;
        setDisplayValue(safeTarget);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [safeTarget, duration, reduced]);

  return (
    <span className={`font-mono-tabular tabular-nums ${className}`}>
      {prefix}
      {format(displayValue)}
      {suffix}
    </span>
  );
}
