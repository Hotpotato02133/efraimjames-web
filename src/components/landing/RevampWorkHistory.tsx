import { useState } from 'react';
import { useContent } from '../../hooks/useContent';
import { getWorkHistory } from '../../lib/content';
import { fallbackWorkHistory } from '../../data/fallback';
import { Eyebrow } from './Eyebrow';
import { SplitLines, SplitWords } from './SplitText';
import { LiquidImage } from './LiquidImage';
import { useInViewOnce } from './useInViewOnce';

import quantyxImg from '../../assets/Quantyx Trading Journal.jpg';
import broadheaderImg from '../../assets/Broadheader.jpg';
import velouraImg from '../../assets/service-1c.jpg';
import oroDashboardImg from '../../assets/service-2b.png';

const EXPERIENCE_VISUALS: Record<string, string> = {
  'undisclosed group': quantyxImg,
  broadheader: broadheaderImg,
  'business partner group': velouraImg,
  'oro business group': oroDashboardImg,
};

const FALLBACK_VISUALS = [quantyxImg, broadheaderImg, velouraImg, oroDashboardImg];

/**
 * Interactive Work History section built with the exact REVAMP.md interactive
 * 2-column selector + word-by-word animated featured panel + LiquidImage showcase.
 */
export const RevampWorkHistory = () => {
  const experiences = useContent(getWorkHistory, fallbackWorkHistory);
  const [activeIndex, setActiveIndex] = useState(0);
  const portraitReveal = useInViewOnce<HTMLDivElement>();

  const safeIndex = Math.min(activeIndex, Math.max(experiences.length - 1, 0));
  const active = experiences[safeIndex];

  if (!active) return null;

  const companyKey = active.company.trim().toLowerCase();
  const visualSrc =
    EXPERIENCE_VISUALS[companyKey] ??
    FALLBACK_VISUALS[safeIndex % FALLBACK_VISUALS.length];

  return (
    <section
      id="work-history"
      className="px-[var(--gutter)] py-[var(--section)]"
    >
      <div>
        <Eyebrow>Work History</Eyebrow>
        <SplitLines
          as="h2"
          lines={["Where I've shipped."]}
          className="mt-[1.5rem] rv-font-display rv-text-h2 uppercase leading-none tracking-[-0.01em] text-[var(--foreground)]"
        />
      </div>

      {/* 12-col interactive selector + detail panel */}
      <div className="mt-[4rem] grid grid-cols-1 gap-y-[3rem] lg:grid-cols-12 lg:gap-x-[var(--gutter)]">
        {/* Left: Selector list (lg:col-span-5) */}
        <ul className="lg:col-span-5">
          {experiences.map((exp, idx) => {
            const isActive = idx === safeIndex;
            const isLast = idx === experiences.length - 1;
            return (
              <li key={exp.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  aria-pressed={isActive}
                  className={`flex w-full items-baseline gap-[1.25rem] border-t border-[var(--line)] py-[1.75rem] text-left transition-colors duration-300 ${
                    isLast ? 'border-b' : ''
                  }`}
                >
                  <span
                    className="rv-text-eyebrow tabular-nums tracking-[0.18em] transition-colors duration-300"
                    style={{
                      color: isActive ? 'var(--accent)' : 'var(--muted)',
                    }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span
                      className="block rv-font-sans rv-text-h3 font-semibold tracking-[-0.01em] transition-colors duration-300"
                      style={{
                        color: isActive ? 'var(--foreground)' : 'var(--muted)',
                      }}
                    >
                      {exp.company}
                    </span>
                    <span className="mt-[0.25rem] block rv-text-eyebrow uppercase tracking-[0.18em] text-[var(--muted)]">
                      {exp.role} · {exp.period}
                    </span>
                  </span>

                  {/* Trailing accent rule growing to 2.5rem when active */}
                  <span
                    aria-hidden="true"
                    className="ml-auto h-[1px] shrink-0 self-center bg-[var(--accent)] transition-all duration-300 ease-out"
                    style={{
                      width: isActive ? '2.5rem' : '0rem',
                    }}
                  />
                </button>
              </li>
            );
          })}
        </ul>

        {/* Right: Featured panel (lg:col-span-7) */}
        <div className="grid grid-cols-1 items-start gap-[2.5rem] sm:grid-cols-[1fr_auto] lg:col-span-7">
          {/* Narrative & shipped project links (order 2 mobile / order 1 sm) */}
          <div className="order-2 sm:order-1">
            <SplitWords
              text={active.description}
              triggerKey={active.id}
              wordStaggerMs={22}
              className="max-w-[30ch] rv-font-sans rv-text-h3 font-medium leading-[1.3] tracking-[-0.01em] text-[var(--foreground)]"
            />

            <p className="mt-[2rem] rv-text-eyebrow uppercase tracking-[0.18em] text-[var(--muted)]">
              {active.role} — {active.location}
            </p>

            {/* Skills tags */}
            {active.skills.length > 0 && (
              <div className="mt-[1.5rem] flex flex-wrap gap-[0.5rem]">
                {active.skills.map((skill) => (
                  <span
                    key={skill}
                    className="border border-[var(--line)] bg-[var(--surface)] px-[0.75rem] py-[0.35rem] rv-text-eyebrow uppercase tracking-[0.14em] text-[var(--muted)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}

            {/* Shipped project links with original company/product logos */}
            {active.projectLinks && active.projectLinks.length > 0 && (
              <div className="mt-[1.75rem] border-t border-[var(--line)] pt-[1.25rem]">
                <p className="mb-[0.875rem] rv-text-eyebrow uppercase tracking-[0.2em] text-[var(--muted)]">
                  Shipped Products
                </p>
                <div className="flex flex-wrap gap-[0.75rem]">
                  {active.projectLinks.map((link) => (
                    <a
                      key={link.name}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="group/pill inline-flex items-center gap-[0.65rem] border border-[var(--line)] bg-[var(--surface)] px-[0.875rem] py-[0.5rem] transition-colors duration-300 hover:border-[var(--accent)]"
                    >
                      <span className="flex h-[1.5rem] w-[1.5rem] items-center justify-center overflow-hidden rounded-[0.125rem] bg-white p-[0.15rem]">
                        <img
                          src={link.logo}
                          alt={link.name}
                          className="h-full w-full object-contain"
                          style={
                            link.logoScale
                              ? { transform: `scale(${link.logoScale})` }
                              : undefined
                          }
                        />
                      </span>
                      <span className="rv-text-eyebrow font-medium uppercase tracking-[0.16em] text-[var(--foreground)] transition-colors duration-300 group-hover/pill:text-[var(--accent)]">
                        {link.name}
                      </span>
                      <span
                        aria-hidden="true"
                        className="rv-text-eyebrow text-[var(--accent)]"
                      >
                        ↗
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right-hand 4:5 LiquidImage showcase (order 1 mobile / order 2 sm) */}
          <div
            ref={portraitReveal.ref}
            className={`rv-scale-reveal order-1 w-full sm:order-2 sm:w-[16rem] ${
              portraitReveal.inView ? 'rv-visible' : ''
            }`}
          >
            <LiquidImage
              src={visualSrc}
              alt={`${active.company} — ${active.role}`}
              maxScale={22}
              placeholderLabel={active.company}
              objectFit="cover"
              objectPosition="center top"
              className="aspect-[4/5] w-full rounded-[0.125rem]"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
