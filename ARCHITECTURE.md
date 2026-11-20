# System Architecture & Technical Specification

> **Document Version**: 1.0.0  
> **Status**: Ready for Architectural Review (Phase 0)  
> **Author**: Senior Software Architect / Lead Full-Stack Engineer  
> **Project**: University E-Learning Management System (PFEL LMS)

---

## 1. Product Identity & Architectural Principles

The **PFEL LMS** is an enterprise-grade university learning management system designed to emulate real-world higher education structures (such as European LMD / ECTS credit frameworks and North American semester-credit systems). It operates as a **single unified platform** serving three distinct role experiences across one shared relational data foundation.

### Core Architectural Axioms

1. **Separation of Learning Engagement from Academic Validation**:
   - Tracking lesson viewing (e.g. 90% video completed, PDF read) belongs to the *learning progress layer*.
   - Earning official module credits, coefficients, and examination marks belongs to the *academic evaluation layer*.
   - A student can finish all lesson materials without satisfying formal academic validation criteria.

2. **Backend as the Sole Authority (Zero Frontend Trust)**:
   - Frontend role gates, route guards, and UI disabling are strictly convenience mechanisms.
   - All authorization checks, time-restricted assessments, grade calculations, access code redemptions, and certificate signatures are executed and enforced directly inside PostgreSQL (via Row Level Security and transactional RPC functions) and Supabase Edge Functions.

3. **Academic Hierarchy Integrity**:
   - A **Module** is an official curricular subject with credits, coefficients, prerequisites, and board evaluation rules.
   - A **Course** is the instructional syllabus and multimedia content attached to a module. A module may have multiple courses across semesters or groups, taught by authorized instructors.

4. **Institutional Scope & Granular Permissions**:
   - Access is restricted not simply by role names ("teacher", "admin"), but by **institutional scope** (e.g., Department Head of Computer Science can only manage CS modules; a teacher can only access grades for their assigned courses and cohorts).

5. **Tamper-Evident Academic Records**:
   - Official semester grades, transcripts, and certificates are historical and immutable once finalized. All modifications generate cryptographic verification hashes and enter an immutable `audit_logs` table.

---

## 2. Institutional Model: Single vs. Multi-University Decision

The architecture addresses the user's fundamental architectural decision:

### Direction A: Single University Platform (Primary Target)
- The platform hosts a single university institution (e.g., University of Science and Technology), encompassing its faculties, departments, specialties, academic years, teachers, and enrolled students.
- Streamlines operational overhead, simplifies domain routing, and avoids cross-tenant leaks.

### Direction B: Multi-University Platform (Multi-Tenant SaaS)
- Multiple universities operate independently with isolated data partitions, custom domains, and distinct institutional settings.

### Chosen Architectural Compromise: *Single-University Core with Native Multi-Tenancy Extensibility*
- Every academic table includes a `university_id UUID NOT NULL REFERENCES universities(id)`.
- For single-university deployment, a default institution record is seeded, and database policies/context automatically bind to this instance without runtime overhead.
- If the university decides to license the platform to partner institutions or spin off independent regional campuses, the database schema and RLS policies require zero migration or restructuring.

---

## 3. The Academic Hierarchy

```mermaid
graph TD
    UNIV["University (Institution)"] --> FAC["Faculty (e.g. Faculty of Exact Sciences)"]
    FAC --> DEPT["Department (e.g. Computer Science)"]
    DEPT --> PROG["Academic Program / Specialty (e.g. M2 Artificial Intelligence)"]
    PROG --> LEVEL["Academic Level & Year (e.g. Master 2 - 2026/2027)"]
    LEVEL --> SEM["Semester (e.g. Semester 3 / S3)"]
    SEM --> MOD["Module (e.g. PFEL - Plateformes E-Learning)"]
    MOD --> CRS["Course (Syllabus & Learning Content)"]
    CRS --> SEC["Chapter / Section (e.g. Module Architecture)"]
    SEC --> LES["Lesson (Video, Slides, PDF, Rich-Text)"]
    LES --> RES["Learning Resources & Exercises"]

    MOD --> ASS["Assessments (Quizzes, Exams, Assignments)"]
    ASS --> GRD["Academic Grades (Continuous Assessment & Finals)"]
    GRD --> VAL["Official Module Validation & Transcripts"]
```

### Hierarchy Breakdown & Entities

