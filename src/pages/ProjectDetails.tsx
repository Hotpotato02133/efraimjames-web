import { useCallback, useEffect, useRef, type CSSProperties } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Lenis from 'lenis';
import '../styles/revamp.css';
import { useContent } from '../hooks/useContent';
import { getProjects, getProjectById, getRelatedProjects } from '../lib/content';
import { fallbackProjects } from '../data/fallback';
import { trackEvent } from '../lib/analytics';
import ProjectCaseStudy from '../components/ProjectCaseStudy';
import { PROJECT_CASE_STUDIES } from '../data/caseStudies';
import { RevampNav } from '../components/landing/RevampNav';
import { RevampContactFooter } from '../components/landing/RevampContactFooter';
import { Eyebrow } from '../components/landing/Eyebrow';
import { SplitLines } from '../components/landing/SplitText';
import { LiquidImage } from '../components/landing/LiquidImage';
import { useInViewOnce } from '../components/landing/useInViewOnce';

const FONT_BASE = 16;
const BASE_W = 1920;
const COEF = 0.6666;

const ProjectDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const lenisRef = useRef<Lenis | null>(null);

  const projects = useContent(getProjects, fallbackProjects);
  const project = id ? getProjectById(projects, id) : undefined;
  const relatedProjects = project
    ? getRelatedProjects(projects, project.id, project.category)
    : [];
  const caseStudy = project ? PROJECT_CASE_STUDIES[project.id] : undefined;

  const fallbackBodyReveal = useInViewOnce<HTMLDivElement>();
  const relatedReveal = useInViewOnce<HTMLUListElement>();

  // Activate the exact dark editorial rem adaptive grid on Project Details routes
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

  // Initialize Lenis smooth scroll matching the Landing Page
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({ smoothWheel: true });
    lenisRef.current = lenis;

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

  // Jump cleanly to the top when switching between case studies
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }
    window.scrollTo(0, 0);
  }, [id]);

  const handleNavigateHash = useCallback(
    (href: string) => {
      if (href === '#top') {
        navigate('/');
        return;
      }
      if (href === '#contact') {
        const contactEl = document.getElementById('contact');
        if (contactEl) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(contactEl);
          } else {
            contactEl.scrollIntoView({ behavior: 'smooth' });
          }
          return;
        }
      }
      navigate(`/${href}`);
    },
    [navigate]
  );

  // Dark editorial 404 fallback
  if (!project || project.section === 'other') {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] rv-font-sans">
        <RevampNav frosted onNavigateHash={handleNavigateHash} />
        <main className="flex min-h-[100svh] flex-col items-start justify-center px-[var(--gutter)]">
          <Eyebrow>404 / Missing Record</Eyebrow>
          <h1 className="mt-[1.5rem] rv-font-display rv-text-h1 uppercase leading-[0.95] tracking-[-0.01em] text-[var(--foreground)] sm:rv-text-display">
            Project not found.
          </h1>
          <p className="mt-[1.5rem] max-w-[44ch] rv-text-lead text-[var(--muted)]">
            The case study you&apos;re looking for doesn&apos;t exist or has been archived.
          </p>
          <button
            type="button"
            onClick={() => navigate('/#projects')}
            className="rv-nav-link mt-[2.5rem] inline-flex items-center gap-[0.65rem] rv-text-eyebrow font-medium uppercase tracking-[0.2em] text-[var(--foreground)]"
          >
            <span className="text-[var(--accent)]" aria-hidden="true">
              ←
            </span>
            <span>Back to Projects</span>
          </button>
        </main>
      </div>
    );
  }

  const hasLiveLink = Boolean(project.link && project.link !== '#');
  const scopeLabel =
    project.section === 'collaborative' ? 'Team Shipped' : 'Solo Engineering';

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] rv-font-sans">
      <RevampNav frosted onNavigateHash={handleNavigateHash} />

      <main className="relative w-full overflow-x-hidden">
        {/* Editorial Case Study Hero */}
        <section className="px-[var(--gutter)] pb-[5rem] pt-[8rem] sm:pt-[9.5rem]">
          {/* Back link & scope strip */}
          <div className="flex flex-wrap items-center justify-between gap-[1rem] border-b border-[var(--line)] pb-[1.5rem]">
            <button
              type="button"
              onClick={() => navigate('/#projects')}
              className="rv-nav-link inline-flex items-center gap-[0.65rem] rv-text-eyebrow font-medium uppercase tracking-[0.2em]"
            >
              <span className="text-[var(--accent)]" aria-hidden="true">
                ←
              </span>
              <span>Back to Projects</span>
            </button>

            <span className="rv-text-eyebrow uppercase tracking-[0.22em] text-[var(--muted)]">
              {scopeLabel} · {project.year}
            </span>
          </div>

          {/* Category eyebrow + monumental display title */}
          <div className="mt-[3rem]">
            <Eyebrow>{project.category}</Eyebrow>

            <SplitLines
              key={project.id}
              as="h1"
              lines={[project.title]}
              trigger="mount"
              delayMs={80}
              durationMs={860}
              className="mt-[1.5rem] max-w-[16ch] rv-font-display text-[clamp(2.75rem,7vw,6.75rem)] uppercase leading-[0.92] tracking-[-0.01em] text-[var(--foreground)]"
            />

            <p className="mt-[1.75rem] max-w-[54ch] rv-text-lead text-[var(--muted)]">
              {project.description}
            </p>
          </div>

          {/* 4-column editorial metadata grid (matching Impact divider rules) */}
          <dl className="mt-[3.5rem] grid grid-cols-1 border-t border-[var(--line)] sm:grid-cols-2 lg:grid-cols-4">
            <div className="rv-impact-cell !py-[1.75rem]">
              <dt className="rv-text-eyebrow uppercase tracking-[0.22em] text-[var(--muted)]">
                01 / Year
              </dt>
              <dd className="rv-font-sans rv-text-h3 font-semibold tabular-nums text-[var(--foreground)]">
                {project.year}
              </dd>
            </div>

            <div className="rv-impact-cell !py-[1.75rem]">
              <dt className="rv-text-eyebrow uppercase tracking-[0.22em] text-[var(--muted)]">
                02 / Client
              </dt>
              <dd className="rv-font-sans rv-text-h3 font-semibold text-[var(--foreground)]">
                {project.client}
              </dd>
            </div>

            <div className="rv-impact-cell !py-[1.75rem]">
              <dt className="rv-text-eyebrow uppercase tracking-[0.22em] text-[var(--muted)]">
                03 / Role
              </dt>
              <dd className="rv-font-sans rv-text-h3 font-semibold text-[var(--foreground)]">
                {project.role}
              </dd>
            </div>

            <div className="rv-impact-cell !py-[1.75rem]">
              <dt className="rv-text-eyebrow uppercase tracking-[0.22em] text-[var(--muted)]">
                04 / Deployment
              </dt>
              <dd>
                {hasLiveLink ? (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={() => trackEvent('project_click', { projectId: project.id })}
                    className="rv-hover-accent group inline-flex items-baseline gap-[0.45rem] rv-font-sans rv-text-h3 font-semibold"
                  >
                    <span>Preview Live</span>
                    <span
                      aria-hidden="true"
                      className="text-[var(--accent)] transition-transform duration-300 group-hover:translate-x-[3px] group-hover:-translate-y-[3px]"
                    >
                      ↗
                    </span>
                  </a>
                ) : (
                  <span className="rv-font-sans rv-text-h3 font-semibold text-[var(--muted)]">
                    Archived Build
                  </span>
                )}
              </dd>
            </div>
          </dl>

          {/* Full-width cinematic 16:9 LiquidImage stage (vivid fullColor at rest) */}
          <div className="mt-[3.5rem] border border-[var(--line)] bg-[var(--surface)] p-[0.5rem] sm:p-[0.75rem]">
            <LiquidImage
              src={project.image}
              alt={project.title}
              fullColor
              maxScale={22}
              placeholderLabel={project.cardTitle || project.title}
              objectFit="cover"
              objectPosition="center top"
              className="aspect-[16/9] w-full rounded-[0.125rem]"
            />
          </div>
        </section>

        {/* Full multi-chapter Case Study OR Standard Editorial Project Overview */}
        {caseStudy ? (
          <ProjectCaseStudy project={project} caseStudy={caseStudy} />
        ) : (
          <div ref={fallbackBodyReveal.ref}>
            {/* 01 / Overview */}
            <section className="border-t border-[var(--line)] px-[var(--gutter)] py-[5rem] lg:py-[6.5rem]">
              <div className="grid grid-cols-1 gap-y-[2.5rem] lg:grid-cols-12 lg:gap-x-[var(--gutter)]">
                <div className="lg:col-span-4 lg:sticky lg:top-[7.5rem] lg:self-start">
                  <Eyebrow>01 / Overview</Eyebrow>
                  <SplitLines
                    as="h2"
                    lines={['About the', 'project.']}
                    className="mt-[1.25rem] max-w-[14ch] rv-font-display rv-text-h2 uppercase leading-[0.95] tracking-[-0.01em] text-[var(--foreground)]"
                  />
                </div>
                <div
                  className={`rv-reveal lg:col-span-8 ${
                    fallbackBodyReveal.inView ? 'rv-visible' : ''
                  }`}
                  style={{ '--rv-dur': '560ms', '--rv-y': '24px' } as CSSProperties}
                >
                  <p className="max-w-[60ch] rv-text-lead text-[var(--foreground)]">
                    {project.fullDescription}
                  </p>
                </div>
              </div>
            </section>

            {/* 02 / Stack & Live Link */}
            <section className="border-t border-[var(--line)] px-[var(--gutter)] py-[5rem] lg:py-[6.5rem]">
              <div className="grid grid-cols-1 gap-y-[2.5rem] lg:grid-cols-12 lg:gap-x-[var(--gutter)]">
                <div className="lg:col-span-4">
                  <Eyebrow>02 / Stack</Eyebrow>
                  <SplitLines
                    as="h2"
                    lines={['Technologies', '& skills.']}
                    className="mt-[1.25rem] max-w-[14ch] rv-font-display rv-text-h2 uppercase leading-[0.95] tracking-[-0.01em] text-[var(--foreground)]"
                  />
                </div>
                <div className="lg:col-span-8">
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
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Related Projects */}
        {relatedProjects.length > 0 && (
          <section className="border-t border-[var(--line)] px-[var(--gutter)] py-[var(--section)]">
            <div className="flex flex-col items-start justify-between gap-[1.5rem] sm:flex-row sm:items-end">
              <div>
                <Eyebrow>Continue Exploring</Eyebrow>
                <SplitLines
                  as="h2"
                  lines={['Next case studies.']}
                  className="mt-[1.5rem] rv-font-display rv-text-h2 uppercase leading-[0.95] tracking-[-0.01em] text-[var(--foreground)] sm:rv-text-h1"
                />
              </div>

              <button
                type="button"
                onClick={() => navigate('/#projects')}
                className="rv-nav-link rv-text-eyebrow font-medium uppercase tracking-[0.22em]"
              >
                All Projects ↗
              </button>
            </div>

            <ul
              ref={relatedReveal.ref}
              className="mt-[4rem] grid grid-cols-1 gap-y-[3.5rem] md:grid-cols-3 md:gap-x-[var(--gutter)]"
            >
              {relatedProjects.map((relatedProject, idx) => (
                <li
                  key={relatedProject.id}
                  className={`rv-reveal ${relatedReveal.inView ? 'rv-visible' : ''}`}
                  style={
                    {
                      '--rv-dur': '600ms',
                      '--rv-y': '40px',
                      '--rv-delay': `${idx * 100}ms`,
                    } as CSSProperties
                  }
                >
                  <Link
                    to={`/project/${relatedProject.id}`}
                    onClick={() =>
                      trackEvent('project_click', { projectId: relatedProject.id })
                    }
                    className="group block"
                  >
                    <LiquidImage
                      src={relatedProject.image}
                      alt={relatedProject.title}
                      maxScale={24}
                      placeholderLabel={relatedProject.cardTitle || relatedProject.title}
                      objectFit="cover"
                      objectPosition="center top"
                      className="aspect-[16/11] w-full rounded-[0.125rem]"
                    />

                    <div className="mt-[1.25rem] flex items-start justify-between gap-[1rem] border-t border-[var(--line)] pt-[1rem]">
                      <div>
                        <h3 className="rv-hover-accent rv-font-sans rv-text-h3 font-semibold tracking-[-0.01em]">
                          {relatedProject.cardTitle || relatedProject.title}
                        </h3>
                        <p className="mt-[0.35rem] rv-text-eyebrow uppercase tracking-[0.2em] text-[var(--muted)]">
                          {relatedProject.category}
                        </p>
                      </div>
                      <span className="shrink-0 rv-text-eyebrow tabular-nums uppercase tracking-[0.18em] text-[var(--accent)]">
                        {relatedProject.year} ↗
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Matching Luxury Contact Footer */}
        <div className="border-t border-[var(--line)]">
          <RevampContactFooter />
        </div>
      </main>
    </div>
  );
};

export default ProjectDetails;
