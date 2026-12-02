import type { CSSProperties } from 'react';
import { useContent } from '../../hooks/useContent';
import { getAboutContent, getCapabilities } from '../../lib/content';
import { fallbackAboutContent, fallbackCapabilities } from '../../data/fallback';
import { Eyebrow } from './Eyebrow';
import { SplitLines } from './SplitText';
import { useInViewOnce } from './useInViewOnce';

export const RevampStory = () => {
  const about = useContent(getAboutContent, fallbackAboutContent);
  const capabilities = useContent(getCapabilities, fallbackCapabilities);

  const bodyReveal = useInViewOnce<HTMLDivElement>();
  const listReveal = useInViewOnce<HTMLUListElement>();

  return (
    <section
      id="about"
      className="px-[var(--gutter)] py-[var(--section)]"
    >
      <div className="grid grid-cols-1 gap-y-[3rem] lg:grid-cols-12 lg:gap-x-[var(--gutter)]">
        {/* Left column: About Efraim James */}
        <div className="lg:col-span-6">
          <Eyebrow>About Me</Eyebrow>

          <SplitLines
            as="h2"
            lines={['Design intuition', 'meets engineered', 'precision.']}
            className="mt-[1.5rem] max-w-[16ch] rv-font-display rv-text-h2 uppercase leading-[0.95] tracking-[-0.01em] text-[var(--foreground)] sm:rv-text-h1"
          />

          <div
            ref={bodyReveal.ref}
            className={`rv-reveal mt-[2rem] max-w-[46ch] space-y-[1.25rem] ${
              bodyReveal.inView ? 'rv-visible' : ''
            }`}
            style={{ '--rv-dur': '520ms', '--rv-y': '24px' } as CSSProperties}
          >
            <p className="rv-text-lead text-[var(--muted)]">{about.paragraph1}</p>
            <p className="rv-text-body text-[var(--muted)]">{about.paragraph2}</p>

            {about.tags.length > 0 && (
              <div className="flex flex-wrap gap-[0.625rem] pt-[0.75rem]">
                {about.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[var(--line)] bg-[var(--surface)] px-[0.875rem] py-[0.4rem] rv-text-eyebrow font-medium uppercase tracking-[0.16em] text-[var(--foreground)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: Capabilities numbered 01–06 (CMS-powered) */}
        <div id="what-i-can-do" className="lg:col-span-6 lg:pt-[0.5rem]">
          <ul ref={listReveal.ref}>
            {capabilities.map((item, idx) => {
              const isLast = idx === capabilities.length - 1;
              return (
                <li
                  key={item.id}
                  className={`rv-reveal grid grid-cols-[auto_1fr] gap-x-[1.5rem] border-t border-[var(--line)] py-[2rem] ${
                    isLast ? 'border-b' : ''
                  } ${listReveal.inView ? 'rv-visible' : ''}`}
                  style={
                    {
                      '--rv-dur': '560ms',
                      '--rv-y': '24px',
                      '--rv-delay': `${idx * 90}ms`,
                    } as CSSProperties
                  }
                >
                  <span className="rv-font-sans rv-text-h3 font-semibold tabular-nums text-[var(--accent)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <div>
                    <h3 className="rv-font-sans rv-text-h3 font-semibold tracking-[-0.01em] text-[var(--foreground)]">
                      {item.title}
                    </h3>
                    <p className="mt-[0.75rem] max-w-[44ch] rv-text-body text-[var(--muted)]">
                      {item.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};
