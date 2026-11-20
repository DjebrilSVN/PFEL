# Changelog

All notable changes to the **University E-Learning Management System (PFEL LMS)** project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.3.0] - 2026-11-20

### Added (Phase 2: Supabase Database & Backend Architecture)
- Created reproducible SQL schema migration `supabase/migrations/20261120000001_init_academic_lms_schema.sql`:
  - 30+ relational PostgreSQL tables covering Identity, Roles, University Hierarchy, Modules, Courses, Lessons, Question Banks, Assessments, Attempts, Module Grades, Semester Results, Certificates, Access Keys, and Audit Logs.
  - Foreign key cascades, check constraints (e.g. `grade >= 0 AND grade <= 20`, `coefficient > 0`), and composite performance indexes.
- Created Row Level Security (RLS) migration `supabase/migrations/20261120000002_rls_security_policies.sql`:
  - Zero-trust database authorization policies for Students, Teachers, and Administrators.
  - Helper `SECURITY DEFINER` functions for role checks (`auth_user_has_role`, `auth_is_teacher_assigned_to_module`, `auth_is_student_enrolled_in_module`).
  - Answer key masking for students during live exam windows.
- Created transactional academic RPC procedures `supabase/migrations/20261120000003_academic_rpc_functions.sql`:
  - `redeem_access_code`: Atomic, transaction-safe registration key validation with role and program enrollment.
  - `start_assessment_attempt`: Server-controlled timer calculation (`now() + interval`), attempt limit verification, and answer-stripped question delivery.
  - `save_assessment_answer`: Server-clock enforced autosaving with race condition locking.
  - `submit_assessment_attempt`: Auto-grading engine for objective questions.
  - `verify_certificate_public`: Public endpoint returning non-PII verification data.
- Created storage buckets and policies `supabase/migrations/20261120000004_storage_buckets.sql` for avatars, course thumbnails, lesson documents, videos, student submissions, and official certificates.
- Authored realistic university seed dataset `supabase/seed.sql` for USTHB, Faculty of Computer Science, Master 2 IAA, 2026-2027 academic year, and active registration keys.
- Implemented TypeScript database models `src/types/database.types.ts` and Supabase client singleton `src/lib/supabase.ts`.
- Implemented official LMD/ECTS academic progression calculator `src/lib/academic-calculator.ts` with comprehensive unit tests (`src/test/academic-calculator.test.ts`).

---

## [0.2.1] - 2026-11-20

### Fixed & Enhanced (UI/UX Real Role Experiences & Navigation)
- Replaced the single developer showcase page with dedicated, fully-featured screens across all three role environments:
  - **Student Portal**:
    - `StudentDashboard` (`/student`): Cohort welcome hero (`M2 IAA`), real-time academic stats cards (Moyenne 13.82/20, 16.0 ECTS, 3 Modules), "Continue Learning" card with video resume timestamp (14:32 / 24:10), upcoming formal assessments, and recent professor announcements.
    - `StudentCourses` (`/student/courses`): Detailed module cards with teacher assignments, ECTS credits, coefficients, and lesson progress bars.
    - `StudentLearningView` (`/student/learn/:courseId`): Complete interactive learning workspace with a dual-mode video player (HTML5 controls, custom scrubber, speed selector) and PDF/slides document reader, interactive course syllabus sidebar, and personal notes scratchpad.
    - `StudentAssessments` (`/student/assessments`): Quizzes, exams, and TP submission dropzones with score cards and deadlines.
    - `StudentGrades` (`/student/grades`): Official 20-point academic transcript table with continuous assessment (CC), exam, semester average, and jury deliberation badges.
    - `StudentCertificates` (`/student/certificates`): Verifiable official university achievement certificate with QR code, issue date, and verification identifier (`UNIV-CERT-2026-M2IAA-0042`).
  - **Teacher Workspace**:
    - `TeacherDashboard` (`/teacher`): Active student counters, pending grading queue, and quick curriculum authoring shortcuts.
    - `TeacherCourses` (`/teacher/courses`): Chapter organizer, lesson creation, and publication status toggles.
    - `TeacherQuestions` (`/teacher/questions`): Searchable question bank by module, difficulty, and type (MCQ, open answer, code).
    - `TeacherGrading` (`/teacher/grading`): Interactive grading suite with student ZIP download, rubric scoring (0-20), and teacher feedback input.
  - **Administration Portal**:
    - `AdminDashboard` (`/admin`): Institutional KPI cards (420 students, 38 teachers, 24 modules), RLS security status banner, and governance actions.
    - `AdminAcademicStructure` (`/admin/academic`): Hierarchy table showing modules, credits, coefficients, and assigned coordinators.
    - `AdminAccessKeys` (`/admin/access-keys`): High-entropy access key generator with instant clipboard copy, redemption counters, and revocation actions.
    - `AdminGradesBoard` (`/admin/grades-board`): Official deliberation jury board with student results and grade lock/publication toggle.
    - `AdminAuditLogs` (`/admin/audit-logs`): Immutable system audit trail table with timestamps, actors, actions, and IP tracking.
- Added sticky top `RoleSwitcherBar` allowing immediate 1-click toggling between the Student Portal, Teacher Workspace, and Administration Portal.
- Connected all router endpoints in `src/app/routes.tsx` so every navigation link leads to its real, functional page.
- Initialized production React 18 + TypeScript strict SPA architecture with Vite.
- Configured Tailwind CSS design tokens with custom typography scale (`Inter`, `JetBrains Mono`), academic navy/gold color palette, and dark mode support.
- Implemented reusable core UI component library (`Button`, `Badge`, `Card`, `Input`, `Table`, `Tabs`, `Dialog`, `Alert`, `Progress`, `Skeleton`, `DropdownMenu`, `Tooltip`).
- Implemented feedback components (`EmptyState`, `ConfirmationDialog`, `FileUploadZone`).
- Created three distinct role-specific layout wrappers (`StudentLayout`, `TeacherLayout`, `AdminLayout`).
- Created `DesignSystemShowcase` page with interactive role switcher, grade roster preview, theme toggling, and dialog testers.

---

## [0.1.0] - 2026-11-20

### Added (Phase 0: Product Definition & System Architecture)
- Comprehensive System Architecture Specification (`ARCHITECTURE.md`).
- PostgreSQL Relational Database Schema (`DATABASE.md`).
- Security & Authorization Architecture (`SECURITY.md`).
- API and Edge Functions Contract (`API.md`).
- Developer Setup & Migrations Workflow (`DEVELOPMENT.md`).
- Testing Strategy & Quality Assurance Plan (`TESTING.md`).
- Master 12-Phase Roadmap (`ROADMAP.md`).
