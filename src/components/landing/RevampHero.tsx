import { useEffect, useState } from 'react';
import { useContent } from '../../hooks/useContent';
import { getHeroContent } from '../../lib/content';
import { fallbackHeroContent } from '../../data/fallback';
import { trackEvent } from '../../lib/analytics';
import { SplitLetters, SplitLines } from './SplitText';
import { LiquidImage } from './LiquidImage';
import { usePrefersReducedMotion } from './useInViewOnce';
import jamesCutout from '../../assets/james-cutout.png';
import resumePdf from '../../assets/CV-EFRAIM-JAMES-2026.pdf';

interface RevampHeroProps {
  skipPreloader?: boolean;
  onScrollToAbout: () => void;
}

const ROLE_WORDS = ['Engineer', 'Fullstack', 'Designer', 'Architect'];

export const RevampHero = ({
  skipPreloader = false,
  onScrollToAbout,
}: RevampHeroProps) => {
  const heroContent = useContent(getHeroContent, fallbackHeroContent);
  const reduced = usePrefersReducedMotion();
  const revealDelay = reduced ? 0 : skipPreloader ? 120 : 2500;

  const [descVisible, setDescVisible] = useState(reduced);
  const [cueVisible, setCueVisible] = useState(reduced);
  const [philippineTime, setPhilippineTime] = useState('');

  useEffect(() => {
    if (reduced) {
      setDescVisible(true);
      setCueVisible(true);
      return;
    }
    const descTimer = window.setTimeout(() => setDescVisible(true), revealDelay + 400);
    const cueTimer = window.setTimeout(() => setCueVisible(true), revealDelay + 900);
    return () => {
      clearTimeout(descTimer);
      clearTimeout(cueTimer);
    };
  }, [revealDelay, reduced]);

  // Live Philippine Time (Asia/Manila) preserved from original portfolio
  useEffect(() => {
    const updateTime = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Manila',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }).format(new Date());
        setPhilippineTime(formatted);
      } catch {
        setPhilippineTime('');
      }
    };
    updateTime();
    const id = window.setInterval(updateTime, 15000);
    return () => clearInterval(id);
  }, []);

  // Resume download preserved from original portfolio with CMS support
  const handleDownloadResume = async () => {
    trackEvent('resume_download');
    const resumeUrl = heroContent.resumeUrl || resumePdf;
    const downloadName = heroContent.resumeFilename || 'CV-EFRAIM-JAMES-2026.pdf';
    try {
      const response = await fetch(resumeUrl, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = downloadName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(resumeUrl, '_blank');
    }
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[var(--background)]"
    >
      {/* Top row (z-30): Left stacked roles, Right description + minimal resume/status */}
      <div className="relative z-30 flex flex-col gap-[2rem] px-[var(--gutter)] pt-[7rem] sm:flex-row sm:items-start sm:justify-between sm:pt-[8rem]">
        {/* Left — four stacked role words */}
        <SplitLines
          as="h2"
          lines={ROLE_WORDS}
          trigger="mount"
          delayMs={revealDelay + 200}
          lineStaggerMs={80}
          durationMs={760}
          className="rv-font-display rv-text-h3 uppercase leading-[1.05] tracking-[-0.01em] text-[var(--foreground)] sm:rv-text-h2"
        />

        {/* Right — bio description + availability & resume download */}
        <div
          className="max-w-[26rem] sm:text-right"
          style={{
            opacity: descVisible ? 1 : 0,
            transform: descVisible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 16px, 0)',
            transition:
              'opacity 520ms cubic-bezier(0.16, 1, 0.3, 1), transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <p className="rv-text-body text-[var(--muted)]">
            {heroContent.subheading}
          </p>

          <div className="mt-[1.25rem] flex flex-wrap items-center gap-x-[1.5rem] gap-y-[0.75rem] sm:justify-end">
            <span className="inline-flex items-center gap-[0.5rem] rv-text-eyebrow font-medium uppercase tracking-[0.18em] text-[var(--muted)]">
              <span
                aria-hidden="true"
                className="h-[0.45rem] w-[0.45rem] rounded-full bg-[var(--accent)]"
              />
              <span>{heroContent.badgeText || 'Available for Work'}</span>
              {philippineTime && (
                <>
                  <span className="opacity-40">·</span>
                  <span className="tabular-nums text-[var(--foreground)]">
                    PH {philippineTime}
                  </span>
                </>
              )}
            </span>

            <button
              type="button"
              onClick={handleDownloadResume}
              className="rv-nav-link inline-flex items-center gap-[0.35rem] rv-text-eyebrow font-medium uppercase tracking-[0.18em] text-[var(--foreground)]"
            >
              <span>{heroContent.ctaSecondaryLabel || 'Download Resume'}</span>
              <span className="text-[var(--accent)]" aria-hidden="true">
                ↗
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Giant two-line accent-red name behind the portrait (z-10) */}
      <h1
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex translate-y-[6%] select-none flex-col items-center rv-font-display rv-text-mega uppercase leading-[0.78] tracking-[-0.01em] text-[var(--accent)] sm:rv-text-hero"
        aria-label="Efraim James"
      >
        <SplitLetters text="EFRAIM" delayMs={revealDelay} letterStaggerMs={52} />
        <SplitLetters text="JAMES" delayMs={revealDelay + 240} letterStaggerMs={52} />
      </h1>

      {/* Portrait cutout composited in front of the giant name (z-20) */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 z-20 h-[76vh] w-[86vw] -translate-x-1/2 sm:h-[82vh] sm:w-[50vw] lg:h-[86vh] lg:w-[40vw]">
        <LiquidImage
          src={jamesCutout}
          alt="Efraim James Talucod — Software Engineer"
          bare
          maxScale={30}
          objectFit="contain"
          objectPosition="center bottom"
          className="pointer-events-auto h-full w-full"
        />
      </div>

      {/* Gradient base melting portrait + name into #08080a (z-20) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[26vh]"
        style={{
          background: 'linear-gradient(to bottom, transparent, #08080a)',
        }}
      />

      {/* Scroll cue (z-30) */}
      <button
        type="button"
        onClick={onScrollToAbout}
        className="group absolute bottom-[2rem] left-[var(--gutter)] z-30 flex items-center gap-[0.75rem] rv-text-eyebrow font-medium uppercase tracking-[0.22em] text-[var(--muted)] transition-colors duration-300 hover:text-[var(--foreground)]"
        style={{
          opacity: cueVisible ? 1 : 0,
          transform: cueVisible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 12px, 0)',
          transition:
            'opacity 560ms cubic-bezier(0.16, 1, 0.3, 1), transform 560ms cubic-bezier(0.16, 1, 0.3, 1), color 300ms ease-out',
        }}
      >
        <span
          aria-hidden="true"
          className="h-[1px] w-[2.5rem] bg-[var(--accent)] transition-all duration-300 group-hover:w-[3.25rem]"
        />
        <span>Scroll to enter</span>
      </button>
    </section>
  );
};
