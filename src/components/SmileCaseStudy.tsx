import { motion } from 'framer-motion';
import { ExternalLink, Calendar, User, Briefcase } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import type { Project } from '../lib/types';

interface SmileCaseStudyProps {
  project: Project;
}

const PORTAL_HIGHLIGHTS = [
  {
    role: 'Patient Portal',
    summary:
      'Patients browse verified clinics, complete a four step branded booking flow with live slot holds, register family dependents such as children or senior parents, submit allergy and medical intake forms, and export confirmed bookings to their calendar.',
  },
  {
    role: 'Front Desk Command Center',
    summary:
      'Receptionists manage a color coded master calendar, move arriving patients through a live check in board from scheduled to in chair to completed, register walk in visits without requiring accounts, and notify waitlisted patients when cancellations occur.',
  },
  {
    role: 'Dentist Clinical Workspace',
    summary:
      'Clinicians work chairside with prominent medical allergy alert banners, an interactive 32 tooth SVG odontogram covering all five anatomical surfaces, a private X ray and intraoral photo vault, and one click six month hygiene recall scheduling.',
  },
  {
    role: 'Clinic Admin Console',
    summary:
      'Clinic owners configure branding, operating hours, dentist weekly shifts and time off, operatory chair capabilities, dental service catalogs with sterilization turnaround times, staff invitations, plan limits, and clinic analytics.',
  },
  {
    role: 'Super Admin Workspace',
    summary:
      'Platform administrators onboard new clinic tenants, manage subscription tiers, record local Philippine payments through GCash, Maya, bank transfer, or cash with generated invoices, inspect clinics in read only support mode, and review immutable audit logs.',
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.45 },
};

const SmileCaseStudy = ({ project }: SmileCaseStudyProps) => {
  return (
    <div>
      {/* Hero Image */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto px-4 md:px-6 mb-12"
      >
        <div className="relative aspect-video max-w-5xl mx-auto overflow-hidden rounded-3xl shadow-2xl">
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
        </div>
      </motion.div>

      {/* Editorial Case Study Body */}
      <div className="container mx-auto px-4 md:px-6">
        <div className="max-w-4xl mx-auto">
          {/* Category Badge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
          >
            <span className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium mb-4">
              {project.category}
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 mb-6"
          >
            {project.title}
          </motion.h1>

          {/* Meta Info */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="flex flex-wrap items-center justify-between gap-6 mb-12 pb-8 border-b border-slate-200"
          >
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span className="text-sm">{project.year}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <User className="w-4 h-4 text-emerald-600" />
                <span className="text-sm">{project.client}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Briefcase className="w-4 h-4 text-emerald-600" />
                <span className="text-sm">{project.role}</span>
              </div>
            </div>

            {project.link !== '#' && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('project_click', { projectId: project.id })}
                className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-full text-sm font-semibold hover:bg-emerald-600 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                Preview Live Project
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </motion.div>

          {/* Section 1: Overview */}
          <motion.section {...fadeUp} className="mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              Overview
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              Smile is a multi tenant dental practice management and real time appointment scheduling platform built for modern clinics. Unlike generic booking calendars that treat time as a simple personal schedule, Smile models the real clinical and operational workflows of a dental practice across five dedicated portals for patients, receptionists, dentists, clinic administrators, and platform super admins.
            </p>
          </motion.section>

          {/* Section 2: What is the problem? */}
          <motion.section {...fadeUp} className="mb-12 pt-10 border-t border-slate-200/80">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              What is the problem?
            </h2>
            <div className="space-y-4 text-lg text-slate-600 leading-relaxed">
              <p>
                Generic appointment apps only check whether a single person is free. In a real dental clinic, a procedure can only happen when both an eligible dentist and an equipped operatory chair are available at the same time, followed by a mandatory sterilization interval before the next patient is seated. Ignoring chair matching or disinfection buffers creates constant scheduling collisions and waiting room delays.
              </p>
              <p>
                Clinics also struggle with double booking race conditions when two patients select the same time slot while filling out intake forms, alongside fragmented paper charts and unencrypted folders for sensitive dental X rays. In addition, many local practices prefer paying software subscriptions through GCash, Maya, or bank transfer rather than international credit cards.
              </p>
            </div>
          </motion.section>

          {/* Section 3: The solution */}
          <motion.section {...fadeUp} className="mb-12 pt-10 border-t border-slate-200/80">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              The solution
            </h2>
            <div className="space-y-4 text-lg text-slate-600 leading-relaxed">
              <p>
                Smile introduces a dual resource scheduling engine that evaluates clinic hours, dentist shifts, time off blocks, operatory chair capabilities, and procedure plus sterilization turnaround times together as one contiguous interval.
              </p>
              <p>
                To eliminate double bookings completely, the platform combines two layers of concurrency protection. Selecting a time slot acquires an atomic five minute soft lock through a Redis Lua script and immediately hides the slot from competing browsers over Socket.IO. When the patient confirms, the booking commits inside a PostgreSQL transaction protected by row locks and GiST exclusion constraints, mathematically preventing overlapping dentist or chair schedules.
              </p>
            </div>
          </motion.section>

          {/* Section 4: Key features across five portals */}
          <motion.section {...fadeUp} className="mb-12 pt-10 border-t border-slate-200/80">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6">
              Key features across five portals
            </h2>
            <div className="space-y-6">
              {PORTAL_HIGHLIGHTS.map((item) => (
                <div key={item.role}>
                  <h3 className="text-lg font-bold text-slate-900 mb-1.5">
                    {item.role}
                  </h3>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Section 5: Architecture and security */}
          <motion.section {...fadeUp} className="mb-12 pt-10 border-t border-slate-200/80">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              Architecture and engineering highlights
            </h2>
            <div className="space-y-4 text-lg text-slate-600 leading-relaxed">
              <p>
                Smile began as a rapid prototype on Next.js and Convex, then was rearchitected into a TypeScript Turborepo monorepo with Next.js 16 on the frontend, NestJS 11 on the backend, and a shared validation and scheduling math package. Moving to PostgreSQL 16 with Prisma 6 and Redis 7 unlocked database enforced exclusion constraints, reliable SQL analytics aggregations, Swagger API documentation, and Docker portability while preserving the frontend experience through TanStack Query and Socket.IO event invalidation.
              </p>
              <p>
                Every protected endpoint verifies the Clerk session token and derives tenant access directly from PostgreSQL so no client can cross clinic boundaries. Public booking routes expose zero patient health information, while clinical X rays are compressed in the browser to WebP, verified on Cloudflare R2 for size compliance, and served exclusively through short lived presigned URLs. Automated Jest and Supertest suites verify authentication, tenant isolation, storage quotas, and five way simultaneous booking races that consistently yield one confirmed appointment and four conflict responses.
              </p>
            </div>
          </motion.section>

          {/* Section 6: Technologies & Skills */}
          <motion.section {...fadeUp} className="mb-12 pt-10 border-t border-slate-200/80">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              Technologies & Skills
            </h2>
            <div className="flex flex-wrap gap-3">
              {project.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-full text-sm font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.section>

          {/* Bottom CTA */}
          {project.link !== '#' && (
            <motion.div {...fadeUp} className="mb-16">
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('project_click', { projectId: project.id })}
                className="inline-flex items-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-full font-semibold hover:bg-emerald-600 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1"
              >
                Preview Live Project
                <ExternalLink className="w-4 h-4" />
              </a>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmileCaseStudy;
