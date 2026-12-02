# Efraim James — Developer Portfolio

Personal portfolio website of **Efraim James Talucod**, a Fullstack & Software Engineer with a UI/UX design background based in Zamboanga City, Philippines.

**[🌐 Live Portfolio](https://efraimjames-web.vercel.app)** · **[📬 Contact](https://efraimjames-web.vercel.app/contact)** · **[💼 LinkedIn](https://www.linkedin.com/in/efraim-james-talucod-065959244/)** · **[🎨 Behance](https://www.behance.net/efraimjames)**

[![Efraim James Portfolio Hero](docs/screenshots/hero.png)](https://efraimjames-web.vercel.app)

Built with React, TypeScript, Tailwind CSS, and Supabase, this repository powers both the public portfolio experience and a private admin CMS with built-in, privacy-friendly analytics.

---

## 🖼️ Preview

| Selected Projects | Project Case Study |
| :---: | :---: |
| ![Selected Projects Section](docs/screenshots/projects.png) | ![Smile Dental Scheduling SaaS Case Study](docs/screenshots/project-details.png) |

| Contact Page |
| :---: |
| ![Contact Page](docs/screenshots/contact.png) |

---

## ✨ What's Inside

- **Interactive Landing Page (`/`)** — Smooth scrolling with Lenis, intro preloader, hero section with live Philippine time and downloadable resume, toolkit marquee, about section, featured & collaborative projects, capabilities, work history timeline, and contact footer.
- **Project Detail Pages (`/project/:id`)** — Dedicated case study views for each project covering role, year, client, overview, tech stack, live demo link, and related projects.
- **Contact Page (`/contact`)** — Clean inquiry form powered by Web3Forms with built-in honeypot spam protection and a direct email fallback.
- **Built-in Admin CMS (`/admin`)** — Authenticated dashboard (Supabase Auth + Row Level Security) for managing projects, work history, resume/CV uploads, hero & about copy, site settings, and custom sections without editing code.
- **Privacy-Friendly Analytics** — Cookieless pageview and conversion tracking (project clicks, resume downloads, contact submissions) served via Vercel Serverless Functions and visualized in the admin dashboard.
- **Zero-Blank-Screen Fallback** — If Supabase isn't configured or is temporarily unreachable, the public site automatically falls back to a bundled content snapshot so visitors always see the full portfolio.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite 6, React Router 7 |
| **Styling & Motion** | Tailwind CSS 3, Framer Motion, Lenis (smooth scroll), Lucide Icons, React Icons |
| **Charts (Admin)** | Recharts |
| **Backend & CMS** | Supabase (PostgreSQL, Auth, Storage, Row Level Security) |
| **Serverless & Contact** | Vercel Serverless Functions (`api/`), Web3Forms |
| **Deployment** | Vercel |

---

## 📁 Project Structure

```text
efraimjames-web/
├── api/                        # Vercel serverless endpoints (analytics tracking & summary)
├── docs/
│   └── screenshots/            # Preview screenshots used in this README
├── public/                     # Static public assets (favicon / logo)
├── scripts/
│   └── seed.mjs                # One-time script to seed Supabase tables & storage
├── src/
│   ├── admin/                  # Protected CMS & analytics dashboard (/admin/*)
│   ├── assets/                 # Bundled images, logos, and fallback resume PDF
│   ├── components/
│   │   ├── landing/            # Revamped landing page sections & animations
│   │   └── ui/                 # Shared UI primitives
│   ├── data/
│   │   └── fallback.ts         # Static fallback content when Supabase is unavailable
│   ├── hooks/                  # Data-fetching & UI hooks
│   ├── lib/                    # Supabase client, content loaders, analytics & form helpers
│   ├── pages/                  # Standalone routes (ProjectDetails, ContactPage)
│   ├── styles/                 # Landing page custom styles
│   └── App.tsx                 # Route definitions & pageview tracking
├── supabase/
│   └── migrations/             # SQL schema & Storage security policies
├── .env.example                # Environment variable template
└── vercel.json                 # SPA rewrite rules (excluding /api/*)
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- `npm`

### 1. Clone & Install

```bash
git clone https://github.com/Hotpotato02133/efraimjames-web.git
cd efraimjames-web
npm install
```

### 2. Run Locally (Quick Preview)

You can preview the portfolio right away without setting up any API keys — the app will automatically load the built-in fallback data:

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### 3. Optional: Connect Supabase & Contact Form

To enable the live CMS, analytics dashboard, and contact form locally:

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
2. Fill in your credentials in `.env`:

   | Variable | Visibility | Purpose |
   | --- | --- | --- |
   | `VITE_WEB3FORMS_ACCESS_KEY` | Public (Client) | Sends contact form submissions via [Web3Forms](https://web3forms.com) |
   | `VITE_SUPABASE_URL` | Public (Client) | Your Supabase project URL |
   | `VITE_SUPABASE_ANON_KEY` | Public (Client) | Your Supabase publishable/anon key (protected by RLS) |
   | `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Used only by `api/*.ts` analytics routes and `scripts/seed.mjs` — **never** prefix with `VITE_` or expose client-side |

3. Apply the SQL migrations in `supabase/migrations/` to your Supabase project, then seed initial content if starting from a fresh database:
   ```bash
   npm run db:seed
   ```

> **Note:** During `npm run dev`, Vite automatically serves the serverless routes in `api/*.ts`, so analytics work locally without needing the Vercel CLI.

---

## 📜 Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server with HMR and local `/api` routes |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the codebase |
| `npx tsc -b` | Run TypeScript type-checking (app + `api/` functions) |
| `npm run db:seed` | Seed a fresh Supabase project with initial content and assets |

---

## 🌐 Deployment

This project is deployed on **Vercel** at [efraimjames-web.vercel.app](https://efraimjames-web.vercel.app):

- `vercel.json` handles single-page app routing so direct links like `/project/smile` work on refresh while leaving `/api/*` routes intact.
- Add the environment variables listed above in **Vercel → Project Settings → Environment Variables** (mark `SUPABASE_SERVICE_ROLE_KEY` as sensitive/secret).
- Redeploy after changing any `VITE_*` variable, since Vite embeds client variables at build time.

---

## 📬 Connect with Efraim

- **Portfolio:** [efraimjames-web.vercel.app](https://efraimjames-web.vercel.app)
- **GitHub:** [github.com/Hotpotato02133](https://github.com/Hotpotato02133)
- **LinkedIn:** [linkedin.com/in/efraim-james-talucod-065959244](https://www.linkedin.com/in/efraim-james-talucod-065959244/)
- **Behance:** [behance.net/efraimjames](https://www.behance.net/efraimjames)
- **Email:** [efraimjamestalucod88@gmail.com](mailto:efraimjamestalucod88@gmail.com)
