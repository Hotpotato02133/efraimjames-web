# agents.md — Efraim James Portfolio

Context for AI coding agents working in this repository. Everything below was verified against the source code; if the code and this file disagree, trust the code and update this file.

**Two major milestones shape the current architecture:**
1. **Supabase CMS & Analytics (`d116508`, `2eb628f`)**: Content (projects, work history, hero toolkit, about copy, capabilities, site settings, custom sections, resume URL) lives in Supabase Postgres + Storage and is editable at `/admin` without touching code, with a bundled fallback in `src/data/fallback.ts`. See **§16–18**.
2. **Dark Editorial Revamp (`e2f16b6`, `1ce8064`, `6c8bf6f`, merged in PR #1 `ca9f8ac`)**: All public routes (`/`, `/project/:id`, `/contact`) were rebuilt with a dark editorial design system (`src/styles/revamp.css`, scoped to `html.revamp-landing`), `Anton` + `Onest` typography, and Lenis smooth scrolling. The `/admin/*` CMS keeps its light Tailwind UI. Legacy pre-revamp light-theme components still sit in `src/components/` but are no longer mounted by `App.tsx`.

---

## 1. Project Overview

| | |
|---|---|
| **Name** | Efraim James Portfolio (`package.json` name is still the template default `vite-react-typescript-starter`, version `0.0.0`) |
| **Owner** | Efraim James Talucod — Fullstack / Software Engineer with a UI/UX design background, Zamboanga City, Philippines |
| **Live URL** | `https://efraimjames-web.vercel.app` |
| **Type** | Personal portfolio SPA with client-side routing, Supabase CMS, and Vercel serverless analytics |
| **Stack** | React 18 + TypeScript + Vite 6 + Tailwind CSS 3 + Lenis + Framer Motion + Recharts + Supabase (Postgres/Auth/Storage) + Vercel serverless functions |
| **Positioning** | Fullstack / Software Engineer with a strong UI/UX background. `<title>` is `"Efraim James \| Fullstack Developer"`; hero stacked roles are `Engineer / Fullstack / Designer / Architect`. Keep new copy in this voice. |
| **Branches** | `master` (production, auto-deployed to Vercel) and `staging` (integration branch) |

The site presents: a dark editorial landing page with cinematic preloader, hero (live Philippine time + resume download), toolkit marquee, about + capabilities, featured & collaborative projects, impact metrics, interactive work history, optional custom sections, dedicated project case-study pages (`/project/:id`), a standalone contact page (`/contact`) wired to Web3Forms, and a protected CMS + analytics dashboard (`/admin`).

---

## 2. Tech Stack

### Fonts
- **Anton** + **Onest** (400/500/600) — loaded in `index.html`; the primary display (`--font-display`) and body (`--font-sans`) fonts on all revamped public routes (`src/styles/revamp.css`).
- **Plus Jakarta Sans** (200–800, incl. italics) — imported in `src/index.css`; Tailwind's default `sans`, used by `/admin/*` and legacy components.
- **Instrument Serif** & **Inter** — still loaded in `index.html` (legacy / mostly unused on revamped routes).

---

## 3. Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite dev server (also serves `api/*.ts` locally via the `vercelApiDev` plugin in `vite.config.ts`) |
| `npm run build` | Production build into `dist/` (`vite build` only — does **not** run `tsc`) |
| `npm run preview` | Preview the built `dist/` bundle |
| `npm run lint` | Run ESLint |
| `npm run db:seed` | One-time Supabase seed script (`node scripts/seed.mjs`, requires `SUPABASE_SERVICE_ROLE_KEY`) |
| `npx tsc -b` | Full TypeScript type-check (covers both `src/` and `api/`) |

There is **no test framework** configured. Always run `npx tsc -b` and `npm run build` before finishing code changes.

---

## 4. Directory Structure

Run `ls`/`find` for the full tree. Key active areas:
- `src/components/landing/` — Active revamped landing page and shared dark-editorial primitives (`RevampNav`, `RevampContactFooter`, `Eyebrow`, `SplitText`, `LiquidImage`, `useInViewOnce`).
- `src/components/ProjectCaseStudy.tsx` — Editorial chapter renderer used by `ProjectDetails.tsx` when rich case-study data exists in `src/data/caseStudies.ts`.
- `src/pages/` — Standalone public routes (`ProjectDetails.tsx`, `ContactPage.tsx`).
- `src/admin/` — Protected CMS & analytics dashboard (`/admin/*`).
- `src/lib/` — Supabase client, cached content getters, admin CRUD API, analytics tracker, icon registry, Web3Forms helper.
- `src/data/` — `fallback.ts` (static fallback snapshot) and `caseStudies.ts` (deep case studies keyed by project slug).
- `src/styles/revamp.css` — Scoped dark editorial design tokens, adaptive `rem` grid, and motion utilities.
- `api/` — Vercel serverless functions (`track.ts`, `analytics-summary.ts`).
- `supabase/migrations/` — SQL schema, RLS, Storage policies, and resume column migrations (`0001_init.sql`, `0002_storage_policies.sql`, `0003_hero_resume.sql`).
- `docs/screenshots/` — Desktop preview PNGs embedded in `README.md` (kept outside `public/` so Vite doesn't copy them into `dist/`).

---

## 5. Routing

Defined in `src/App.tsx` (router provided in `src/main.tsx`):

| Path | Element | Notes |
|---|---|---|
| `/` | `components/landing/LandingPage.tsx` | Revamped dark editorial landing page |
| `/contact` | `pages/ContactPage.tsx` | Revamped dark editorial standalone contact page |
| `/project/:id` | `pages/ProjectDetails.tsx` | Revamped project detail & case-study page (`id` matches `projects.id`); renders "Project Not Found" fallback for unknown ids |
| `/admin/login` | `admin/AdminLogin.tsx` | Supabase Auth email/password sign-in |
| `/admin` | `admin/AdminLayout.tsx` (layout) | Session-gated — redirects to `/admin/login` if unauthenticated. Nested routes: `index` → `AnalyticsDashboard`, `projects`, `work-history`, `hero-about`, `site-settings`, `sections`. See §17. |

There is no catch-all/404 route. `App.tsx` tracks `pageview` events via `trackEvent('pageview', { path })` on every non-`/admin` route change.

> **Deployment note:** Because this uses `BrowserRouter`, `vercel.json` rewrites all non-`/api/*` paths to `/index.html` so deep links like `/project/smile` work on refresh.

### Home page section order (`LandingPage.tsx`)

Rendered inside `html.revamp-landing` (`bg-[var(--background)] text-[var(--foreground)] rv-font-sans`) with Lenis smooth scroll:

| # | Component | Section `id` | Data Source |
|---|---|---|---|
| — | `RevampPreloader` | — (fixed, `z-[100]`) | Skipped when `location.hash` is set or `prefers-reduced-motion: reduce` |
| — | `RevampNav` | — (fixed, `z-50`) | Static nav links (`#about`, `#projects`, `#impact`, `#work-history`, `#contact`) |
| 1 | `RevampHero` | `#top` | `hero_content` (badge, subheading, resume) + bundled `james-cutout.png` + live PH time |
| 2 | `RevampMarquee` | — | `hero_toolkit` + `ICON_REGISTRY` (with dark-safe color overrides) |
| 3 | `RevampStory` | `#about`, `#what-i-can-do` | `about_content` (left column) + `capabilities` `01–06` (right column) |
| 4 | `RevampProjects` | `#projects` | `projects` filtered to `featured` + `collaborative`, sorted by `displayOrder` |
| 5 | `RevampImpact` | `#impact` | Live counts derived from `projects`, `work_history`, and `hero_toolkit` |
| 6 | `RevampWorkHistory` | `#work-history` | `work_history` + mapped company showcase visuals |
| 7 | `DarkCustomSection` | `section.slug` | Enabled rows from `custom_sections` (rendered inline inside `LandingPage.tsx`) |
| 8 | `RevampContactFooter` | `#contact` | `site_settings` + `hero_content` (resume download) |

---

## 6. Components

### Active Revamped Components (`src/components/landing/`)

- **`LandingPage.tsx`**: Activates `html.revamp-landing` + adaptive `rem` scaling (`> 1920px` JS handler), manages Lenis smooth scroll + RAF loop, skips the preloader on incoming hash links (e.g. returning from `/project/:id` to `/#projects`), and renders all home sections plus enabled `custom_sections`.
- **`RevampPreloader.tsx`**: Locks scroll on load, counts `0 → 100%` over 2000 ms, fades labels, wipes overlay upward, and unlocks scroll. Automatically bypassed for reduced motion or hash navigation.
- **`RevampNav.tsx`**: Fixed top header with `/Logo1.png` circular badge + `Efraim James`, desktop links (`About`, `Projects`, `Impact`, `Experience`, `Contact`), mobile burger + full-screen animated menu overlay (Escape to close). Accepts optional `frosted` prop for content-heavy sub-pages (`ProjectDetails`, `ContactPage`).
- **`RevampHero.tsx`**: Stacked `Anton` role words (`Engineer`, `Fullstack`, `Designer`, `Architect`), CMS bio subheading, live Philippine time (`Asia/Manila`, updated every 15 s) alongside `badgeText`, resume download button (`heroContent.resumeUrl` or bundled `CV-EFRAIM-JAMES-2026.pdf`, tracked via `resume_download`), giant accent-red `EFRAIM / JAMES` behind `james-cutout.png` (`LiquidImage`), and a "Scroll to enter" cue.
- **`RevampMarquee.tsx`**: Bordered infinite horizontal ticker (`rv-marquee-track`, 22 s loop) displaying `hero_toolkit` items with dark-safe icon color overrides and accent-red dot separators.
- **`RevampStory.tsx`**: 12-column split — left column renders `about_content` (`paragraph1`, `paragraph2`, `tags`), right column (`#what-i-can-do`) renders `capabilities` numbered `01–06`.
- **`RevampProjects.tsx`**: 2-column asymmetric grid (odd cards offset down `6rem` at `md+`) showing `featured` + `collaborative` projects. Each card uses `LiquidImage`, shows year + role/scope badge + category/tags, links to `/project/:id` and live URL (hidden when `link === '#'`), and tracks `project_click`.
- **`RevampImpact.tsx`**: 4-column "By The Numbers" metrics strip (`3+` years, live `projects.length`, `workHistory.length`, `toolkit.length`).
- **`RevampWorkHistory.tsx`**: Interactive 2-column selector (`onMouseEnter`/`onFocus`/`onClick`) showing numbered company rows on the left and an animated detail panel on the right (`SplitWords` description, `LiquidImage` company preview visual from `EXPERIENCE_VISUALS`, clickable project logo links, and skill tags).
- **`RevampContactFooter.tsx`**: Shared editorial footer with large `mailto:` link, quick actions (`/contact`, WhatsApp, Resume download), social links (`GitHub`, `LinkedIn`, `Behance`), location, and copyright — all driven by `site_settings`.
- **Shared primitives**:
  - `Eyebrow.tsx` — uppercase label with red dot prefix.
  - `SplitText.tsx` — `SplitLines`, `SplitWords`, and `SplitLetters` masked reveal animations.
  - `LiquidImage.tsx` — image wrapper with SVG turbulence displacement hover effect (disabled on reduced motion).
  - `useInViewOnce.ts` — IntersectionObserver hook + `usePrefersReducedMotion()` helper.

### `ProjectCaseStudy.tsx` (`src/components/ProjectCaseStudy.tsx`)
- Reusable editorial case-study renderer used on `/project/:id` whenever `PROJECT_CASE_STUDIES[project.id]` is defined in `src/data/caseStudies.ts`.
- Renders sticky-rail numbered chapters (`01` Overview, problem/solution, architecture/decisions, highlights, outcomes) matching `revamp.css`.

### Legacy / Unused Pre-Revamp Components (`src/components/`)
The original light-theme portfolio components remain in the repo but are **not imported by `App.tsx` or any active route**:
`Header.tsx`, `Hero.tsx`, `WhatICanDo.tsx`, `Projects.tsx`, `CollaborativeProjects.tsx`, `OtherProjects.tsx`, `LetsTalkMarquee.tsx`, `About.tsx`, `WorkHistory.tsx`, `Contact.tsx`, `Footer.tsx`, `InfiniteMarquee.tsx`, `CustomSectionBlock.tsx`, `BackToTop.tsx`, `Skills.tsx`, and `src/components/ui/*` (`bento-grid`, `tracing-beam`, `spotlight-card`, `animated-tooltip`, `button`). Safe candidates for future cleanup once confirmed no longer needed.

---

## 7. Pages

### `pages/ProjectDetails.tsx` (`/project/:id`)
- Activates `html.revamp-landing` + adaptive `rem` grid + Lenis smooth scroll; jumps to top whenever `id` changes.
- Uses `RevampNav` (with `frosted`) and `RevampContactFooter`.
- Header shows Back to Projects (`navigate('/#projects')`), category eyebrow, `Anton` project title, short description, 4-column metadata strip (`01 / Year`, `02 / Client`, `03 / Role`, `04 / Deployment` live link), and full-width `LiquidImage` cover.
- Body: renders `ProjectCaseStudy` if `PROJECT_CASE_STUDIES[project.id]` exists; otherwise renders `fullDescription` and `tags`.
- Bottom: up to 3 **Related Projects** in the same `category` via `getRelatedProjects`.

### `pages/ContactPage.tsx` (`/contact`)
- Activates `html.revamp-landing` + adaptive `rem` grid + Lenis smooth scroll; uses `RevampNav`.
- Top bar with Back to Home (`navigate('/')`), availability status, and live Philippine time.
- Two-column layout: numbered Web3Forms inquiry form (`sendContactForm`, tracks `contact_submit`) on the left, and portrait card (`james-cutout.png` via `LiquidImage`) + direct contact channels (email, WhatsApp, location, resume download, social links) on the right.

---

## 8. Data Layer — `src/data/fallback.ts` & `src/data/caseStudies.ts`

Live content is read from Supabase via `src/lib/content.ts` (see §16); TypeScript interfaces live in `src/lib/types.ts`.

- **`src/data/fallback.ts`**: Frozen snapshot of all CMS tables (`fallbackProjects`, `fallbackWorkHistory`, `fallbackHeroToolkit`, `fallbackHeroContent`, `fallbackAboutContent`, `fallbackSiteSettings`, `fallbackCapabilities`, `fallbackCustomSections`, `fallbackPageBlocks`). Used synchronously on initial render by `useContent()` and as a safety net whenever Supabase is unconfigured or unreachable.
- **`src/data/caseStudies.ts`**: Code-authored long-form case study content (`PROJECT_CASE_STUDIES: Record<string, ProjectCaseStudyContent>`). Currently populated for:
  - `smile` (Smile Dental Scheduling SaaS)
  - `digital-archiving-management-system` (DAMS)

### Seeded / Fallback Projects (17 total)

| id | Title | Category | Year | Section | Link |
|---|---|---|---|---|---|
| `smile` | Smile Dental Scheduling SaaS | Fullstack Project | 2026 | `featured` (+ case study) | `smile-vert-eight.vercel.app` |
| `zion-shop` | Zion Shop | Fullstack Project | 2026 | `featured` | `zion-shop-znej.vercel.app` |
| `digital-archiving-management-system` | Digital Archiving Management System | Fullstack Project | 2025 | `featured` (+ case study) | `digitalarchive.alwaysdata.net` |
| `facundo` | Facundo Booking | Fullstack Project | 2024 | `collaborative` | `fcvndo.com` |
| `broadheader` | Broadheader | Fullstack Project | 2024 | `collaborative` | `broadheader.com` |
| `ofbank-mobile` … `banner-design` (12 items) | Design & earlier frontend works | UI/UX / Web / Frontend / Graphic | 2023–2024 | `other` | Behance / Vercel / `#` |

---

## 9. Contact Form / Web3Forms

`pages/ContactPage.tsx` (and legacy `components/Contact.tsx`) submits through `src/lib/sendContactForm.ts`:

- Submits via `fetch` POST to Web3Forms API (`https://api.web3forms.com/submit`).
- Visible fields: `firstName`*, `lastName`*, `email`*, `phone` (with `+63` prefix), `project`* (textarea). `*` = required.
- Anti-spam: Hidden honeypot checkbox named `botcheck`.
- Failure fallback: If `VITE_WEB3FORMS_ACCESS_KEY` is missing or the request fails, the UI surfaces a direct email link to `site_settings.contactEmail` (`efraimjamestalucod88@gmail.com`).

---

## 10. Styling System

### Active Public Design System (`src/styles/revamp.css`)
Strictly scoped to `html.revamp-landing` (added/removed in `useEffect` by `LandingPage`, `ProjectDetails`, and `ContactPage`) so `/admin/*` stays completely isolated:

- **Palette**:
  - `--background: #08080a`, `--surface: #111114`, `--surface-2: #17171b`
  - `--foreground: #f3f1ea`, `--muted: #807f78`
  - `--line: rgba(243, 241, 234, 0.1)`, `--line-strong: rgba(243, 241, 234, 0.22)`
  - `--accent: #ff3b1d`, `--accent-2: #ff6a3d`
- **Typography**: `.rv-font-display` (`Anton`), `.rv-font-sans` (`Onest`), and `.rv-text-*` scale utilities (`hero`, `mega`, `display`, `h1`, `h2`, `h3`, `lead`, `body`, `eyebrow`).
- **Adaptive `rem` grid**: Responsive root `font-size` rules in `revamp.css` (`<= 1920px`, `<= 1440px`, `<= 1024px`, `<= 640px`) paired with a JS resize listener for viewports `> 1920px` (`BASE_W = 1920`, `COEF = 0.6666`).
- **Spacing**: `--gutter: 2.5rem` (`16px` on `<= 640px`), `--section: 9rem`.
- **Motion**: Lenis smooth scroll (`smoothWheel: true`), `.rv-reveal` / `.rv-visible` CSS transitions triggered by `useInViewOnce`, `SplitText` reveals, and `LiquidImage` SVG filter hover. All motion respects `prefers-reduced-motion: reduce`.

### Tailwind & Global CSS (`tailwind.config.js`, `src/index.css`)
- Still used by `/admin/*` (light surface, emerald/slate accents, `Plus Jakarta Sans`) and utility classes across all components.
- Watch out for legacy global rules in `src/index.css` (e.g., `<= 640px` `!important` heading clamps and global `outline: none` on focused buttons/inputs).

---

## 11. Assets & Docs

Imported via ES modules from `src/assets/` (Vite fingerprints them). `public/` files are referenced by absolute path (`/Logo1.png`).

- **In active use**: `james-cutout.png`, `Quantyx Trading Journal.jpg`, `Smile Project.jpg`, `Zion Shop.jpg`, `DAMS Project.jpg`, `Facundo-cover.png`, `Broadheader.jpg`, `Leafly-cover.png`, `service-1a/1b/1c.jpg`, `service-2a/2b/2c.png`, `service-3a/3b.jpg`, `service-4a/4b/4d.jpg`, `yolk-logo.png`, `inspo-logo.png`, `broadheader-logo.png`, `facundo-logo.png`, `oro-logo.png`, `CV-EFRAIM-JAMES-2026.pdf`, `public/Logo1.png`.
- **README previews**: `docs/screenshots/` (`hero.png`, `projects.png`, `project-details.png`, `contact.png`) — referenced by `README.md`, intentionally outside `public/` so they don't bloat `dist/`.
- **Legacy / unreferenced candidates for cleanup**: `hero-bg.png`, `contact-bg.png`, `contact-page-img.png`, `Flux.jpg`, `about-img.jpg`, `about-img 1.jpg`, `berkay.jpg`, `bpg.webp`, `carousel-11.jpg`, `carousel-2a.jpg`, `carousel-a.jpg`, `carousel-b.jpg`, `hero-section-sample.png`, `me1.png`, `mockup1.jpeg`, `react.svg`, `service-11/22/33/44.jpg`, `service-4c.png`, `src/assets/Logo1.png`, `public/CV-EFRAIM-JAMES-TALUCOD.pdf`, `public/vite.svg`.
- **Image sizes**: Several project images are large (e.g. `Zion Shop.jpg` ≈ 3.0 MB, `Quantyx Trading Journal.jpg` ≈ 2.5 MB, `DAMS Project.jpg` ≈ 2.4 MB, `Broadheader.jpg` ≈ 1.7 MB, `Leafly-cover.png` ≈ 1.3 MB) — converting to WebP/AVIF would improve load times.
- **Updating the resume**: Upload a new PDF via `/admin` → **Hero & About** → **Hero** tab under **Resume / CV Document** (saved to Supabase Storage and `hero_content`). To replace the bundled fallback, replace `src/assets/CV-EFRAIM-JAMES-2026.pdf`.

---

## 12. Conventions

- **Landing components (`src/components/landing/`)**: Named exports (`export const RevampHero = ...`), scoped to `revamp.css` custom properties (`var(--background)`, `var(--foreground)`, `var(--accent)`, `var(--gutter)`, etc.).
- **Pages & legacy components**: `PascalCase.tsx`, default-exported arrow-function components.
- **Hooks**: `useCamelCase.ts` in `src/hooks/` (and `useInViewOnce.ts` in `src/components/landing/`), named exports.
- **Handlers**: prefixed `handle` (`handleNavigateHash`, `handleSubmit`, `handleDownloadResume`).
- **Icons**: Lucide for admin/UI icons; `react-icons` (via `src/lib/iconRegistry.tsx`) for brand logos.
- Semantic `<section id="...">` for each home section — the `id` is the scroll target used by `RevampNav` and incoming hash links.

---

## 13. Known Issues & Gotchas

Useful when fixing bugs or extending the site:

1. **`page_blocks` ordering/toggles aren't wired into `LandingPage.tsx`.** `/admin/sections` edits both `page_blocks` and `custom_sections`. `LandingPage.tsx` renders enabled `custom_sections` before `RevampContactFooter`, but built-in home sections (`RevampHero`, `RevampMarquee`, `RevampStory`, `RevampProjects`, `RevampImpact`, `RevampWorkHistory`) are mounted directly in JSX rather than driven by `page_blocks`.
2. **`RevampProjects` only displays `featured` + `collaborative` projects.** Projects with `section === 'other'` are omitted from the home page grid (though they are still counted in `RevampImpact`'s total and accessible directly at `/project/:id`).
3. **Rich case studies (`src/data/caseStudies.ts`) are code-managed, not in Supabase.** Adding a deep multi-chapter case study for a new project requires adding an entry to `PROJECT_CASE_STUDIES` keyed by `project.id`.
4. **Legacy pre-revamp components still live in `src/components/`.** Files like `Header.tsx`, `Hero.tsx`, `Projects.tsx`, `OtherProjects.tsx`, `About.tsx`, `WorkHistory.tsx`, `Contact.tsx`, `Footer.tsx`, and `Skills.tsx` are no longer mounted by `App.tsx` — don't edit them expecting changes to show up on `/`.
5. **Dark mode script in `index.html` is vestigial.** `index.html` still sets `class="dark"` from `localStorage.darkMode` / system preference, and `useDarkMode` is unused; public routes are styled via `html.revamp-landing` (`revamp.css`), while `/admin` is light-only.
6. **Unused fonts & large images.** `Inter` and `Instrument Serif` are loaded in `index.html` without active usage on revamped routes; several project cover images are 1–3 MB.
7. **Accessibility & global CSS quirks.** `src/index.css` still has global `outline: none` on focused controls and `<= 640px` `!important` heading size clamps.
8. **SEO & metadata.** Only a basic `<meta name="description">`; no Open Graph/Twitter tags, sitemap, or per-route public titles. The favicon link declares `type="image/svg+xml"` for `/Logo1.png`.
9. **`package.json` `name`** is still `vite-react-typescript-starter`.
10. *(fixed in revamp / PR #1)* Hash navigation from `/project/:id` and `/contact` back to `/#projects` etc. now works smoothly via `LandingPage.tsx`; `RevampNav` works across all public routes; `README.md` has been replaced with a complete project guide and preview screenshots.

---

## 14. Working in This Repo — Checklist for Agents

- Always: never commit `.env` or API credentials.
- Verify changes with `npx tsc -b` and `npm run build` before committing.
- Public UI changes belong in `src/components/landing/`, `src/pages/`, and `src/styles/revamp.css` (not the legacy components in `src/components/`).

---

## 15. Deployment

- **Live host**: Vercel — `https://efraimjames-web.vercel.app` (deploys automatically from `master`).
- `npm run build` → static output in `dist/`; `api/*.ts` deploy as Vercel serverless functions with zero extra config.
- `vercel.json` defines the SPA rewrite that explicitly excludes `/api`: `{"rewrites":[{"source":"/((?!api/).*)","destination":"/index.html"}]}`. During `npm run dev`, the `vercelApiDev` plugin in `vite.config.ts` serves the same `api/*.ts` files locally via `ssrLoadModule` with `.env` loaded into `process.env`.
- **Required environment variables** (set in Vercel **Project Settings → Environment Variables**):
  | Variable | Exposure | Notes |
  |---|---|---|
  | `VITE_WEB3FORMS_ACCESS_KEY` | Client | Contact form |
  | `VITE_SUPABASE_URL` | Client | Project URL |
  | `VITE_SUPABASE_ANON_KEY` | Client | Publishable/anon key (`sb_publishable_...`) |
  | `SUPABASE_SERVICE_ROLE_KEY` | Server-only (Vercel functions) | Secret key (`sb_secret_...`) — **never** prefix with `VITE_`, never expose client-side |
  Vite inlines `VITE_*` vars **at build time**, not runtime — redeploy after changing them in Vercel.
- No GitHub Actions CI configuration is present; Vercel runs preview/production build checks on PRs and pushes.

---

## 16. Backend Architecture (Supabase)

Added by the CMS migration (`d116508`, `2eb628f`). Full picture:

```
Public site               Admin (/admin/*)              Vercel functions
    │                            │                             │
    ▼                            ▼                             │
src/lib/content.ts  ◄──reads── Supabase Postgres ◄──writes── src/lib/adminApi.ts
(anon key, cached per        (RLS: public SELECT,                │
 page load via cached())      authenticated-only writes)         │
    │                                                            │
    ▼                                                 analytics_events
src/data/fallback.ts                                  (no anon access either way —
(frozen snapshot — used                                only api/track.ts and
 if the Supabase fetch fails,                          api/analytics-summary.ts,
 so the site never goes blank)                         both using the service-role key,
                                                        can touch this table)
```

### Tables (`supabase/migrations/0001_init.sql`, `0002_storage_policies.sql`, `0003_hero_resume.sql`)

| Table | Purpose | Notes |
|---|---|---|
| `projects` | All project cards | `section` (`'featured'\|'collaborative'\|'other'`) + `display_order` drive `RevampProjects.tsx` (`featured` + `collaborative`) and `ProjectDetails.tsx` |
| `work_history` | `RevampWorkHistory.tsx` timeline | `project_links` jsonb array; DB keys `logo_url`/`logo_scale` map to `logo`/`logoScale` |
| `hero_toolkit` | `RevampMarquee.tsx` tech marquee | `icon_key` is a whitelist string resolved against `src/lib/iconRegistry.tsx`'s `ICON_REGISTRY` |
| `hero_content`, `about_content`, `site_settings`, `capabilities` | Singleton / fixed-count content tables | `hero_content` also stores `resume_url`/`resume_filename` (`0003_hero_resume.sql`); `site_settings` feeds `RevampContactFooter` and `ContactPage` |
| `custom_sections` | Generic extra-section blocks | Heading + paragraphs + optional image/button, rendered by `DarkCustomSection` in `LandingPage.tsx` |
| `page_blocks` | Home-page section order/visibility | Managed in `/admin/sections` (note §13.1: not currently consumed by revamped `LandingPage.tsx`) |
| `analytics_events` | Pageviews + conversion events | RLS enabled with **no policies** — unreachable by anon/authenticated clients; only `/api` functions (service-role key) touch it |

**RLS pattern** (every content table): public `SELECT`; `INSERT`/`UPDATE`/`DELETE` restricted to `authenticated`. **This is the real security boundary — the `/admin` route guard in React is UX, not security.**

Storage (`portfolio-assets` bucket, public-read): `0002_storage_policies.sql` grants public `SELECT` and authenticated-only `INSERT`/`UPDATE`/`DELETE` scoped to `bucket_id = 'portfolio-assets'`.

### Data access layer

- **`src/lib/supabaseClient.ts`** — exports `supabase: SupabaseClient | null`, `null` when `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` are missing. Every consumer must handle the `null` case.
- **`src/lib/content.ts`** — public-facing read API (`getProjects`, `getProjectById`, `getRelatedProjects`, `getWorkHistory`, `getHeroContent`, `getHeroToolkit`, `getAboutContent`, `getSiteSettings`, `getCapabilities`, `getPageBlocks`, `getCustomSections`). Wrapped in `cached()` to deduplicate per page load; falls back to `src/data/fallback.ts` on error or when `supabase === null`.
- **`src/hooks/useContent.ts`** — renders fallback synchronously on mount, swaps in live Supabase data once resolved (no blank flash).
- **`src/lib/adminApi.ts`** — uncached write-side CRUD used only by `/admin/*` pages (`uploadAsset` + per-table list/save/delete/move). Throws on error so the admin UI surfaces failures.

### One-off scripts

- `scripts/seed.mjs` (`npm run db:seed`) — uploads project/logo images to Storage and inserts initial static content into every table using `SUPABASE_SERVICE_ROLE_KEY`.

---

## 17. Admin / CMS (`src/admin/**`, routes under `/admin`)

- **Auth**: `AdminLogin.tsx` calls `supabase.auth.signInWithPassword()`; shows `"Supabase is not configured (missing env vars)."` if `supabase` is `null`. Single admin account created out-of-band via `supabase.auth.admin.createUser()`.
- **`AdminLayout.tsx`**: Session guard (`getSession` + `onAuthStateChange`), redirects to `/admin/login` when signed out. Owns the shell: collapsible dark `Sidebar` (`Ctrl/Cmd+B`, persisted in `localStorage`), sticky top bar, `ToastProvider`, `ConfirmProvider`, and per-route `document.title`.
- **`nav.ts`**: `NAV_GROUPS` (Overview / Content / Configuration), `findNavItem()`, `CREATOR`, and route-keyed `CREATOR_TIPS`.
- **Shared components (`src/admin/components/`)**: `ui.tsx`, `Toast.tsx`, `ConfirmDialog.tsx`, `Drawer.tsx`, `ImageUpload.tsx` (8 MB limit), `Sidebar.tsx`, `CreatorProfile.tsx`, `TipCard.tsx`.
- **CMS pages (`src/admin/pages/`)**:
  - `ProjectsAdmin.tsx` — three section cards with reorderable rows, Drawer form with auto-slug, cover upload, tag preview, confirm-dialog delete.
  - `WorkHistoryAdmin.tsx` — timeline list + Drawer form with project-links editor (logo upload + zoom).
  - `HeroAboutAdmin.tsx` — tabs: Hero (headline preview + Resume upload dropzone), About, Toolkit, Capabilities.
  - `SiteSettingsAdmin.tsx` — Contact / Social / Footer cards with floating unsaved-changes bar; normalizes WhatsApp digits.
  - `SectionsAdmin.tsx` — `page_blocks` switches + Drawer form for `custom_sections`.

---

## 18. Analytics

- **`src/lib/analytics.ts`** — `trackEvent(type, extra)` for `'pageview' | 'resume_download' | 'contact_submit' | 'project_click'`. Uses a `crypto.randomUUID()` session id cached in `localStorage` (`ej_session_id`) — no cookies. Fires `fetch('/api/track', { keepalive: true })` and swallows failures silently.
- **Call sites**: `pageview` in `App.tsx`; `resume_download` in `RevampHero.tsx`, `RevampContactFooter.tsx`, and `ContactPage.tsx`; `contact_submit` in `ContactPage.tsx` (on `sendContactForm` success); `project_click` in `RevampProjects.tsx`, `ProjectDetails.tsx`, and `ProjectCaseStudy.tsx`.
- **`api/track.ts`** — Vercel function (service-role key), writes to `analytics_events`, derives `device_type`/`browser`/`os` from `user-agent` and `country` from `x-vercel-ip-country`, filters bots.
- **`api/analytics-summary.ts`** — Vercel function; verifies Supabase session JWT (`auth.getUser(token)`) before querying with service-role key. Accepts `?days=` (default 30, max 365) and returns zero-filled daily pageviews, current/previous period totals, top paths/referrers/projects, and per-session device/browser/OS/country breakdowns.
- **`AnalyticsDashboard.tsx`** (`/admin` index route) — 7/30/90-day tabs, stat tiles with period deltas, Recharts area chart, and rank lists.

---

*Last updated: 2026-12-02 — Updated for the dark editorial revamp (`LandingPage`, `ProjectDetails`, `ProjectCaseStudy`, `ContactPage`, `revamp.css`), `README.md` + `docs/screenshots/`, and PR #1 merge to `master` (`ca9f8ac`).*
