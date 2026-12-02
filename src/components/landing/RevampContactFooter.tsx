import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../../hooks/useContent';
import { getSiteSettings, getHeroContent } from '../../lib/content';
import { fallbackSiteSettings, fallbackHeroContent } from '../../data/fallback';
import { trackEvent } from '../../lib/analytics';
import { Eyebrow } from './Eyebrow';
import { SplitLines } from './SplitText';
import { useInViewOnce } from './useInViewOnce';
import resumePdf from '../../assets/CV-EFRAIM-JAMES-2026.pdf';

export const RevampContactFooter = () => {
  const settings = useContent(getSiteSettings, fallbackSiteSettings);
  const heroContent = useContent(getHeroContent, fallbackHeroContent);
  const subReveal = useInViewOnce<HTMLParagraphElement>();
  const linkReveal = useInViewOnce<HTMLDivElement>();

  const whatsappUrl = `https://wa.me/${settings.contactWhatsappDigits}?text=Hello%20Efraim,%20I%20would%20like%20to%20discuss%20a%20project%20with%20you.`;

  const socialLinks = [
    { label: 'GitHub', href: settings.socialGithub },
    { label: 'LinkedIn', href: settings.socialLinkedin },
    { label: 'Behance', href: settings.socialBehance },
  ].filter((item) => Boolean(item.href));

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
    <footer
      id="contact"
      className="px-[var(--gutter)] pt-[var(--section)]"
    >
      <Eyebrow>Let&apos;s Build</Eyebrow>

      <SplitLines
        as="h2"
        lines={['Have something worth', 'shipping together?']}
        className="mt-[1.5rem] max-w-[18ch] rv-font-display rv-text-h1 uppercase leading-[0.95] tracking-[-0.01em] text-[var(--foreground)] sm:rv-text-display"
      />

      <p
        ref={subReveal.ref}
        className={`rv-reveal mt-[2rem] max-w-[44ch] rv-text-lead text-[var(--muted)] ${
          subReveal.inView ? 'rv-visible' : ''
        }`}
        style={{ '--rv-dur': '520ms', '--rv-y': '24px' } as CSSProperties}
      >
        {settings.footerTagline}
      </p>

      {/* Signature interactive email link + secondary contact routes */}
      <div
        ref={linkReveal.ref}
        className={`rv-reveal mt-[3rem] ${linkReveal.inView ? 'rv-visible' : ''}`}
        style={{ '--rv-dur': '560ms', '--rv-y': '24px', '--rv-delay': '90ms' } as CSSProperties}
      >
        <a
          href={`mailto:${settings.contactEmail}`}
          className="rv-email-link inline-flex items-baseline gap-[0.75rem] break-all rv-font-sans text-[clamp(1.2rem,3.4vw,4.5rem)] font-semibold leading-[1.05] tracking-[-0.01em] sm:gap-[1rem] sm:break-normal"
        >
          <span>{settings.contactEmail}</span>
          <span className="shrink-0 text-[var(--accent)]" aria-hidden="true">
            ↗
          </span>
        </a>

        {/* Secondary channels: Contact Form (/contact), WhatsApp, Resume */}
        <div className="mt-[2rem] flex flex-wrap items-center gap-x-[2.25rem] gap-y-[1rem]">
          <Link
            to="/contact"
            className="rv-nav-link inline-flex items-center gap-[0.4rem] rv-text-eyebrow font-medium uppercase tracking-[0.2em]"
          >
            <span>Send a project brief</span>
            <span className="text-[var(--accent)]" aria-hidden="true">
              ↗
            </span>
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="rv-nav-link inline-flex items-center gap-[0.4rem] rv-text-eyebrow font-medium uppercase tracking-[0.2em]"
          >
            <span>WhatsApp · {settings.contactPhoneDisplay}</span>
            <span className="text-[var(--accent)]" aria-hidden="true">
              ↗
            </span>
          </a>

          <button
            type="button"
            onClick={handleDownloadResume}
            className="rv-nav-link inline-flex items-center gap-[0.4rem] rv-text-eyebrow font-medium uppercase tracking-[0.2em]"
          >
            <span>Download Resume</span>
            <span className="text-[var(--accent)]" aria-hidden="true">
              ↗
            </span>
          </button>
        </div>
      </div>

      {/* Footer bar */}
      <div className="mt-[var(--section)] grid grid-cols-1 gap-[2.5rem] border-t border-[var(--line)] py-[3rem] lg:grid-cols-12">
        {/* Left: signature */}
        <div className="lg:col-span-6">
          <p className="rv-font-display rv-text-h2 uppercase leading-none tracking-[-0.01em] text-[var(--foreground)]">
            Efraim James
          </p>
          <p className="mt-[1rem] rv-text-eyebrow uppercase tracking-[0.22em] text-[var(--muted)]">
            {settings.contactLocationFull}
          </p>
        </div>

        {/* Middle: social links with growing leading accent rule */}
        <nav aria-label="Social" className="lg:col-span-3">
          <ul className="flex flex-col gap-[0.75rem]">
            {socialLinks.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="rv-social-link rv-text-body"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Right: copyright */}
        <div className="lg:col-span-3 lg:text-right">
          <p className="rv-text-eyebrow uppercase tracking-[0.18em] text-[var(--muted)]">
            {settings.copyrightText}
          </p>
        </div>
      </div>
    </footer>
  );
};
