import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import '../styles/revamp.css';
import { sendContactForm } from '../lib/sendContactForm';
import { trackEvent } from '../lib/analytics';
import { useContent } from '../hooks/useContent';
import { getSiteSettings, getHeroContent } from '../lib/content';
import { fallbackSiteSettings, fallbackHeroContent } from '../data/fallback';
import { RevampNav } from '../components/landing/RevampNav';
import { Eyebrow } from '../components/landing/Eyebrow';
import { SplitLines } from '../components/landing/SplitText';
import { LiquidImage } from '../components/landing/LiquidImage';
import jamesCutout from '../assets/james-cutout.png';

const FONT_BASE = 16;
const BASE_W = 1920;
const COEF = 0.6666;

const ContactPage = () => {
  const navigate = useNavigate();
  const lenisRef = useRef<Lenis | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const settings = useContent(getSiteSettings, fallbackSiteSettings);
  const heroContent = useContent(getHeroContent, fallbackHeroContent);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    project: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [philippineTime, setPhilippineTime] = useState('');

  // Activate the exact dark editorial rem adaptive grid on /contact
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

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({ smoothWheel: true });
    lenisRef.current = lenis;
    window.scrollTo(0, 0);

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

  // Live Philippine Time (Asia/Manila)
  useEffect(() => {
    const updateTime = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Manila',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }).format(new Date());
        setPhilippineTime(formatted);
      } catch {
        setPhilippineTime('');
      }
    };
    updateTime();
    const id = window.setInterval(updateTime, 15000);
    return () => clearInterval(id);
  }, []);

  const handleNavigateHash = useCallback(
    (href: string) => {
      if (href === '#top') {
        navigate('/');
        return;
      }
      if (href === '#contact') {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      navigate(`/${href}`);
    },
    [navigate]
  );

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const honeypot = formRef.current?.elements.namedItem('botcheck');
      await sendContactForm(
        formData,
        honeypot instanceof HTMLInputElement && honeypot.checked
      );
      trackEvent('contact_submit');
      setIsSubmitted(true);

      window.setTimeout(() => {
        setIsSubmitted(false);
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          project: '',
        });
      }, 3000);
    } catch (err) {
      console.error('Failed to send email:', err);
      const errorMessage =
        err instanceof Error && err.message
          ? err.message
          : 'Failed to send message. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const whatsappUrl = `https://wa.me/${settings.contactWhatsappDigits}?text=Hello%20Efraim,%20I%20would%20like%20to%20discuss%20a%20project%20with%20you.`;
  const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(
    settings.contactLocationFull
  )}`;

  const socialLinks = [
    { label: 'GitHub', href: settings.socialGithub },
    { label: 'LinkedIn', href: settings.socialLinkedin },
    { label: 'Behance', href: settings.socialBehance },
  ].filter((item) => Boolean(item.href));

  const directChannels = [
    {
      index: '01',
      label: 'Email',
      value: settings.contactEmail,
      href: `mailto:${settings.contactEmail}`,
      external: false,
    },
    {
      index: '02',
      label: 'WhatsApp',
      value: settings.contactPhoneDisplay,
      href: whatsappUrl,
      external: true,
    },
    {
      index: '03',
      label: 'Location',
      value: settings.contactLocationFull,
      href: mapsUrl,
      external: true,
    },
  ];

  const inputClass =
    'w-full rounded-[0.125rem] border border-[var(--line)] bg-[var(--surface)] px-[1.125rem] py-[0.95rem] rv-font-sans rv-text-body text-[var(--foreground)] placeholder:text-[var(--muted)]/60 transition-colors duration-300 focus:border-[var(--accent)] focus:outline-none';

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] rv-font-sans">
      <RevampNav frosted onNavigateHash={handleNavigateHash} />

      <main className="relative w-full overflow-x-hidden">
        <section className="px-[var(--gutter)] pb-[5rem] pt-[8rem] sm:pt-[9.5rem]">
          {/* Top Breadcrumb + Live Availability Strip */}
          <div className="flex flex-wrap items-center justify-between gap-[1rem] border-b border-[var(--line)] pb-[1.5rem]">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="rv-nav-link inline-flex items-center gap-[0.65rem] rv-text-eyebrow font-medium uppercase tracking-[0.2em]"
            >
              <span className="text-[var(--accent)]" aria-hidden="true">
                ←
              </span>
              <span>Back to Home</span>
            </button>

            <span className="inline-flex items-center gap-[0.55rem] rv-text-eyebrow font-medium uppercase tracking-[0.2em] text-[var(--muted)]">
              <span
                aria-hidden="true"
                className="h-[0.45rem] w-[0.45rem] rounded-full bg-[var(--accent)]"
              />
              <span>{heroContent.badgeText || 'Available for Work'}</span>
              {philippineTime && (
                <>
                  <span className="opacity-40">·</span>
                  <span className="tabular-nums text-[var(--foreground)]">
                    PH {philippineTime}
                  </span>
                </>
              )}
            </span>
          </div>

          {/* Monumental Contact Header */}
          <div className="mt-[3rem]">
            <Eyebrow>Contact Me</Eyebrow>

            <SplitLines
              as="h1"
              lines={['Start a', 'conversation.']}
              trigger="mount"
              delayMs={80}
              durationMs={860}
              className="mt-[1.5rem] max-w-[14ch] rv-font-display text-[clamp(3rem,8vw,7.5rem)] uppercase leading-[0.9] tracking-[-0.01em] text-[var(--foreground)]"
            />

            <p className="mt-[1.75rem] max-w-[48ch] rv-text-lead text-[var(--muted)]">
              Have a product, dashboard, or web experience worth building? Send a brief
              below — I read every message and respond within 24 hours.
            </p>
          </div>

          {/* 12-Column Editorial Split: Form (7 cols) + Studio Card & Direct Channels (5 cols) */}
          <div className="mt-[4rem] grid grid-cols-1 gap-y-[4rem] border-t border-[var(--line)] pt-[4rem] lg:grid-cols-12 lg:gap-x-[var(--gutter)]">
            {/* Left — Project Inquiry Form */}
            <div className="lg:col-span-7">
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="space-y-[2rem]"
              >
                {error && (
                  <div className="border border-[var(--accent)]/60 bg-[var(--surface)] p-[1.25rem]">
                    <p className="rv-text-body font-medium text-[var(--accent)]">
                      {error}
                    </p>
                    <p className="mt-[0.5rem] rv-text-eyebrow leading-[1.6] text-[var(--muted)]">
                      You can also reach me directly via{' '}
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="text-[var(--foreground)] underline decoration-[var(--accent)] underline-offset-4 transition-colors hover:text-[var(--accent)]"
                      >
                        {settings.contactEmail}
                      </a>{' '}
                      or{' '}
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-[var(--foreground)] underline decoration-[var(--accent)] underline-offset-4 transition-colors hover:text-[var(--accent)]"
                      >
                        WhatsApp
                      </a>
                      .
                    </p>
                  </div>
                )}

                {/* Name Row */}
                <div className="grid grid-cols-1 gap-[1.5rem] sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="firstName"
                      className="mb-[0.65rem] block rv-text-eyebrow font-medium uppercase tracking-[0.2em] text-[var(--muted)]"
                    >
                      <span className="text-[var(--accent)]">01 / </span>
                      First Name *
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      required
                      placeholder="Your first name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lastName"
                      className="mb-[0.65rem] block rv-text-eyebrow font-medium uppercase tracking-[0.2em] text-[var(--muted)]"
                    >
                      <span className="text-[var(--accent)]">02 / </span>
                      Last Name *
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      required
                      placeholder="Your last name"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-[0.65rem] block rv-text-eyebrow font-medium uppercase tracking-[0.2em] text-[var(--muted)]"
                  >
                    <span className="text-[var(--accent)]">03 / </span>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    placeholder="you@company.com"
                    className={inputClass}
                  />
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-[0.65rem] block rv-text-eyebrow font-medium uppercase tracking-[0.2em] text-[var(--muted)]"
                  >
                    <span className="text-[var(--accent)]">04 / </span>
                    Phone Number{' '}
                    <span className="opacity-60">(Optional)</span>
                  </label>
                  <div className="flex">
                    <div className="flex shrink-0 items-center border border-r-0 border-[var(--line)] bg-[var(--surface-2)] px-[1rem] rv-text-eyebrow font-medium tabular-nums tracking-[0.12em] text-[var(--muted)]">
                      🇵🇭 +63
                    </div>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="(965) 639-4996"
                      className={`${inputClass} rounded-l-none`}
                    />
                  </div>
                </div>

                {/* Project Brief */}
                <div>
                  <label
                    htmlFor="project"
                    className="mb-[0.65rem] block rv-text-eyebrow font-medium uppercase tracking-[0.2em] text-[var(--muted)]"
                  >
                    <span className="text-[var(--accent)]">05 / </span>
                    What are we building? *
                  </label>
                  <textarea
                    id="project"
                    name="project"
                    value={formData.project}
                    onChange={handleInputChange}
                    required
                    rows={5}
                    placeholder="Share your goals, timeline, and scope..."
                    className={`${inputClass} resize-none`}
                  />
                </div>

                {/* Honeypot: bots fill this in, humans never see it */}
                <input
                  type="checkbox"
                  name="botcheck"
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />

                {/* Privacy reassurance + Submit CTA */}
                <div className="border-t border-[var(--line)] pt-[2rem]">
                  <p className="mb-[1.5rem] rv-text-eyebrow leading-[1.6] tracking-[0.06em] text-[var(--muted)]">
                    Your details stay strictly confidential and are only used to respond
                    to your inquiry.
                  </p>

                  <button
                    type="submit"
                    disabled={isSubmitted || isLoading}
                    className={`group flex w-full items-center justify-between rounded-[0.125rem] px-[1.75rem] py-[1.25rem] rv-font-sans rv-text-eyebrow font-semibold uppercase tracking-[0.22em] transition-all duration-300 ${
                      isSubmitted
                        ? 'bg-[var(--foreground)] text-[var(--background)]'
                        : isLoading
                        ? 'cursor-not-allowed bg-[var(--surface-2)] text-[var(--muted)]'
                        : 'bg-[var(--accent)] text-[var(--background)] hover:bg-[var(--accent-2)]'
                    }`}
                  >
                    <span>
                      {isSubmitted
                        ? 'Message Sent — Thank You'
                        : isLoading
                        ? 'Sending Message...'
                        : 'Send Project Brief'}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`text-[1.1rem] transition-transform duration-300 ${
                        !isLoading && !isSubmitted
                          ? 'group-hover:translate-x-[4px] group-hover:-translate-y-[2px]'
                          : ''
                      }`}
                    >
                      {isSubmitted ? '✓' : isLoading ? '···' : '↗'}
                    </span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right — Studio Visual, Response Metrics & Direct Channels */}
            <div className="flex flex-col justify-between gap-[3rem] lg:col-span-5">
              {/* Studio Portrait Frame */}
              <div className="relative overflow-hidden rounded-[0.125rem] border border-[var(--line)] bg-[var(--surface)]">
                {/* Architectural radial backdrop + subtle display monogram */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(90% 80% at 50% 100%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 70%), radial-gradient(120% 120% at 20% 10%, var(--surface-2), var(--background))',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-[12%] flex justify-center select-none rv-font-display text-[10rem] leading-none tracking-[-0.02em] text-[var(--accent)] opacity-85"
                >
                  EJ
                </div>

                <div className="relative z-10 aspect-[4/4] w-full sm:aspect-[5/4]">
                  <LiquidImage
                    src={jamesCutout}
                    alt="Efraim James Talucod"
                    bare
                    maxScale={22}
                    objectFit="contain"
                    objectPosition="center bottom"
                    className="h-full w-full"
                  />
                </div>

                {/* Bottom melt gradient */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[28%]"
                  style={{
                    background: 'linear-gradient(to bottom, transparent, var(--surface))',
                  }}
                />

                {/* Caption strip */}
                <div className="relative z-30 flex items-center justify-between border-t border-[var(--line)] bg-[var(--surface)] px-[1.25rem] py-[1rem]">
                  <span className="rv-text-eyebrow font-medium uppercase tracking-[0.2em] text-[var(--foreground)]">
                    Efraim James Talucod
                  </span>
                  <span className="rv-text-eyebrow uppercase tracking-[0.18em] text-[var(--muted)]">
                    Direct Line
                  </span>
                </div>
              </div>

              {/* Response Metrics (24h / 100%) */}
              <dl className="grid grid-cols-2 border-y border-[var(--line)]">
                <div className="group py-[1.75rem] pr-[1.5rem]">
                  <dd className="rv-hover-accent rv-font-display rv-text-h1 leading-none tracking-[-0.01em] tabular-nums">
                    24H
                  </dd>
                  <dt className="mt-[0.65rem] rv-text-eyebrow uppercase tracking-[0.18em] text-[var(--muted)]">
                    Response Time
                  </dt>
                </div>
                <div className="group border-l border-[var(--line)] py-[1.75rem] pl-[1.5rem]">
                  <dd className="rv-hover-accent rv-font-display rv-text-h1 leading-none tracking-[-0.01em] tabular-nums">
                    100%
                  </dd>
                  <dt className="mt-[0.65rem] rv-text-eyebrow uppercase tracking-[0.18em] text-[var(--muted)]">
                    Client Commitment
                  </dt>
                </div>
              </dl>

              {/* Direct Channels */}
              <div>
                <p className="mb-[1rem] rv-text-eyebrow uppercase tracking-[0.22em] text-[var(--muted)]">
                  Direct Channels
                </p>
                <ul>
                  {directChannels.map((channel, idx) => {
                    const isLast = idx === directChannels.length - 1;
                    return (
                      <li
                        key={channel.label}
                        className={`border-t border-[var(--line)] py-[1.25rem] ${
                          isLast ? 'border-b' : ''
                        }`}
                      >
                        <a
                          href={channel.href}
                          target={channel.external ? '_blank' : undefined}
                          rel={channel.external ? 'noreferrer noopener' : undefined}
                          className="group flex items-baseline justify-between gap-[1rem]"
                        >
                          <span className="min-w-0">
                            <span className="block rv-text-eyebrow uppercase tracking-[0.2em] text-[var(--muted)]">
                              <span className="text-[var(--accent)]">
                                {channel.index} /{' '}
                              </span>
                              {channel.label}
                            </span>
                            <span className="rv-hover-accent mt-[0.35rem] block break-all rv-font-sans rv-text-body font-medium sm:break-normal">
                              {channel.value}
                            </span>
                          </span>
                          <span
                            aria-hidden="true"
                            className="shrink-0 rv-text-body text-[var(--accent)] transition-transform duration-300 group-hover:translate-x-[3px] group-hover:-translate-y-[2px]"
                          >
                            ↗
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Matching 3-Column Editorial Footer Bar */}
        <footer className="px-[var(--gutter)]">
          <div className="grid grid-cols-1 gap-[2.5rem] border-t border-[var(--line)] py-[3rem] lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="rv-font-display rv-text-h2 uppercase leading-none tracking-[-0.01em] text-[var(--foreground)]">
                Efraim James
              </p>
              <p className="mt-[1rem] rv-text-eyebrow uppercase tracking-[0.22em] text-[var(--muted)]">
                {settings.contactLocationFull}
              </p>
            </div>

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

            <div className="lg:col-span-3 lg:text-right">
              <p className="rv-text-eyebrow uppercase tracking-[0.18em] text-[var(--muted)]">
                {settings.copyrightText}
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default ContactPage;