| Level | Definition | Attributes & Behavior |
| :--- | :--- | :--- |
| **University** | Top-level institution. | Name, code, logo, academic calendar, certificate seal. |
| **Faculty** | Broad division (e.g., Sciences, Engineering, Arts). | Name, code, dean profile. |
| **Department** | Academic branch within a faculty. | Name, code, department head profile. |
| **Specialty / Program** | The degree curriculum (e.g., Master IAA). | Degree type (Licence, Master, Ph.D.), duration, required credits (e.g., 60 ECTS/year). |
| **Academic Level / Year** | The operational cohort (e.g., M2 - 2026/2027). | Academic year dates, intake status, active status. |
| **Semester** | Academic timeframe (S1 through S6 for Licence, S1 through S4 for Master). | Start date, end date, examination period, grade publication status. |
| **Module** | The formal academic subject. | Code (e.g., `PFEL501`), credits (e.g., 4 ECTS), coefficient (e.g., 2), passing threshold (e.g., 10/20), compensation rules. |
| **Course** | Pedagogical syllabus attached to a module. | Title, description, teacher ownership, publication status (draft/published). |
| **Chapter / Section** | Thematic unit within a course. | Order index, title, description. |
| **Lesson** | The atomic learning unit. | Type (`video`, `pdf`, `slide`, `rich_text`, `interactive`), media metadata, completion requirements. |
| **Resources** | Accompanying materials. | Downloadable datasets, PDF summaries, source code. |

---

## 4. Role Environments & User Personas

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           UNIFIED DATABASE & BACKEND                            │
│                 (Supabase Auth, PostgreSQL, Storage, Functions)                 │
└────────────────────────────────────────┬────────────────────────────────────────┘
                                         │
                 ┌───────────────────────┼───────────────────────┐
                 │                       │                       │
                 ▼                       ▼                       ▼
    ┌─────────────────────────┐ ┌─────────────────┐ ┌───────────────────────────┐
    │     STUDENT PORTAL      │ │ TEACHER PORTAL  │ │   ADMINISTRATION PORTAL   │
    │  - My Learning & Viewer │ │ - Course Author │ │ - Institution & Faculties │
    │  - Timed Examinations   │ │ - Question Bank │ │ - Access Key Generation   │
    │  - Grades & Transcripts │ │ - Grading Suite │ │ - Grade Board Approval    │
    │  - Official Certificates│ │ - Class Monitor │ │ - System Security Audit   │
    └─────────────────────────┘ └─────────────────┘ └───────────────────────────┘
```

### 1. Student Portal
- **Dashboard**: "Continue Learning" card with direct resume timestamp, upcoming quizzes/exams with countdown, verified module credits tally, pending assignments, recent announcements.
- **Learning Experience**: Side-by-side or collapsible syllabus navigation, dual-speed video player with position caching, integrated document reader with page memory, download manager for authorized assets.
- **Assessment Engine**: Timed formal examinations with server-enforced expiration, autosaved responses, progress bars, randomized questions/choices, and assignment upload dropzones with file-type checking.
- **Academic Records**: Module-by-module grade sheets (continuous assessment vs exam weight), cumulative weighted averages, semester credits, transcripts, and digitally verifiable official certificates.

### 2. Teacher Portal
- **Dashboard**: Assigned courses, active enrollments, pending student submissions requiring manual grading, upcoming exam schedules, aggregated student engagement metrics.
- **Course Studio**: Drag-and-drop syllabus organizer, multi-format lesson builder, video/PDF upload pipeline with status tracking, scheduled publishing.
- **Assessment Builder**: Question Bank categorizing questions by module, difficulty, and taxonomy (single choice, multiple choice, true/false, short answer, code snippet, essay); Quiz & Exam configuration with server timers and answer masking.
- **Grading & Evaluation Workspace**: Anonymous or identified submission review, rubric-based scorecards, inline feedback annotations, batch grade export, and grade-submission to academic board.

### 3. Administration Portal
- **Dashboard**: High-density operational metrics (active student body, teaching staff, course volume, active exam sessions, system alerts).
- **Academic Structure Manager**: CRUD interfaces for Faculties, Departments, Programs, Levels, Semesters, Modules, and Teacher-Module assignments.
- **Access Key Generator & Redemption Hub**: Secure single-use and batch key generation for student self-onboarding into specific specialties and cohorts; audit trail of redemptions.
- **Academic Governance**: Final grade board approvals, semester validation lock-down, official university certificate generation, signature management, and comprehensive audit log inspection.

---

## 5. Detailed User Journeys & Sequence Diagrams

### 5.1 Student Timed Examination Journey

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant Browser as React Frontend
    participant Gateway as Supabase API (PostgREST / RPC)
    participant DB as PostgreSQL Database

    Student->>Browser: Enters Exam Room & clicks "Start Examination"
    Browser->>Gateway: POST /rpc/start_assessment_attempt(assessment_id)
    Note over Gateway,DB: Check: Student enrolled?<br/>Attempt limit reached?<br/>Window open?
    DB-->>Gateway: Returns attempt_id & server_expires_at (masked questions, NO correct answers)
    Gateway-->>Browser: 200 OK (Attempt Initialized, Server Timer Clock)
    
    loop Every 15 seconds or on answer change
        Student->>Browser: Selects Option / Types Response
        Browser->>Gateway: POST /rpc/save_assessment_answer(attempt_id, question_id, response)
        Gateway->>DB: Verify now() < server_expires_at, upsert student_answers
        DB-->>Gateway: Confirmed
    end

    alt Student Clicks Submit
        Student->>Browser: Clicks "Finish and Submit Exam"
        Browser->>Gateway: POST /rpc/submit_assessment_attempt(attempt_id)
        Gateway->>DB: Calculate objective scores, flag subjective for review, lock attempt
        DB-->>Browser: Attempt Finalized
    else Server Timeout Reached
        DB->>DB: Trigger/Cron/RPC auto-closes attempt when now() >= server_expires_at
        Browser->>Gateway: Polls or receives Realtime timeout signal
        Browser-->>Student: Display "Time Expired. Exam submitted automatically."
    end
```

