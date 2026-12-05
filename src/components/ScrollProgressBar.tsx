import { useEffect, useState } from 'react';
import type { Language } from '../types/portal';

interface ScrollProgressBarProps {
  /** Changing this key resets/recalculates progress on route navigation */
  routeKey: string;
  lang: Language;
}

/**
 * Subtle 3px viewport reading-progress bar fixed to the top of the screen.
 * Uses passive scroll listeners + requestAnimationFrame + GPU-composited scaleX
 * for zero layout shift and smooth tracking inside long-form guides & blogs.
 */
export function ScrollProgressBar({ routeKey, lang }: ScrollProgressBarProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId: number | null = null;

    const measure = () => {
      rafId = null;
      const docEl = document.documentElement;
      const scrollTop = window.scrollY || docEl.scrollTop || 0;
      const scrollable = Math.max(0, docEl.scrollHeight - window.innerHeight);
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      const next = Math.min(100, Math.max(0, (scrollTop / scrollable) * 100));
      setProgress(next);
    };

    const scheduleMeasure = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(measure);
    };

    // Initial measurement after route mount/paint
    scheduleMeasure();
    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [routeKey]);

  const rounded = Math.round(progress);

  return (
    <div
      role="progressbar"
      aria-label={lang === 'hi' ? 'पठन प्रगति' : 'Reading progress'}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={rounded}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent"
    >
      <div
        className="h-full w-full origin-left bg-gradient-to-r from-[#0b4139] via-emerald-500 to-[#f6c445] transition-opacity duration-200 dark:from-emerald-400 dark:via-teal-300 dark:to-[#f6c445]"
        style={{
          transform: `scaleX(${progress / 100})`,
          opacity: progress > 0.5 ? 1 : 0,
        }}
      />
    </div>
  );
}
