import type { CSSProperties, ReactNode } from 'react';
import { trackEvent } from '../lib/analytics';
import type { Project } from '../lib/types';
import type { ProjectCaseStudyContent } from '../data/caseStudies';
import { Eyebrow } from './landing/Eyebrow';
import { SplitLines } from './landing/SplitText';
import { useInViewOnce } from './landing/useInViewOnce';

interface ProjectCaseStudyProps {
  project: Project;
  caseStudy: ProjectCaseStudyContent;
}

interface EditorialChapterProps {
  index: string;
  eyebrow: string;
  headingLines: string[];
  children: ReactNode;
}

const EditorialChapter = ({
  index,
  eyebrow,
  headingLines,
  children,
}: EditorialChapterProps) => {
  const bodyReveal = useInViewOnce<HTMLDivElement>();

  return (
    <section className="border-t border-[var(--line)] px-[var(--gutter)] py-[5rem] lg:py-[6.5rem]">
      <div className="grid grid-cols-1 gap-y-[2.5rem] lg:grid-cols-12 lg:gap-x-[var(--gutter)]">
        {/* Left sticky editorial rail */}
        <div className="lg:col-span-4 lg:sticky lg:top-[7.5rem] lg:self-start">
          <Eyebrow>{`${index} / ${eyebrow}`}</Eyebrow>
          <SplitLines
            as="h2"
            lines={headingLines}
            className="mt-[1.25rem] max-w-[14ch] rv-font-display rv-text-h2 uppercase leading-[0.95] tracking-[-0.01em] text-[var(--foreground)]"
          />
        </div>

        {/* Right editorial body */}
        <div
          ref={bodyReveal.ref}
          className={`rv-reveal lg:col-span-8 ${bodyReveal.inView ? 'rv-visible' : ''}`}
          style={{ '--rv-dur': '560ms', '--rv-y': '24px' } as CSSProperties}
        >
          {children}
        </div>
      </div>
    </section>
  );
};

const ProseParagraphs = ({ paragraphs }: { paragraphs: string[] }) => (
  <div className="max-w-[60ch] space-y-[1.5rem]">
    {paragraphs.map((paragraph, idx) => (
      <p
        key={idx}
        className={
          idx === 0
            ? 'rv-text-lead text-[var(--foreground)]'
            : 'rv-text-body text-[var(--muted)]'
        }
      >
        {paragraph}
      </p>
    ))}
  </div>
);

const ProjectCaseStudy = ({ project, caseStudy }: ProjectCaseStudyProps) => {
  const featuresReveal = useInViewOnce<HTMLUListElement>();
  const hasLiveLink = Boolean(project.link && project.link !== '#');

  return (
    <div>
      {/* 01 / Overview */}
      <EditorialChapter index="01" eyebrow="Overview" headingLines={['The product', 'in focus.']}>
        <ProseParagraphs paragraphs={caseStudy.overview} />
      </EditorialChapter>

      {/* 02 / The Problem */}
      <EditorialChapter index="02" eyebrow="Challenge" headingLines={['What is the', 'problem?']}>
        <ProseParagraphs paragraphs={caseStudy.problem} />
      </EditorialChapter>

      {/* 03 / The Solution */}
      <EditorialChapter index="03" eyebrow="Approach" headingLines={['The solution.']}>
        <ProseParagraphs paragraphs={caseStudy.solution} />
      </EditorialChapter>

      {/* 04 / Key Features — numbered hairline list matching Landing Page Story */}
      <EditorialChapter
        index="04"
        eyebrow="Capabilities"
        headingLines={[caseStudy.featuresHeading]}
      >
        <ul ref={featuresReveal.ref}>
          {caseStudy.features.map((item, idx) => {
            const isLast = idx === caseStudy.features.length - 1;
            return (
              <li
                key={item.title}
                className={`rv-reveal grid grid-cols-[auto_1fr] gap-x-[1.5rem] border-t border-[var(--line)] py-[2rem] ${
                  isLast ? 'border-b' : ''
                } ${featuresReveal.inView ? 'rv-visible' : ''}`}
                style={
                  {
                    '--rv-dur': '560ms',
                    '--rv-y': '24px',
                    '--rv-delay': `${idx * 80}ms`,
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
                  <p className="mt-[0.75rem] max-w-[56ch] rv-text-body text-[var(--muted)]">
                    {item.summary}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </EditorialChapter>

      {/* 05 / Architecture & Engineering */}
      <EditorialChapter
        index="05"
        eyebrow="Architecture"
        headingLines={['Engineering', 'highlights.']}
      >
        <ProseParagraphs paragraphs={caseStudy.architecture} />
      </EditorialChapter>

      {/* 06 / Technologies & Live Experience */}
      <EditorialChapter index="06" eyebrow="Stack" headingLines={['Technologies', '& skills.']}>
        <div className="flex flex-wrap gap-[0.65rem]">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="border border-[var(--line)] bg-[var(--surface)] px-[1rem] py-[0.55rem] rv-text-eyebrow font-medium uppercase tracking-[0.16em] text-[var(--foreground)] transition-colors duration-300 hover:border-[var(--accent)]"
            >
              {tag}
            </span>
          ))}
        </div>

        {hasLiveLink && (
          <div className="mt-[3rem] border-t border-[var(--line)] pt-[2.5rem]">
            <p className="rv-text-eyebrow uppercase tracking-[0.22em] text-[var(--muted)]">
              Live Deployment
            </p>
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => trackEvent('project_click', { projectId: project.id })}
              className="rv-email-link mt-[0.875rem] inline-flex items-baseline gap-[0.75rem] rv-font-sans rv-text-h3 font-semibold tracking-[-0.01em] sm:rv-text-h2"
            >
              <span>Preview Live Project</span>
              <span className="text-[var(--accent)]" aria-hidden="true">
                ↗
              </span>
            </a>
          </div>
        )}
      </EditorialChapter>
    </div>
  );
};

export default ProjectCaseStudy;