### 5.2 Teacher Assessment Authoring & Grading Journey

```mermaid
sequenceDiagram
    autonumber
    actor Teacher
    participant UI as Teacher Portal
    participant API as Supabase API
    participant DB as PostgreSQL

    Teacher->>UI: Adds Questions to Module Question Bank
    UI->>API: POST /rest/v1/questions (Prompt, Type, Options, Correctness)
    API->>DB: Insert into questions & question_options
    
    Teacher->>UI: Creates Examination (Selects 20 questions, sets duration: 60 mins, weight: 60%)
    UI->>API: POST /rest/v1/assessments
    API->>DB: Link assessment_questions

    Note over Teacher,DB: Students take exam...

    Teacher->>UI: Opens Grading Workspace for Short-Answer Questions
    UI->>API: GET /rest/v1/student_answers?is_graded=eq.false
    API-->>UI: Submissions list with rubric guidelines
    Teacher->>UI: Assigns 4.5/5.0 marks and leaves feedback comment
    UI->>API: POST /rpc/grade_student_answer(answer_id, marks, feedback)
    API->>DB: Updates marks, marks is_graded=true, recalculates assessment_grade
    DB-->>UI: Updated Grade Rollup
```

### 5.3 Student Registration via Access Code Journey

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    actor Student
    participant UI as Student Portal
    participant Gateway as Supabase Auth & RPC
    participant DB as PostgreSQL

    Admin->>Gateway: POST /rpc/generate_access_codes(program_id, academic_year_id, count: 50)
    Gateway->>DB: Insert into access_codes (cryptographic hash, unallocated)
    
    Admin-->>Student: Distributes Access Key (e.g. "ACAD-2026-X8K9-M2IAA")
    
    Student->>UI: Registers at /register with Email, Password & Access Key
    UI->>Gateway: POST /auth/v1/signup + RPC /redeem_access_code(code)
    Gateway->>DB: Verify code exists, not expired, usage_count < max_uses
    DB->>DB: 1. Create auth.users & public.profiles<br/>2. Assign 'student' role<br/>3. Enroll student into specialty & academic year<br/>4. Increment code redemption count
    Gateway-->>UI: 201 Created & Session Established
    UI-->>Student: Redirected directly to Student Portal with enrolled modules ready
