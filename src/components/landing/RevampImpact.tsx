import type { CSSProperties } from 'react';
import { useContent } from '../../hooks/useContent';
import { getProjects, getWorkHistory, getHeroToolkit } from '../../lib/content';
import {
  fallbackProjects,
  fallbackWorkHistory,
  fallbackHeroToolkit,
} from '../../data/fallback';
import { Eyebrow } from './Eyebrow';
import { SplitLines } from './SplitText';
import { useInViewOnce } from './useInViewOnce';

export const RevampImpact = () => {
  const projects = useContent(getProjects, fallbackProjects);
  const workHistory = useContent(getWorkHistory, fallbackWorkHistory);
  const toolkit = useContent(getHeroToolkit, fallbackHeroToolkit);
  const gridReveal = useInViewOnce<HTMLDListElement>();

  const stats = [
    {
      value: '3+',
      label: 'Years shipping production web apps',
    },
    {
      value: `${projects.length}`,
      label: 'Projects & design studies delivered',
    },
    {
      value: `${workHistory.length}`,
      label: 'Teams shipped with across PH, US & AU',
    },
    {
      value: `${toolkit.length}`,
      label: 'Core technologies in active stack',
    },
  ];

  return (
    <section
      id="impact"
      className="px-[var(--gutter)] py-[var(--section)]"
    >
      <div>
        <Eyebrow>By The Numbers</Eyebrow>
        <SplitLines
          as="h2"
          lines={['Craft in production,', 'measured.']}
          className="mt-[1.5rem] rv-font-display rv-text-h2 uppercase leading-none tracking-[-0.01em] text-[var(--foreground)]"
        />
      </div>

      <dl
        ref={gridReveal.ref}
        className="mt-[4rem] grid grid-cols-1 border-t border-[var(--line)] sm:grid-cols-2 lg:grid-cols-4"
      >
        {stats.map((stat, idx) => (
          <div
            key={stat.label}
            className={`rv-impact-cell rv-reveal group ${
              gridReveal.inView ? 'rv-visible' : ''
            }`}
            style={
              {
                '--rv-dur': '560ms',
                '--rv-y': '28px',
                '--rv-delay': `${idx * 110}ms`,
              } as CSSProperties
            }
          >
            <dd className="rv-hover-accent rv-font-display rv-text-display leading-none tracking-[-0.01em] tabular-nums">
              {stat.value}
            </dd>
            <dt className="max-w-[20ch] rv-text-body uppercase tracking-[0.14em] text-[var(--muted)]">
              {stat.label}
            </dt>
          </div>
        ))}
      </dl>
    </section>
  );
};
