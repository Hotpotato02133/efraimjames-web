export interface CaseStudyFeatureItem {
  title: string;
  summary: string;
}

export interface ProjectCaseStudyContent {
  overview: string[];
  problem: string[];
  solution: string[];
  featuresHeading: string;
  features: CaseStudyFeatureItem[];
  architecture: string[];
}

export const PROJECT_CASE_STUDIES: Record<string, ProjectCaseStudyContent> = {
  smile: {
    overview: [
      'Smile is a multi tenant dental practice management and real time appointment scheduling platform built for modern clinics. Unlike generic booking calendars that treat time as a simple personal schedule, Smile models the real clinical and operational workflows of a dental practice across five dedicated portals for patients, receptionists, dentists, clinic administrators, and platform super admins.',
    ],
    problem: [
      'Generic appointment apps only check whether a single person is free. In a real dental clinic, a procedure can only happen when both an eligible dentist and an equipped operatory chair are available at the same time, followed by a mandatory sterilization interval before the next patient is seated. Ignoring chair matching or disinfection buffers creates constant scheduling collisions and waiting room delays.',
      'Clinics also struggle with double booking race conditions when two patients select the same time slot while filling out intake forms, alongside fragmented paper charts and unencrypted folders for sensitive dental X rays. In addition, many local practices prefer paying software subscriptions through GCash, Maya, or bank transfer rather than international credit cards.',
    ],
    solution: [
      'Smile introduces a dual resource scheduling engine that evaluates clinic hours, dentist shifts, time off blocks, operatory chair capabilities, and procedure plus sterilization turnaround times together as one contiguous interval.',
      'To eliminate double bookings completely, the platform combines two layers of concurrency protection. Selecting a time slot acquires an atomic five minute soft lock through a Redis Lua script and immediately hides the slot from competing browsers over Socket.IO. When the patient confirms, the booking commits inside a PostgreSQL transaction protected by row locks and GiST exclusion constraints, mathematically preventing overlapping dentist or chair schedules.',
    ],
    featuresHeading: 'Key features across five portals',
    features: [
      {
        title: 'Patient Portal',
        summary:
          'Patients browse verified clinics, complete a four step branded booking flow with live slot holds, register family dependents such as children or senior parents, submit allergy and medical intake forms, and export confirmed bookings to their calendar.',
      },
      {
        title: 'Front Desk Command Center',
        summary:
          'Receptionists manage a color coded master calendar, move arriving patients through a live check in board from scheduled to in chair to completed, register walk in visits without requiring accounts, and notify waitlisted patients when cancellations occur.',
      },
      {
        title: 'Dentist Clinical Workspace',
        summary:
          'Clinicians work chairside with prominent medical allergy alert banners, an interactive 32 tooth SVG odontogram covering all five anatomical surfaces, a private X ray and intraoral photo vault, and one click six month hygiene recall scheduling.',
      },
      {
        title: 'Clinic Admin Console',
        summary:
          'Clinic owners configure branding, operating hours, dentist weekly shifts and time off, operatory chair capabilities, dental service catalogs with sterilization turnaround times, staff invitations, plan limits, and clinic analytics.',
      },
      {
        title: 'Super Admin Workspace',
        summary:
          'Platform administrators onboard new clinic tenants, manage subscription tiers, record local Philippine payments through GCash, Maya, bank transfer, or cash with generated invoices, inspect clinics in read only support mode, and review immutable audit logs.',
      },
    ],
    architecture: [
      'Smile began as a rapid prototype on Next.js and Convex, then was rearchitected into a TypeScript Turborepo monorepo with Next.js 16 on the frontend, NestJS 11 on the backend, and a shared validation and scheduling math package. Moving to PostgreSQL 16 with Prisma 6 and Redis 7 unlocked database enforced exclusion constraints, reliable SQL analytics aggregations, Swagger API documentation, and Docker portability while preserving the frontend experience through TanStack Query and Socket.IO event invalidation.',
      'Every protected endpoint verifies the Clerk session token and derives tenant access directly from PostgreSQL so no client can cross clinic boundaries. Public booking routes expose zero patient health information, while clinical X rays are compressed in the browser to WebP, verified on Cloudflare R2 for size compliance, and served exclusively through short lived presigned URLs. Automated Jest and Supertest suites verify authentication, tenant isolation, storage quotas, and five way simultaneous booking races that consistently yield one confirmed appointment and four conflict responses.',
    ],
  },

  'digital-archiving-management-system': {
    overview: [
      'The Digital Archiving Management System (DATS) is a full stack institutional records management and digitization platform built for the Office of the University Registrar at Zamboanga Peninsula Polytechnic State University (ZPPSU). It transforms fragile physical academic archives, including Transcripts of Records, Certificates of Enrollment, Certificates of Graduation, Good Moral Certificates, and dense handwritten Reports of Rating, into a tamper resistant, duplicate free, and instantly searchable digital repository.',
    ],
    problem: [
      'University registrar offices safeguard decades of academic credentials that directly affect graduation clearance, employment verification, and institutional audits. Storing these files in physical cabinets made retrieving a single graduate record slow and vulnerable to misfiling or damage. Digitizing historical Reports of Rating was even harder because each sheet packs up to 50 students into dense two column ruled tables with handwritten names and grades, where standard OCR mistakes table lines for text, misreads passing grades like 1.5 as failing marks, and fractures student histories across pages.',
      'At the same time, campus hosting environments typically run standard shared PHP servers without Docker orchestration or GPU workers. Re scanning documents easily created duplicates, inconsistent academic year labels caused filing drift, and navigating between pages in a traditional web app silently aborted long uploads or OCR jobs. Administrators also lacked live visibility into archive coverage per college and a safe way to back up and restore database records.',
    ],
    solution: [
      'DATS delivers a unified intake and archiving workflow tailored to real registrar operations. Staff can capture paper records through a live device camera or upload PDF and image files, while automatic text extraction immediately suggests the document category, detects the academic year, checks for content duplicates, allows inline student registration, and atomically files the record into structured year directories.',
      'For multi page handwritten gradesheets, DATS runs a resilient three tier hybrid AI and OCR pipeline that combines Google Gemini multimodal transcription, custom browser computer vision with an on device neural digit reader and Tesseract.js, and native server OCR fallback. A custom Service Worker and IndexedDB background job runner keeps uploads and OCR running seamlessly across page navigation, while every extracted grade row is reconciled against the student directory and linked back to its exact scanned PDF page.',
    ],
    featuresHeading: 'Key features across the platform',
    features: [
      {
        title: 'Document Scanning, Camera Capture, and Full Text Search',
        summary:
          'Staff capture records via live rear camera snapshots or drag and drop uploads up to 25 MB, with live OCR category and academic year suggestions, inline student registration across colleges, courses, and majors, and sub second MariaDB full text search across thousands of archived files.',
      },
      {
        title: 'Multi Page Handwritten Gradesheet Digitization',
        summary:
          'Automatically parses dense two column ZPPSU Reports of Rating up to 60 pages per batch, flags uncertain names or grades for human review with one click matching suggestions, preserves exact source PDF page traceability, and consolidates verified grades into chronological student transcripts with weighted term averages.',
      },
      {
        title: 'Smart Duplicate Prevention and Recoverable Recycle Bin',
        summary:
          'Prevents duplicate uploads per student by comparing SHA 256 hashes of normalized OCR text and raw file bytes, organizes files into browsable enrollment year folders with bulk ZIP export, and uses transactional soft deletes so deleted records remain recoverable until an administrator permanently purges them.',
      },
      {
        title: 'Student Directory and Two Phase Bulk CSV Import',
        summary:
          'Provides structured management for colleges, courses, majors, categories, and enrollment years alongside a previewable Excel and CSV importer supporting up to 5,000 student rows with automatic encoding detection, flexible column aliases, duplicate detection, and per row SQL savepoint isolation.',
      },
      {
        title: 'Operational Analytics, RBAC, and Verified Database Recovery',
        summary:
          'Surfaces live archive counts, per college student coverage rates, eight week archiving velocity charts, OCR readiness metrics, and formatted PDF annual reports, backed by strict Admin and Staff role separation and consistent database backup and allowlisted restore directly in the app.',
      },
    ],
    architecture: [
      'Engineered with zero heavy frameworks or build dependencies so it deploys directly onto standard university LAMP and cPanel servers, DATS combines modular PHP 8.2 libraries, MariaDB with 13 normalized InnoDB tables and full text indexes, and vanilla JavaScript browser APIs. Its custom computer vision pipeline applies adaptive Otsu thresholding and morphological grid line erasure that tripled readable handwritten names on ruled gradesheets from about 12 to 36 per page, paired with a 28 KB quantized convolutional neural network in pure JavaScript that reads handwritten university grades directly on HTML5 Canvas buffers.',
      'To protect accuracy and institutional data, a four stage Levenshtein name reconciliation engine repairs OCR noise, clusters spelling variants across pages, and matches students using strict uniqueness margins without silently overwriting data. A Service Worker and IndexedDB job runner tracks heartbeats and recovers interrupted OCR relays across tabs, while server security enforces true prepared statements, strict path traversal containment, real MIME sniffing, non executable archive storage rules, atomic filesystem rollback on failed transactions, and 15 automated PHP and Node.js test suites.',
    ],
  },
};