```

### 5.4 Official Certificate Issuance & Public Verification

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    actor PublicUser as External Verifier (Employer/Public)
    participant UI as Admin Portal
    participant Edge as Edge Function (PDF Engine)
    participant Storage as Supabase Storage
    participant VerifyPage as Public Verification Page (/verify/:code)
    participant DB as PostgreSQL

    Admin->>UI: Reviews validated semester results & clicks "Issue Official Degree Certificate"
    UI->>DB: POST /rpc/issue_official_certificate(student_id, template_id)
    DB->>DB: Verify all required modules passed (>= 10/20 or compensated)
    DB->>DB: Generate unique certificate_number & cryptographic verification_code (UUID v4 / Base32)
    
    DB->>Edge: Trigger PDF Generation with digital watermark, QR code, and signatures
    Edge->>Storage: Save rendered PDF to private bucket: certificates/{certificate_id}.pdf
    
    PublicUser->>VerifyPage: Scans QR Code or enters Verification Code at /verify/CERT-2026-M2IAA-9021
    VerifyPage->>DB: SELECT verify_certificate_public('CERT-2026-M2IAA-9021')
    DB-->>VerifyPage: Returns Public Metadata: Student Name, Specialty, Degree Awarded, Issue Date, Validity Status (NO private PII)
    VerifyPage-->>PublicUser: Displays Verified Green Badge with official seal
```

---

## 6. Frontend Architecture & Folder Structure

The frontend is structured around **Feature-Driven Architecture (Vertical Slices)** within a standard React + TypeScript + Vite project, ensuring maximum decoupling, easy testing, and maintainability.

```
c:\Users\djebr\Documents\GitHub\PFEL\
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
├── src/
│   ├── app/                          # Application-level bootstrapping
│   │   ├── App.tsx                   # Root router and global provider tree
│   │   ├── main.tsx                  # Application entry point
│   │   └── routes.tsx                # Centralized route tree with role guards
│   │
│   ├── assets/                       # Static branding, university seals, illustrations
│   │
│   ├── components/                   # Shared design system components (shadcn/ui + custom)
│   │   ├── ui/                       # Atom components: button, dialog, input, table, badge...
│   │   ├── layout/                   # Layout wrappers:
│   │   │   ├── StudentLayout.tsx     # Student navbar, learning sidebar, notifications
│   │   │   ├── TeacherLayout.tsx     # Teacher workspace sidebar, quick action header
│   │   │   ├── AdminLayout.tsx       # Admin dense navigation, breadcrumbs, audit banner
│   │   │   └── PublicLayout.tsx      # Login, registration, public certificate verification
│   │   ├── feedback/                 # ErrorBoundary, EmptyState, SkeletonLoaders, ToastHub
│   │   └── media/                    # Specialized viewers: VideoPlayer.tsx, PdfViewer.tsx
│   │
│   ├── features/                     # Domain modules (Vertical Slices)
│   │   ├── auth/                     # Authentication, Login, RegisterWithCode, PasswordReset
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   └── types/
│   │   ├── academic-structure/       # Faculties, Departments, Modules, Curricula (Admin)
│   │   ├── courses/                  # Course authoring, chapter/lesson management (Teacher)
│   │   ├── learning/                 # Lesson consumption, tracking, notes, bookmarks (Student)
│   │   ├── assessments/              # Question banks, quiz/exam creation, test taking
│   │   ├── grading/                  # Submissions review, rubric evaluation, grade board
│   │   ├── academic-records/         # Transcripts, validation rules, credit calculators
│   │   ├── certificates/             # Issuance, PDF rendering, public verification
│   │   ├── access-keys/              # Registration key generator, redemption audits
│   │   ├── announcements/            # Scoped broadcast messages & notification bell
│   │   └── analytics/                # Class progress charts, institution metrics (Recharts)
│   │
│   ├── hooks/                        # Global hooks (useAuth, useRole, useMediaQuery, useTheme)
│   ├── lib/                          # Third-party adapters and utilities
│   │   ├── supabase.ts               # Supabase client singleton with strict type safety
│   │   ├── queryClient.ts            # TanStack Query client configuration with retry/cache rules
│   │   ├── utils.ts                  # Classnames merger (clsx + twMerge), formatters
│   │   └── date.ts                   # Date formatting utilities (date-fns)
│   │
│   ├── services/                     # Core API client abstractions and RPC caller wrappers
│   └── types/                        # Global TypeScript models, database schemas, enums
```

---

## 7. Security & Authorization Matrix

The permission model is divided into three tiers:

```
[Level 1: Route Layer]   -> React Router guards (UX convenience, immediate redirect)
[Level 2: API Layer]     -> PostgREST & Supabase RPC functions with session verification
[Level 3: Storage Layer] -> PostgreSQL Row Level Security (RLS) policies & Private Buckets
```

### Permission Matrix by Resource

