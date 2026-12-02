import { useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import '../../styles/revamp.css';
import { useContent } from '../../hooks/useContent';
import { getCustomSections } from '../../lib/content';
import { fallbackCustomSections } from '../../data/fallback';
import type { CustomSection } from '../../lib/types';
import { RevampPreloader } from './RevampPreloader';
import { RevampNav } from './RevampNav';
import { RevampHero } from './RevampHero';
import { RevampMarquee } from './RevampMarquee';
import { RevampStory } from './RevampStory';
import { RevampProjects } from './RevampProjects';
import { RevampImpact } from './RevampImpact';
import { RevampWorkHistory } from './RevampWorkHistory';
import { RevampContactFooter } from './RevampContactFooter';
import { Eyebrow } from './Eyebrow';
import { SplitLines } from './SplitText';

const FONT_BASE = 16;
const BASE_W = 1920;
const COEF = 0.6666;

const DarkCustomSection = ({ section }: { section: CustomSection }) => {
  const paragraphs = section.bodyMarkdown.split(/\n\s*\n/).filter((p) => p.trim());
  return (
    <section
      id={section.slug}
      className="border-t border-[var(--line)] px-[var(--gutter)] py-[var(--section)]"
    >
      <div className="max-w-[56ch]">
        <Eyebrow>Featured Note</Eyebrow>
        <SplitLines
          as="h2"
          lines={[section.title]}
          className="mt-[1.5rem] rv-font-display rv-text-h2 uppercase leading-[0.95] tracking-[-0.01em] text-[var(--foreground)] sm:rv-text-h1"
        />
        {section.imageUrl && (
          <img
            src={section.imageUrl}
            alt={section.title}
            className="mt-[2.5rem] w-full rounded-[0.125rem] border border-[var(--line)] object-cover"
          />
        )}
        <div className="mt-[2rem] space-y-[1.25rem] rv-text-lead text-[var(--muted)]">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {section.ctaLabel && section.ctaUrl && (
          <a
            href={section.ctaUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="rv-nav-link mt-[2rem] inline-flex items-center gap-[0.4rem] rv-text-eyebrow font-medium uppercase tracking-[0.2em] text-[var(--foreground)]"
          >
            <span>{section.ctaLabel}</span>
            <span className="text-[var(--accent)]" aria-hidden="true">
              ↗
            </span>
          </a>
        )}
      </div>
    </section>
  );
};

export const LandingPage = () => {
  const location = useLocation();
  const customSections = useContent(getCustomSections, fallbackCustomSections);
  const lenisRef = useRef<Lenis | null>(null);
  // Skip the 2.5s intro preloader when returning from a sub-page directly to a #hash anchor
  const skipPreloaderRef = useRef(Boolean(location.hash));

  // Scope the rem-based adaptive grid and dark canvas strictly to the landing page route
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('revamp-landing');

    const applyAdaptiveGrid = () => {
      const w = window.innerWidth;
      const reduction = ((BASE_W - w) / BASE_W) * 100 * COEF;
      const size = FONT_BASE - (FONT_BASE * reduction) / 100;
      if (size > FONT_BASE) {
        html.style.fontSize = `${size}px`;
      } else {
        html.style.removeProperty('font-size');
      }
    };

    applyAdaptiveGrid();
    window.addEventListener('resize', applyAdaptiveGrid);

    return () => {
      window.removeEventListener('resize', applyAdaptiveGrid);
      html.classList.remove('revamp-landing');
      html.style.removeProperty('font-size');
    };
  }, []);

  // Initialize Lenis smooth scroll with RAF loop
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({ smoothWheel: true });
    lenisRef.current = lenis;

    if (!skipPreloaderRef.current) {
      lenis.stop();
    }

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleLockScroll = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const handleUnlockScroll = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const handleNavigateHash = useCallback((href: string) => {
    const id = href.replace(/^#/, '');
    const target = id === 'top' ? document.getElementById('top') : document.getElementById(id);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target);
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  // Honor incoming hash links (e.g., Back to Projects from /project/:id)
  useEffect(() => {
    if (!location.hash) return;
    const frame = requestAnimationFrame(() => {
      handleNavigateHash(location.hash);
    });
    return () => cancelAnimationFrame(frame);
  }, [location.hash, handleNavigateHash]);

  const enabledCustomSections = customSections.filter((s) => s.enabled);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] rv-font-sans">
      <RevampPreloader
        skip={skipPreloaderRef.current}
        onLockScroll={handleLockScroll}
        onUnlockScroll={handleUnlockScroll}
      />

      <RevampNav onNavigateHash={handleNavigateHash} />

      <main className="relative w-full overflow-x-hidden">
        <RevampHero
          skipPreloader={skipPreloaderRef.current}
          onScrollToAbout={() => handleNavigateHash('#about')}
        />
        <RevampMarquee />
        <RevampStory />
        <RevampProjects />
        <RevampImpact />
        <RevampWorkHistory />
        {enabledCustomSections.map((section) => (
          <DarkCustomSection key={section.id} section={section} />
        ))}
        <RevampContactFooter />
      </main>
    </div>
  );
};
