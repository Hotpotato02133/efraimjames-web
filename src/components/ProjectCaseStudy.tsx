import { motion } from 'framer-motion';
import { ExternalLink, Calendar, User, Briefcase } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import type { Project } from '../lib/types';
import type { ProjectCaseStudyContent } from '../data/caseStudies';

interface ProjectCaseStudyProps {
  project: Project;
  caseStudy: ProjectCaseStudyContent;
}

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.45 },
};

const ProjectCaseStudy = ({ project, caseStudy }: ProjectCaseStudyProps) => {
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
            <div className="space-y-4 text-lg text-slate-600 leading-relaxed">
              {caseStudy.overview.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </motion.section>

          {/* Section 2: What is the problem? */}
          <motion.section {...fadeUp} className="mb-12 pt-10 border-t border-slate-200/80">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              What is the problem?
            </h2>
            <div className="space-y-4 text-lg text-slate-600 leading-relaxed">
              {caseStudy.problem.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </motion.section>

          {/* Section 3: The solution */}
          <motion.section {...fadeUp} className="mb-12 pt-10 border-t border-slate-200/80">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              The solution
            </h2>
            <div className="space-y-4 text-lg text-slate-600 leading-relaxed">
              {caseStudy.solution.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </motion.section>

          {/* Section 4: Key features */}
          <motion.section {...fadeUp} className="mb-12 pt-10 border-t border-slate-200/80">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6">
              {caseStudy.featuresHeading}
            </h2>
            <div className="space-y-6">
              {caseStudy.features.map((item) => (
                <div key={item.title}>
                  <h3 className="text-lg font-bold text-slate-900 mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Section 5: Architecture and engineering highlights */}
          <motion.section {...fadeUp} className="mb-12 pt-10 border-t border-slate-200/80">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              Architecture and engineering highlights
            </h2>
            <div className="space-y-4 text-lg text-slate-600 leading-relaxed">
              {caseStudy.architecture.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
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

export default ProjectCaseStudy;
