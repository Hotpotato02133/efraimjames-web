import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../hooks/useContent';
import { getProjects } from '../../lib/content';
import { fallbackProjects } from '../../data/fallback';
import { trackEvent } from '../../lib/analytics';
import type { Project } from '../../lib/types';
import { Eyebrow } from './Eyebrow';
import { SplitLines } from './SplitText';
import { LiquidImage } from './LiquidImage';
import { useInViewOnce } from './useInViewOnce';

interface ProjectCardProps {
  project: Project;
  index: number;
}

const ProjectCard = ({ project, index }: ProjectCardProps) => {
  const { ref, inView } = useInViewOnce<HTMLLIElement>();
  const isOdd = index % 2 === 1;
  const hasLiveLink = Boolean(project.link && project.link !== '#');
  const scopeBadge =
    project.section === 'collaborative' ? 'Team Shipped' : project.role || 'Solo Build';

  return (
    <li
      ref={ref}
      className={`rv-reveal ${isOdd ? 'md:mt-[6rem]' : ''} ${
        inView ? 'rv-visible' : ''
      }`}
      style={
        {
          '--rv-dur': '620ms',
          '--rv-y': '60px',
          '--rv-delay': isOdd ? '120ms' : '0ms',
        } as CSSProperties
      }
    >
      <article className="group">
        <Link
          to={`/project/${project.id}`}
          onClick={() => trackEvent('project_click', { projectId: project.id })}
          className="block"
        >
          <LiquidImage
            src={project.image}
            alt={project.title}
            maxScale={28}
            placeholderLabel={project.cardTitle || project.title}
            objectFit="cover"
            objectPosition="center top"
            className="aspect-[16/11] w-full rounded-[0.125rem]"
          />

          {/* Meta row below image */}
          <div className="mt-[1.5rem] flex items-start justify-between gap-[1.5rem] border-t border-[var(--line)] pt-[1.25rem]">
            <div>
              <h3 className="rv-hover-accent rv-font-sans rv-text-h3 font-semibold tracking-[-0.01em]">
                {project.title}
              </h3>
              <p className="mt-[0.5rem] max-w-[42ch] rv-text-body text-[var(--muted)]">
                {project.description}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="rv-text-eyebrow uppercase tracking-[0.18em] text-[var(--muted)]">
                {project.year}
              </p>
              <p className="mt-[0.5rem] rv-text-eyebrow font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
                {scopeBadge}
              </p>
            </div>
          </div>
        </Link>

        {/* Category + direct links row */}
        <div className="mt-[0.75rem] flex flex-wrap items-center justify-between gap-[0.75rem]">
          <p className="rv-text-eyebrow uppercase tracking-[0.22em] text-[var(--muted)]">
            {project.category}
            {project.tags.length > 0 ? ` · ${project.tags.slice(0, 3).join(' / ')}` : ''}
          </p>

          <div className="flex items-center gap-[1.25rem]">
            <Link
              to={`/project/${project.id}`}
              onClick={() => trackEvent('project_click', { projectId: project.id })}
              className="rv-nav-link rv-text-eyebrow font-medium uppercase tracking-[0.18em]"
            >
              Case Study
            </Link>
            {hasLiveLink && (
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackEvent('project_click', { projectId: project.id })}
                className="rv-nav-link inline-flex items-center gap-[0.25rem] rv-text-eyebrow font-medium uppercase tracking-[0.18em]"
              >
                <span>Live</span>
                <span className="text-[var(--accent)]" aria-hidden="true">
                  ↗
                </span>
              </a>
            )}
          </div>
        </div>
      </article>
    </li>
  );
};

export const RevampProjects = () => {
  const projects = useContent(getProjects, fallbackProjects);

  const featured = projects
    .filter((p) => p.section === 'featured')
    .sort((a, b) => a.displayOrder - b.displayOrder);
  const collaborative = projects
    .filter((p) => p.section === 'collaborative')
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const selectedProjects = [...featured, ...collaborative];
  const countLabel = `${String(selectedProjects.length).padStart(2, '0')} / Projects`;

  return (
    <section
      id="projects"
      className="px-[var(--gutter)] py-[var(--section)]"
    >
      {/* Header row */}
      <div className="flex flex-col items-start justify-between gap-[1.5rem] sm:flex-row sm:items-end">
        <div>
          <Eyebrow>Selected Projects</Eyebrow>
          <SplitLines
            as="h2"
            lines={['The work that', 'ships & scales.']}
            className="mt-[1.5rem] max-w-[14ch] rv-font-display rv-text-h2 uppercase leading-[0.95] tracking-[-0.01em] text-[var(--foreground)] sm:rv-text-h1"
          />
        </div>

        <p className="rv-text-eyebrow uppercase tracking-[0.22em] text-[var(--muted)]">
          {countLabel}
        </p>
      </div>

      {/* 2-col asymmetric grid (odd cards offset down by 6rem at md+) */}
      <ul className="mt-[4rem] grid grid-cols-1 gap-y-[4rem] md:grid-cols-2 md:gap-x-[var(--gutter)]">
        {selectedProjects.map((project, idx) => (
          <ProjectCard key={project.id} project={project} index={idx} />
        ))}
      </ul>
    </section>
  );
};
