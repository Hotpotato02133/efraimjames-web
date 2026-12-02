import { useContent } from '../../hooks/useContent';
import { getHeroToolkit } from '../../lib/content';
import { fallbackHeroToolkit } from '../../data/fallback';
import { ICON_REGISTRY } from '../../lib/iconRegistry';

/**
 * Infinite marquee reusing Efraim's original CMS-powered tech stack logos
 * styled in the exact REVAMP.md strip (border-y, 22s linear loop, Anton h2, accent dot separators).
 */
export const RevampMarquee = () => {
  const heroToolkit = useContent(getHeroToolkit, fallbackHeroToolkit);

  // Override light-mode dark icon colors so every brand mark reads vividly on #08080a
  const getDarkSafeIconColor = (iconKey: string, fallbackColor: string) => {
    if (iconKey === 'nextjs') return 'text-[var(--foreground)]';
    if (iconKey === 'typescript') return 'text-[#3178C6]';
    if (iconKey === 'react') return 'text-[#61DAFB]';
    if (iconKey === 'tailwindcss') return 'text-[#38BDF8]';
    if (iconKey === 'css3') return 'text-[#38BDF8]';
    if (iconKey === 'figma') return 'text-[#A259FF]';
    return fallbackColor;
  };

  const renderTrack = (copyIndex: number) =>
    heroToolkit.map((tech) => {
      const entry = ICON_REGISTRY[tech.iconKey];
      const IconComponent = entry?.icon;
      const iconColor = entry ? getDarkSafeIconColor(tech.iconKey, entry.color) : '';

      return (
        <div
          key={`${copyIndex}-${tech.id}`}
          className="flex shrink-0 items-center"
        >
          <div className="flex items-center gap-[0.875rem]">
            {IconComponent && (
              <IconComponent
                className={`h-[2rem] w-[2rem] shrink-0 ${iconColor}`}
                aria-hidden="true"
              />
            )}
            <span className="rv-font-display rv-text-h2 uppercase tracking-[-0.01em] text-[var(--foreground)] whitespace-nowrap">
              {tech.name}
            </span>
          </div>
          <span
            aria-hidden="true"
            className="mx-[2rem] inline-block h-[0.625rem] w-[0.625rem] shrink-0 rounded-full bg-[var(--accent)]"
          />
        </div>
      );
    });

  return (
    <section
      aria-label="Tech stack"
      className="overflow-hidden border-y border-[var(--line)] bg-[var(--background)] py-[2rem]"
    >
      <div className="rv-marquee-track">
        <div className="flex shrink-0 items-center">{renderTrack(0)}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {renderTrack(1)}
        </div>
      </div>
    </section>
  );
};
