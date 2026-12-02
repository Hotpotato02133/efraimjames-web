import { useEffect, useState } from 'react';

interface RevampNavProps {
  onNavigateHash: (href: string) => void;
  /** Optional subtle dark gradient backdrop behind fixed nav on content-heavy sub-pages */
  frosted?: boolean;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Impact', href: '#impact' },
  { label: 'Experience', href: '#work-history' },
  { label: 'Contact', href: '#contact' },
];

export const RevampNav = ({ onNavigateHash, frosted = false }: RevampNavProps) => {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigateHash(href);
  };

  return (
    <>
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 ${
          frosted
            ? 'bg-gradient-to-b from-[#08080a]/95 via-[#08080a]/70 to-transparent'
            : ''
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto flex items-center justify-between px-[var(--gutter)] py-[1.5rem]"
        >
          {/* Logo (left): circular outlined badge with original portfolio logo + name */}
          <a
            href="#top"
            onClick={(e) => handleLinkClick(e, '#top')}
            className="group flex items-center gap-[0.75rem]"
          >
            <span className="grid h-[2.5rem] w-[2.5rem] place-items-center overflow-hidden rounded-full border border-[var(--line-strong)] bg-[var(--surface)] transition-colors duration-300 group-hover:border-[var(--accent)]">
              <img
                src="/Logo1.png"
                alt="Efraim James logo"
                className="h-[1.65rem] w-[1.65rem] object-contain"
              />
            </span>
            <span className="hidden rv-text-eyebrow font-medium uppercase tracking-[0.22em] text-[var(--muted)] transition-colors duration-300 group-hover:text-[var(--foreground)] sm:inline">
              Efraim James
            </span>
          </a>

          {/* Desktop links (>= md) */}
          <ul className="hidden items-center gap-[2.5rem] md:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className="rv-nav-link rv-text-eyebrow font-medium uppercase tracking-[0.18em]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Mobile Burger (< md) */}
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="relative z-[60] flex h-[2.5rem] w-[2.5rem] flex-col items-center justify-center gap-[0.375rem] md:hidden"
          >
            <span
              className="block h-[0.125rem] w-[1.5rem] bg-[var(--foreground)] transition-transform duration-300 ease-out"
              style={{
                transform: menuOpen ? 'translateY(0.5rem) rotate(45deg)' : 'none',
              }}
            />
            <span
              className="block h-[0.125rem] w-[1.5rem] bg-[var(--foreground)] transition-opacity duration-200 ease-out"
              style={{ opacity: menuOpen ? 0 : 1 }}
            />
            <span
              className="block h-[0.125rem] w-[1.5rem] bg-[var(--foreground)] transition-transform duration-300 ease-out"
              style={{
                transform: menuOpen ? 'translateY(-0.5rem) rotate(-45deg)' : 'none',
              }}
            />
          </button>
        </nav>
      </header>

      {/* Mobile full-screen menu panel (< md) */}
      <div
        aria-hidden={!menuOpen}
        className="fixed inset-0 z-40 flex flex-col justify-center bg-[var(--background)] px-[var(--gutter)] md:hidden"
        style={{
          opacity: menuOpen ? 1 : 0,
          pointerEvents: menuOpen ? 'auto' : 'none',
          transition: 'opacity 450ms ease-out',
        }}
      >
        <ul className="flex flex-col gap-[1.5rem]">
          {NAV_LINKS.map((link, idx) => (
            <li key={link.href} className="overflow-hidden">
              <a
                href={link.href}
                tabIndex={menuOpen ? 0 : -1}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="block rv-font-display rv-text-h2 uppercase leading-none tracking-[-0.01em] text-[var(--foreground)] hover:text-[var(--accent)]"
                style={{
                  opacity: menuOpen ? 1 : 0,
                  transform: menuOpen ? 'translate3d(0, 0, 0)' : 'translate3d(0, 48px, 0)',
                  transition:
                    'transform 420ms ease-out, opacity 420ms ease-out, color 300ms ease-out',
                  transitionDelay: menuOpen ? `${120 + idx * 65}ms` : '0ms',
                }}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};
