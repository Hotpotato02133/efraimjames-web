import { useEffect, useState } from 'react';
import { useInViewOnce, usePrefersReducedMotion } from './useInViewOnce';

interface SplitLettersProps {
  text: string;
  /** Baseline delay in ms before the first letter starts rising */
  delayMs?: number;
  /** Stagger between consecutive letters in ms (default 52ms) */
  letterStaggerMs?: number;
  className?: string;
}

/**
 * Letter-by-letter masked spring rise (used for the giant hero name lines).
 */
export const SplitLetters = ({
  text,
  delayMs = 0,
  letterStaggerMs = 52,
  className = '',
}: SplitLettersProps) => {
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setVisible(true);
      return;
    }
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [reduced]);

  return (
    <span className={`block whitespace-nowrap ${className}`} aria-label={text}>
      {Array.from(text).map((char, idx) => (
        <span key={idx} className="rv-split-mask" aria-hidden="true">
          <span
            className={`rv-split-letter ${visible ? 'rv-visible' : ''}`}
            style={{
              transitionDelay: reduced ? '0ms' : `${delayMs + idx * letterStaggerMs}ms`,
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        </span>
      ))}
    </span>
  );
};

interface SplitLinesProps {
  lines: string[];
  /** 'scroll' triggers on IntersectionObserver threshold 0; 'mount' triggers immediately with delayMs */
  trigger?: 'scroll' | 'mount';
  delayMs?: number;
  lineStaggerMs?: number;
  durationMs?: number;
  as?: 'h1' | 'h2' | 'h3' | 'div';
  className?: string;
}

/**
 * Line-by-line masked upward slide (used for hero roles and section headings).
 */
export const SplitLines = ({
  lines,
  trigger = 'scroll',
  delayMs = 0,
  lineStaggerMs = 90,
  durationMs = 860,
  as: Tag = 'h2',
  className = '',
}: SplitLinesProps) => {
  const reduced = usePrefersReducedMotion();
  const { ref, inView } = useInViewOnce<HTMLHeadingElement>();
  const [mounted, setMounted] = useState(reduced);

  useEffect(() => {
    if (trigger !== 'mount' || reduced) return;
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, [trigger, reduced]);

  const active = reduced || (trigger === 'mount' ? mounted : inView);

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        <span key={i} className="rv-split-line-mask">
          <span
            className={`rv-split-line ${active ? 'rv-visible' : ''}`}
            style={{
              transitionDuration: `${durationMs}ms`,
              transitionDelay: reduced ? '0ms' : `${delayMs + i * lineStaggerMs}ms`,
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
};

interface SplitWordsProps {
  text: string;
  triggerKey: string | number;
  wordStaggerMs?: number;
  className?: string;
}

/**
 * Word-by-word masked rise that replays every time `triggerKey` changes
 * (used for the interactive Work History featured panel narrative).
 */
export const SplitWords = ({
  text,
  triggerKey,
  wordStaggerMs = 22,
  className = '',
}: SplitWordsProps) => {
  const reduced = usePrefersReducedMotion();
  const words = text.trim().split(/\s+/);

  return (
    <p key={triggerKey} className={className}>
      {words.map((word, idx) => (
        <span
          key={`${triggerKey}-${idx}`}
          className="rv-split-word"
          style={{
            animationDelay: reduced ? '0ms' : `${idx * wordStaggerMs}ms`,
            marginRight: idx < words.length - 1 ? '0.28em' : undefined,
          }}
        >
          {word}
        </span>
      ))}
    </p>
  );
};