| Domain / Resource | Student | Teacher | Administrator |
| :--- | :--- | :--- | :--- |
| **User Profiles** | Read/Edit Own Profile | Read Students in Assigned Courses | Read/Edit All in Scope |
| **Faculties & Depts** | Read-Only | Read-Only | Full CRUD |
| **Modules & Curricula** | Read-Only (Enrolled) | Read-Only (Assigned Modules) | Full CRUD |
| **Courses & Lessons** | Read-Only (Published & Enrolled) | Full CRUD on Assigned Courses | Full CRUD / Governance |
| **Lesson Tracking** | Read/Update Own Progress | Read Progress of Assigned Students | Read-Only (Analytics) |
| **Question Bank** | **No Access** | Full CRUD on Assigned Modules | Full CRUD |
| **Assessment Setup** | **No Access** | Create/Edit on Assigned Courses | Audit / Oversee |
| **Exam Taking** | Take within Server Window | Preview Mode Only | Audit Sessions |
| **Answer Keys** | **Hidden** until release | Read/Manage for Assigned Courses | Read-Only |
| **Grading & Feedback** | Read Own Grades after Release | Grade Submissions for Own Courses | Approve / Finalize Grades |
| **Transcripts & Credits**| Read Own Validated Results | Read Class Rollup | Generate / Finalize Records |
| **Access Keys** | Redeem Single Key | **No Access** | Generate, Revoke, Inspect |
| **Certificates** | View/Download Own Issued | Nominate / Request Issuance | Approve, Sign, Issue, Revoke |
| **Audit Logs** | **No Access** | **No Access** | Read-Only (Immutable) |

---

## 8. Storage Architecture & Media Delivery Strategy

```mermaid
graph LR
    subgraph "Supabase Storage Buckets"
        B1["avatars (Public)"]
        B2["course-thumbnails (Public)"]
        B3["lesson-documents (Private)"]
        B4["lesson-videos (Private / Stream)"]
        B5["student-submissions (Private)"]
        B6["official-certificates (Private)"]
    end

    U1[Student] -->|Upload Avatar| B1
    U2[Teacher] -->|Upload PDFs / Slides| B3
    U1 -->|Download PDF with Signed URL| B3
    U1 -->|Upload Assignment ZIP/PDF| B5
    U2 -->|Inspect Submission via Signed URL| B5
    Edge[Edge Function] -->|Write Generated PDF| B6
    U1 -->|Download Official Certificate| B6
```

### Storage Protection Rules

1. **Lesson Documents (`lesson-documents`)**:
   - Bucket is private (`public: false`).
   - Access requires a generated short-lived **Signed URL** (validity: 30–60 minutes).
   - RLS Storage Policy verifies that the requesting `auth.uid()` is actively enrolled in the course to which the resource belongs.

2. **Video Delivery Layer (`lesson-videos`)**:
   - Small to medium videos (< 150MB) can be stored in Supabase private storage and served via signed URLs or byte-range requests for seeking.
   - The architecture implements a **Pluggable Video Provider Interface**:
     - `StorageVideoProvider` (Supabase Storage for development / low-cost tier).
     - `ExternalVideoProvider` (ready to plug Cloudflare Stream, Vimeo, or YouTube Unlisted/Private via standard embed identifiers without altering database schema).

3. **Student Submissions (`student-submissions`)**:
   - Bucket is strictly private.
   - Write allowed only for enrolled students prior to the assessment deadline.
   - Read allowed only for the submitting student and assigned course instructors.

---

## 9. Technology Stack Choices & Justifications

- **Vite + React + TypeScript**: Lightning-fast hot module replacement, zero runtime overhead, complete compile-time type validation against Supabase auto-generated database schemas.
- **Tailwind CSS + shadcn/ui**: Unstyled, accessible Radix UI primitives with Tailwind design tokens. Enables dense, academic data grids and minimalist, non-distracting reading interfaces.
- **TanStack Query (React Query v5)**: Manages asynchronous cache states, automatic garbage collection, background refetching on window focus, and optimistic updates for marking lessons complete.
- **React Hook Form + Zod**: Type-safe schema validation, preventing malformed assessment answers, registration key errors, and grading bounds violations.
- **PostgreSQL 15+ via Supabase**: ACID-compliant transactions, foreign keys with cascade constraints, check constraints (e.g. `grade >= 0 AND grade <= 20`), and database-level Row Level Security.
- **Vitest & Playwright**: Ultra-fast unit testing of academic progression algorithms and end-to-end browser verification of the three user portals.
