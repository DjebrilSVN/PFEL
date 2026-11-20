# University E-Learning Management System (PFEL LMS)

> A production-grade, university-level Learning Management System with three role-specific experiences operating on a unified academic engine, relational PostgreSQL database, and granular permission architecture.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18%2F19-61dafb.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v3%2Fv4-38b2ac.svg)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green.svg)](https://supabase.com/)
[![Vitest](https://img.shields.io/badge/Testing-Vitest%20%7C%20Playwright-yellow.svg)](https://vitest.dev/)

---

## 1. Project Overview

The **University E-Learning Management System (PFEL LMS)** is designed for higher education institutions (Universities, Faculties, and Departments) following standard academic progression models (such as LMD: Licence, Master, Doctorat / ECTS credit frameworks).

Unlike generic course platforms or static file repositories, this system establishes a strict separation between **learning activity** (watching lectures, reviewing slides, completing exercises) and **official academic validation** (credit accumulation, continuous assessment, examination sittings, module compensation rules, and university-certified degree transcripts).

### Three Dedicated Workspaces

1. **Student Portal**:
   - Academic identity, semester enrollment status, module credit tracking.
   - Interactive lecture viewer (video with timestamp tracking, PDF/slides with page memory).
   - Self-assessment exercises, timed formal examinations with server-side countdowns, assignment submissions.
   - Grade book, semester transcript review, downloadable official certificates with cryptographic verification codes.

2. **Teacher Workspace**:
   - Course curriculum management (chapters, lessons, multi-format attachments).
   - Assessment authoring: Question Banks, multi-type quizzes, timed examinations, assignment rubrics.
   - Manual and automated grading suites, grade revision workflows, and student progress oversight.
   - Module announcements, student feedback, and class-level analytics.

3. **Administration Portal**:
   - Institutional hierarchy configuration: Faculties, Departments, Specialties, Academic Years, Semesters, Modules.
   - Secure student enrollment via cryptographically generated, program-specific Access Keys.
   - Teacher faculty assignments and module course allocations.
   - Official grade board approval, transcript generation, certificate sign-off workflows, and security audit logs.

---

## 2. Technology Stack

| Layer | Technologies | Purpose |
| :--- | :--- | :--- |
| **Frontend Core** | React 18/19, TypeScript (Strict Mode), Vite | High-performance, type-safe SPA architecture |
| **Styling & UI** | Tailwind CSS, shadcn/ui, Lucide React, Radix UI | Accessible, clean, university-grade design system |
| **Client State & Cache**| TanStack Query (React Query) v5 | Server state caching, optimistic updates, background sync |
| **Form Handling** | React Hook Form, Zod | Type-safe form validation and runtime schema parsing |
| **Document & Media** | PDF.js / React-PDF, Video.js / Plyr, Recharts | Courseware reading, video streaming, academic analytics |
| **Backend & DB** | Supabase (PostgreSQL 15+), pgvector (extensible) | Relational database, transactions, triggers, indexes |
| **Security & Auth** | Supabase Auth, Row Level Security (RLS) | Database-enforced authorization and identity management |
| **Storage** | Supabase Storage (Private & Public Buckets) | Secure assets, signed URLs for exams and transcripts |
| **Edge Compute** | Supabase Edge Functions (Deno / TypeScript) | Privileged tasks: PDF rendering, grade computations |
| **Testing** | Vitest, React Testing Library, Playwright | Unit, component, integration, and end-to-end testing |

---

## 3. Project Documentation Index

The complete engineering specification is documented across specialized architectural files:

- [ARCHITECTURE.md](file:///c:/Users/djebr/Documents/GitHub/PFEL/ARCHITECTURE.md) — Comprehensive system architecture, academic hierarchy, component structure, user journeys, and sequence diagrams.
- [DATABASE.md](file:///c:/Users/djebr/Documents/GitHub/PFEL/DATABASE.md) — PostgreSQL relational schema, entity descriptions, constraint definitions, indexing strategy, and RLS policies.
- [SECURITY.md](file:///c:/Users/djebr/Documents/GitHub/PFEL/SECURITY.md) — Threat modeling, authorization rules, exam anti-tamper mechanisms, access key cryptography, and audit logs.
- [API.md](file:///c:/Users/djebr/Documents/GitHub/PFEL/API.md) — Database RPC functions, Edge Functions, real-time channels, storage endpoints, and contract schemas.
- [DEVELOPMENT.md](file:///c:/Users/djebr/Documents/GitHub/PFEL/DEVELOPMENT.md) — Local development setup, environment variables, Supabase CLI commands, coding standards.
- [TESTING.md](file:///c:/Users/djebr/Documents/GitHub/PFEL/TESTING.md) — Multi-tier testing strategy, unit, integration, RLS security, and E2E scenarios.
- [ROADMAP.md](file:///c:/Users/djebr/Documents/GitHub/PFEL/ROADMAP.md) — 12-Phase implementation master plan, task checklists, and completion criteria.
- [CHANGELOG.md](file:///c:/Users/djebr/Documents/GitHub/PFEL/CHANGELOG.md) — Version history and release notes.

---

## 4. Academic Model & Core Distinction

```
University
 └── Faculty
      └── Department
           └── Academic Program / Specialty (e.g., M2 Artificial Intelligence)
                └── Academic Year & Level (e.g., 2026–2027, M2)
                     └── Semester (e.g., Semester 1)
                          └── Module (Academic Unit: Credits, Coefficient, Validation Rules)
                               └── Course (Learning Material Syllabus)
                                    └── Chapter / Section
                                         └── Lesson (Video, PDF, Slides, Rich-Text)
                                              └── Learning Resources & Exercises
```

> **Critical Rule**: A **Module** is an official academic entity carrying university credits (ECTS) and coefficients. A **Course** is the educational content mapped to that module. A student may complete 100% of course lessons, but module validation requires achieving passing grades in continuous assessments, exams, or compensation rules approved by the academic board.

---

## 5. Development Phases

- **Phase 0**: Project Definition & System Architecture *(Current Phase)*
- **Phase 1**: UI/UX & Design System (Tailwind, shadcn/ui, layout hierarchy)
- **Phase 2**: Supabase Database Architecture & RLS Migration
- **Phase 3**: Authentication, Profiles & Access Code Onboarding
- **Phase 4**: University Academic Management (Faculties, Modules, Enrollments)
- **Phase 5**: Course & Educational Content Management (Videos, PDFs, Lessons)
- **Phase 6**: Student Learning Environment (Interactive Viewer, Tracking)
- **Phase 7**: Assessment Engine (Question Banks, Quizzes, Formal Exams)
- **Phase 8**: Teacher Workspace (Course Builder, Grading Suite, Analytics)
- **Phase 9**: Administration Workspace (Operations, Access Keys, Audit Logs)
- **Phase 10**: Academic Progression, Transcripts & Official Certificates
- **Phase 11**: Communication, Announcements & Notification Hub
- **Phase 12**: Production Readiness, Security Audit & Deployment

---

## 6. License & Academic Attribution

This project is developed under the Master 2 (M2 IAA) PFEL Module curriculum for higher education institutions.
