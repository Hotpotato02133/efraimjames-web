import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from './useInViewOnce';

interface RevampPreloaderProps {
  skip?: boolean;
  onLockScroll: () => void;
  onUnlockScroll: () => void;
}

/**
 * Full-screen cinematic intro:
 * - Locks Lenis + scroll on load
 * - Counts 0 -> 100 over 2000ms
 * - Fades labels over 300ms, waits 200ms
 * - Wipes overlay upward over 650ms cubic-bezier(0.22, 1, 0.36, 1)
 * - Unlocks scroll and hides itself
 */
export const RevampPreloader = ({
  skip = false,
  onLockScroll,
  onUnlockScroll,
}: RevampPreloaderProps) => {
  const reduced = usePrefersReducedMotion();
  const shouldSkip = skip || reduced;

  const [count, setCount] = useState(shouldSkip ? 100 : 0);
  const [labelsHidden, setLabelsHidden] = useState(shouldSkip);
  const [wiping, setWiping] = useState(shouldSkip);
  const [done, setDone] = useState(shouldSkip);

  useEffect(() => {
    if (shouldSkip) {
      setDone(true);
      onUnlockScroll();
      return;
    }

    onLockScroll();
    window.scrollTo(0, 0);

    const COUNT_DURATION = 2000;
    const start = performance.now();
    let rafId = 0;
    let fadeTimer = 0;
    let wipeTimer = 0;
    let doneTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / COUNT_DURATION, 1);
      // Slight gentle curve near the end while keeping linear-ish pacing
      const eased = 1 - Math.pow(1 - progress, 1.35);
      setCount(Math.round(eased * 100));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setCount(100);
        // Fade labels out over ~300ms
        fadeTimer = window.setTimeout(() => {
          setLabelsHidden(true);
          // After 200ms delay, wipe the whole preloader upward (~650ms)
          wipeTimer = window.setTimeout(() => {
            setWiping(true);
            doneTimer = window.setTimeout(() => {
              setDone(true);
              onUnlockScroll();
            }, 680);
          }, 200);
        }, 40);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(fadeTimer);
      clearTimeout(wipeTimer);
      clearTimeout(doneTimer);
    };
  }, [shouldSkip, onLockScroll, onUnlockScroll]);

  return (
    <div
      aria-hidden={done ? 'true' : undefined}
      className="fixed inset-0 z-[100] flex flex-col items-start justify-end gap-[0.75rem] p-[var(--gutter)] sm:flex-row sm:items-end sm:justify-between sm:gap-[1rem]"
      style={{
        transform: wiping ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
        transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: done ? 'none' : 'auto',
        visibility: done ? 'hidden' : 'visible',
      }}
    >
      {/* Background layer behind preloader content */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[var(--background)]"
      />

      {/* Brand label (bottom-left) */}
      <p
        className="rv-font-display rv-text-h3 uppercase leading-none tracking-[-0.01em] text-[var(--foreground)]"
        style={{
          opacity: labelsHidden ? 0 : 1,
          transition: 'opacity 300ms ease-out',
        }}
      >
        Efraim James
      </p>

      {/* Big counter (bottom-right) */}
      <p
        className="rv-font-display rv-text-display leading-none tabular-nums text-[var(--foreground)]"
        style={{
          opacity: labelsHidden ? 0 : 1,
          transition: 'opacity 300ms ease-out',
        }}
      >
        {count}
        <span className="text-[var(--accent)]">%</span>
      </p>
    </div>
  );
};
