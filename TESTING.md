# Testing Strategy & Quality Assurance Plan

> **Document Version**: 1.0.0  
> **Status**: Ready for Architectural Review (Phase 0)  
> **Frameworks**: Vitest, React Testing Library, Playwright, Supabase RLS Tests  
> **Project**: University E-Learning Management System (PFEL LMS)

---

## 1. Multi-Tier Testing Pyramid

```
                ▲
               / \
              /   \
             / E2E \       Playwright (Full Browser User Journeys)
            /-------\
           /  Integ  \     React Testing Library & API RPC Tests
          /-----------\
         /  RLS / Sec  \   PostgreSQL Row Level Security Tests
        /---------------\
       /    Unit / Pure  \ Vitest (Grade formulas, Validators, Formatters)
      /-------------------\
```

---

## 2. Test Suites by Layer

### Layer 1: Unit & Domain Logic Tests (Vitest)
- **Module Grade Calculation**: Verify weighted continuous assessment (TD/TP) and final exam calculations against boundary marks (0, 9.99, 10.00, 20.00).
- **Semester Average & Compensation Engine**: Test multi-module compensation logic (e.g. modules >= 10 validate automatically; modules between 5 and 10 compensate if semester average >= 10; modules < 5 trigger elimination mark alert).
- **Access Key Parser & Validator**: Verify regex masks, checksum verification, and expiration date parsing.
- **Form Schemas**: Test Zod schemas for question creation, course authoring, and student profile changes.

### Layer 2: Component & UI Integration Tests (React Testing Library)
- **Video Player**: Verify play/pause, playback rate selector, and position caching callbacks.
- **PDF Viewer**: Test page forward/backward navigation and reading progress triggers.
- **Exam Room**: Test that when `server_expires_at` is reached, inputs become disabled and submission modal appears.
- **Role Guards**: Verify that attempting to visit `/admin` as a student redirects to `/login` or `/unauthorized`.

### Layer 3: Database & RLS Security Tests
- **Student Data Isolation**: Test that Student A querying `assessment_attempts` cannot receive Student B's records.
- **Answer Key Masking**: Verify that a student executing `SELECT * FROM question_options` receives error or `is_correct = NULL`.
- **Grade Immutability**: Verify that once `module_grades.is_locked = true`, any `UPDATE` query by a teacher is rejected with `42501 (insufficient_privilege)`.
- **Access Key Concurrency**: Simulate 10 simultaneous redemptions of a single-use key to verify that exactly 1 succeeds and 9 fail.

### Layer 4: End-to-End Tests (Playwright)
- **Journey 1: Student Onboarding to Exam Completion**:
  1. Register using access key `ACAD-TEST-KEY-001`.
  2. Verify enrolled modules appear on Dashboard.
  3. Enter Course and watch video lesson to 100%.
  4. Enter Exam, answer questions, submit, and view immediate auto-graded score.
- **Journey 2: Teacher Course Creation to Manual Grading**:
  1. Teacher logs in and creates a new Chapter with PDF attachment.
  2. Creates short-answer question and attaches to Quiz.
  3. Grades submitted student answer with custom marks and feedback.
- **Journey 3: Admin Academic Year Setup to Certificate Issuance**:
  1. Admin creates Faculty, Specialty, and Semester.
  2. Generates batch of 10 student access keys.
  3. Approves final semester grades and issues verifiable certificate.
  4. Opens `/verify/:code` in incognito browser and confirms green validation badge.

---

## 3. Quality Gates & Coverage Thresholds

- **Unit Test Coverage**: Minimum 85% on domain calculations (`src/lib/academic-calculator.ts`, `src/features/grading/`).
- **Zero Critical Vulnerabilities**: All database queries must be bound by RLS or typed RPCs.
- **Accessibility**: Minimum WCAG 2.2 AA compliance on student learning and exam pages.
