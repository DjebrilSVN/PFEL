# Database Architecture & PostgreSQL Specification

> **Document Version**: 1.1.0
> **Status**: Implemented — matches migrations `01`–`05` and the bootstrap script `06`
> **Engine**: PostgreSQL 15+ (via Supabase)
> **Project**: University E-Learning Management System (PFEL LMS)
> **Last updated**: 2026-11-20

### Changes from v1.0.0

| Area | Change |
|---|---|
| ER diagram | Fixed: levels belong to **specialties** (not programs); removed the non-existent `teacher_assignments → courses` link; added access codes, audit, bookmarks, prerequisites, announcements, notifications |
| `module_grades.final_grade` | Now **nullable** (continuous assessment is entered before the exam) |
| `access_codes` | Added `target_specialty_id`, `target_level_id` |
| `audit_logs.actor_id` | Nullable, `ON DELETE SET NULL` (as implemented) |
| Extra columns | `created_at` / `updated_at` / `assigned_at` documented where they exist in SQL |
| New objects | Triggers, helper functions, `get_attempt_questions` RPC, `private` schema, storage section |
| RLS | Section 5 now describes the policies **as implemented**, not just intended |
| New section | Known limitations / backlog (section 8) |

---

## 1. Relational Model & Entity-Relationship Diagram

The database has **39 tables** in the `public` schema, all with Row Level Security enabled.

```mermaid
erDiagram
    UNIVERSITIES ||--o{ FACULTIES : contains
    FACULTIES ||--o{ DEPARTMENTS : contains
    DEPARTMENTS ||--o{ ACADEMIC_PROGRAMS : offers
    ACADEMIC_PROGRAMS ||--o{ SPECIALTIES : branches_into
    SPECIALTIES ||--o{ ACADEMIC_LEVELS : structures
    ACADEMIC_LEVELS ||--o{ SEMESTERS : partitions
    SEMESTERS ||--o{ MODULES : includes
    DEPARTMENTS ||--o{ MODULES : owns
    MODULES ||--o{ MODULE_PREREQUISITES : requires
    MODULES ||--o{ COURSES : implements
    ACADEMIC_YEARS ||--o{ COURSES : schedules
    COURSES ||--o{ COURSE_SECTIONS : divides_into
    COURSE_SECTIONS ||--o{ LESSONS : contains
    LESSONS ||--o{ LESSON_RESOURCES : attaches
    LESSONS ||--o{ LESSON_PROGRESS : tracks
    LESSONS ||--o{ BOOKMARKS : marked_by

    UNIVERSITIES ||--o{ PROFILES : employs_or_enrolls
    PROFILES ||--o{ USER_ROLES : assigned
    ROLES ||--o{ USER_ROLES : grants
    ROLES ||--o{ ROLE_PERMISSIONS : includes
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : defines

    UNIVERSITIES ||--o{ ACCESS_CODES : issues
    ACADEMIC_PROGRAMS ||--o{ ACCESS_CODES : targets
    ACADEMIC_YEARS ||--o{ ACCESS_CODES : targets
    ACCESS_CODES ||--o{ ACCESS_CODE_REDEMPTIONS : redeemed_in
    PROFILES ||--o{ ACCESS_CODE_REDEMPTIONS : redeems

    PROFILES ||--o{ STUDENT_ENROLLMENTS : enrolls
    ACADEMIC_YEARS ||--o{ STUDENT_ENROLLMENTS : registers
    SPECIALTIES ||--o{ STUDENT_ENROLLMENTS : targets
    ACADEMIC_LEVELS ||--o{ STUDENT_ENROLLMENTS : places

    PROFILES ||--o{ TEACHER_ASSIGNMENTS : assigned_to
    MODULES ||--o{ TEACHER_ASSIGNMENTS : receives
    ACADEMIC_YEARS ||--o{ TEACHER_ASSIGNMENTS : scoped_to

    MODULES ||--o{ QUESTION_BANKS : owns
    QUESTION_BANKS ||--o{ QUESTIONS : contains
    QUESTIONS ||--o{ QUESTION_OPTIONS : provides

    COURSES ||--o{ ASSESSMENTS : conducts
    ASSESSMENTS ||--o{ ASSESSMENT_QUESTIONS : selects
    QUESTIONS ||--o{ ASSESSMENT_QUESTIONS : reused_in
    ASSESSMENTS ||--o{ ASSESSMENT_ATTEMPTS : takes
    PROFILES ||--o{ ASSESSMENT_ATTEMPTS : performs
    ASSESSMENT_ATTEMPTS ||--o{ STUDENT_ANSWERS : records

    MODULES ||--o{ MODULE_GRADES : evaluates
    PROFILES ||--o{ MODULE_GRADES : achieves
    SEMESTERS ||--o{ SEMESTER_RESULTS : summarizes
    PROFILES ||--o{ SEMESTER_RESULTS : obtains

    UNIVERSITIES ||--o{ CERTIFICATE_TEMPLATES : owns
    CERTIFICATE_TEMPLATES ||--o{ CERTIFICATES : formats
    PROFILES ||--o{ CERTIFICATES : receives
    UNIVERSITIES ||--o{ CERTIFICATES : certifies

    UNIVERSITIES ||--o{ ANNOUNCEMENTS : publishes
    PROFILES ||--o{ NOTIFICATIONS : receives
    UNIVERSITIES ||--o{ AUDIT_LOGS : records
```

Academic hierarchy in one line:
**University → Faculty → Department → Program → Specialty → Level → Semester → Module → Course → Section → Lesson**

---

## 2. Table Specifications by Domain

### 2.1 Identity, Access Control & Auditing

#### `profiles`
Central user profile extending `auth.users`. **Created automatically** by the `handle_new_user` trigger when a user signs up.
- `id`: `UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
- `university_id`: `UUID NOT NULL REFERENCES universities(id) ON DELETE RESTRICT`
- `email`: `TEXT NOT NULL UNIQUE`
- `full_name`: `TEXT NOT NULL`
- `first_name`: `TEXT NOT NULL`
- `last_name`: `TEXT NOT NULL`
- `avatar_url`: `TEXT`
- `student_id_number`: `TEXT UNIQUE` (e.g. matricule `UNIV-2026-08129`)
- `phone`: `TEXT`
- `account_status`: `TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('pending', 'active', 'suspended', 'archived'))`
- `created_at`, `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()` (`updated_at` maintained by trigger)

#### `roles`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `name`: `TEXT NOT NULL UNIQUE CHECK (name IN ('student', 'teacher', 'admin', 'super_admin'))`
- `description`: `TEXT`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `permissions`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `code`: `TEXT NOT NULL UNIQUE` (e.g., `course:create`, `grades:publish`, `access_keys:generate`)
- `category`: `TEXT NOT NULL`
- `description`: `TEXT`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

> The permission catalogue is stored but **not yet used by RLS**. Authorization currently relies on role names (see section 5 and section 8).

#### `role_permissions`
- `role_id`: `UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE`
- `permission_id`: `UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE`
- `PRIMARY KEY (role_id, permission_id)`

#### `user_roles`
- `user_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `role_id`: `UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE`
- `assigned_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `PRIMARY KEY (user_id, role_id)`

#### `access_codes`
Cryptographically hashed onboarding registration keys. The plain code is never stored.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `code_hash`: `TEXT NOT NULL UNIQUE` (SHA-256 hex digest of the code)
- `display_prefix`: `TEXT NOT NULL` (e.g., `REG-2026-M2IAA-****`)
- `university_id`: `UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE`
- `target_program_id`: `UUID NOT NULL REFERENCES academic_programs(id) ON DELETE CASCADE`
- `target_academic_year_id`: `UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE`
- `target_specialty_id`: `UUID REFERENCES specialties(id) ON DELETE CASCADE` *(new in 1.1.0)*
- `target_level_id`: `UUID REFERENCES academic_levels(id) ON DELETE CASCADE` *(new in 1.1.0)*
- `assigned_role`: `TEXT NOT NULL DEFAULT 'student' CHECK (assigned_role IN ('student', 'teacher'))`
- `max_uses`: `INTEGER NOT NULL DEFAULT 1 CHECK (max_uses >= 1)`
- `used_count`: `INTEGER NOT NULL DEFAULT 0 CHECK (used_count <= max_uses)`
- `expires_at`: `TIMESTAMPTZ NOT NULL`
- `status`: `TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'exhausted', 'revoked', 'expired'))`
- `created_by`: `UUID NOT NULL REFERENCES profiles(id)`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

If `target_specialty_id` / `target_level_id` are `NULL`, the redemption function falls back to the program's first specialty (by code) and that specialty's highest `year_order` level. **Always set both explicitly for real codes.**

#### `access_code_redemptions`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `access_code_id`: `UUID NOT NULL REFERENCES access_codes(id) ON DELETE CASCADE`
- `user_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `redeemed_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `ip_address`: `INET`
- `UNIQUE (access_code_id, user_id)` — a user redeems a given code only once

#### `audit_logs`
Append-only record of sensitive actions. Currently written by `redeem_access_code`; other triggers are in the backlog.
- `id`: `BIGSERIAL PRIMARY KEY`
- `university_id`: `UUID NOT NULL REFERENCES universities(id)`
- `actor_id`: `UUID REFERENCES profiles(id) ON DELETE SET NULL`
- `action`: `TEXT NOT NULL` (e.g., `GRADE_MODIFIED`, `ACCESS_CODE_REDEEMED`, `CERTIFICATE_ISSUED`)
- `entity_type`: `TEXT NOT NULL`
- `entity_id`: `TEXT NOT NULL`
- `old_values`: `JSONB`
- `new_values`: `JSONB`
- `ip_address`: `INET`
- `user_agent`: `TEXT`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

---

### 2.2 University Academic Structure

#### `universities`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `name`: `TEXT NOT NULL`
- `code`: `TEXT NOT NULL UNIQUE`
- `logo_url`: `TEXT`
- `official_seal_url`: `TEXT`
- `country`: `TEXT NOT NULL DEFAULT 'DZ'`
- `grading_system`: `TEXT NOT NULL DEFAULT '20_point' CHECK (grading_system IN ('20_point', '4_gpa', 'percentage', 'ects_letter'))`
- `created_at`, `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `faculties`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `university_id`: `UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE`
- `name`: `TEXT NOT NULL`
- `code`: `TEXT NOT NULL`
- `dean_profile_id`: `UUID REFERENCES profiles(id) ON DELETE SET NULL`
- `created_at`, `updated_at`
- `UNIQUE (university_id, code)`

#### `departments`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `faculty_id`: `UUID NOT NULL REFERENCES faculties(id) ON DELETE CASCADE`
- `name`: `TEXT NOT NULL`
- `code`: `TEXT NOT NULL`
- `head_profile_id`: `UUID REFERENCES profiles(id) ON DELETE SET NULL`
- `created_at`, `updated_at`
- `UNIQUE (faculty_id, code)`

#### `academic_programs`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `department_id`: `UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE`
- `name`: `TEXT NOT NULL` (e.g., "Master en Informatique")
- `code`: `TEXT NOT NULL`
- `degree_type`: `TEXT NOT NULL CHECK (degree_type IN ('licence', 'master', 'doctorate', 'engineer'))`
- `duration_years`: `INTEGER NOT NULL DEFAULT 2 CHECK (duration_years >= 1)`
- `total_credits_required`: `INTEGER NOT NULL DEFAULT 120`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `UNIQUE (department_id, code)`

#### `specialties`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `academic_program_id`: `UUID NOT NULL REFERENCES academic_programs(id) ON DELETE CASCADE`
- `name`: `TEXT NOT NULL` (e.g., "Intelligence Artificielle et Applications")
- `code`: `TEXT NOT NULL`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `UNIQUE (academic_program_id, code)`

#### `academic_years`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `university_id`: `UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE`
- `label`: `TEXT NOT NULL` (e.g., "2026-2027")
- `start_date`: `DATE NOT NULL`
- `end_date`: `DATE NOT NULL`
- `is_current`: `BOOLEAN NOT NULL DEFAULT false`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `CHECK (end_date > start_date)`
- `UNIQUE (university_id, label)`
- Partial unique index `uq_academic_years_current` on `(university_id) WHERE is_current` — only one current year per university

#### `academic_levels`
Belongs to a **specialty** (not directly to a program).
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `specialty_id`: `UUID NOT NULL REFERENCES specialties(id) ON DELETE CASCADE`
- `code`: `TEXT NOT NULL` (e.g., `M2`)
- `name`: `TEXT NOT NULL` (e.g., "Master 2ème Année")
- `year_order`: `INTEGER NOT NULL CHECK (year_order >= 1)`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `UNIQUE (specialty_id, code)`

#### `semesters`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `academic_level_id`: `UUID NOT NULL REFERENCES academic_levels(id) ON DELETE CASCADE`
- `code`: `TEXT NOT NULL` (e.g., `S3`)
- `name`: `TEXT NOT NULL`
- `start_date`: `DATE`
- `end_date`: `DATE`
- `required_credits`: `INTEGER NOT NULL DEFAULT 30`
- `is_grades_published`: `BOOLEAN NOT NULL DEFAULT false`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `UNIQUE (academic_level_id, code)`

#### `modules`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `semester_id`: `UUID NOT NULL REFERENCES semesters(id) ON DELETE CASCADE`
- `department_id`: `UUID NOT NULL REFERENCES departments(id) ON DELETE RESTRICT`
- `name`: `TEXT NOT NULL`
- `code`: `TEXT NOT NULL UNIQUE` (e.g., "PFEL-501") — globally unique
- `credits`: `NUMERIC(4,1) NOT NULL CHECK (credits > 0)`
- `coefficient`: `NUMERIC(3,1) NOT NULL CHECK (coefficient > 0)`
- `passing_grade`: `NUMERIC(4,2) NOT NULL DEFAULT 10.00 CHECK (passing_grade >= 0 AND passing_grade <= 20)`
- `is_compensable`: `BOOLEAN NOT NULL DEFAULT true`
- `has_elimination_mark`: `BOOLEAN NOT NULL DEFAULT true`
- `elimination_mark`: `NUMERIC(4,2) NOT NULL DEFAULT 5.00`
- `created_at`, `updated_at`

#### `module_prerequisites`
- `module_id`: `UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE`
- `prerequisite_module_id`: `UUID NOT NULL REFERENCES modules(id) ON DELETE RESTRICT`
- `min_grade`: `NUMERIC(4,2) NOT NULL DEFAULT 10.00`
- `PRIMARY KEY (module_id, prerequisite_module_id)`

#### `student_enrollments`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `student_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `specialty_id`: `UUID NOT NULL REFERENCES specialties(id) ON DELETE RESTRICT`
- `academic_year_id`: `UUID NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT`
- `academic_level_id`: `UUID NOT NULL REFERENCES academic_levels(id) ON DELETE RESTRICT`
- `status`: `TEXT NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'completed', 'repeated', 'withdrawn', 'suspended'))`
- `enrolled_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `UNIQUE (student_id, academic_year_id)`

#### `teacher_assignments`
Links a teacher to a **module** for an academic year (there is no `course_id`).
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `teacher_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `module_id`: `UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE`
- `academic_year_id`: `UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE`
- `role_in_module`: `TEXT NOT NULL DEFAULT 'coordinator' CHECK (role_in_module IN ('coordinator', 'lecturer', 'lab_instructor', 'teaching_assistant'))`
- `assigned_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `UNIQUE (teacher_id, module_id, academic_year_id, role_in_module)`

---

### 2.3 Courses, Educational Content & Progress

#### `courses`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `module_id`: `UUID NOT NULL REFERENCES modules(id) ON DELETE RESTRICT`
- `academic_year_id`: `UUID NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT`
- `title`: `TEXT NOT NULL`
- `slug`: `TEXT NOT NULL UNIQUE`
- `description`: `TEXT`
- `thumbnail_url`: `TEXT`
- `lead_teacher_id`: `UUID NOT NULL REFERENCES profiles(id)`
- `status`: `TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'published', 'archived'))`
- `published_at`: `TIMESTAMPTZ`
- `created_at`, `updated_at`

#### `course_sections`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `course_id`: `UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE`
- `title`: `TEXT NOT NULL`
- `order_index`: `INTEGER NOT NULL DEFAULT 1`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `lessons`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `section_id`: `UUID NOT NULL REFERENCES course_sections(id) ON DELETE CASCADE`
- `title`: `TEXT NOT NULL`
- `type`: `TEXT NOT NULL CHECK (type IN ('video', 'pdf', 'slide', 'rich_text', 'interactive', 'exercise'))`
- `order_index`: `INTEGER NOT NULL DEFAULT 1`
- `content_body`: `TEXT` (rich-text markdown / HTML)
- `media_storage_path`: `TEXT` (storage path, convention `{course_id}/{file}`)
- `media_duration_seconds`: `INTEGER`
- `document_page_count`: `INTEGER`
- `is_free_preview`: `BOOLEAN NOT NULL DEFAULT false`
- `is_published`: `BOOLEAN NOT NULL DEFAULT true`
- `created_at`, `updated_at`

#### `lesson_resources`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `lesson_id`: `UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE`
- `title`: `TEXT NOT NULL`
- `file_storage_path`: `TEXT NOT NULL`
- `file_type`: `TEXT NOT NULL`
- `file_size_bytes`: `BIGINT NOT NULL`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `lesson_progress`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `student_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `lesson_id`: `UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE`
- `is_completed`: `BOOLEAN NOT NULL DEFAULT false`
- `last_position_seconds`: `INTEGER DEFAULT 0`
- `last_page_read`: `INTEGER DEFAULT 1`
- `total_time_spent_seconds`: `INTEGER DEFAULT 0`
- `completed_at`: `TIMESTAMPTZ`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `UNIQUE (student_id, lesson_id)`

#### `bookmarks`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `student_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `lesson_id`: `UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE`
- `title`: `TEXT`
- `note`: `TEXT`
- `timestamp_or_page`: `INTEGER`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

---

### 2.4 Assessments, Question Banks & Examination Engine

#### `question_banks`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `module_id`: `UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE`
- `title`: `TEXT NOT NULL`
- `created_by`: `UUID NOT NULL REFERENCES profiles(id)`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `questions`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `question_bank_id`: `UUID NOT NULL REFERENCES question_banks(id) ON DELETE CASCADE`
- `prompt`: `TEXT NOT NULL`
- `type`: `TEXT NOT NULL CHECK (type IN ('single_choice', 'multiple_choice', 'true_false', 'short_answer', 'long_answer', 'numeric', 'matching', 'code'))`
- `points`: `NUMERIC(4,2) NOT NULL DEFAULT 1.00 CHECK (points > 0)`
- `difficulty`: `TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard'))`
- `explanation`: `TEXT`
- `attachment_url`: `TEXT`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `question_options`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `question_id`: `UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE`
- `option_text`: `TEXT NOT NULL`
- `is_correct`: `BOOLEAN NOT NULL DEFAULT false`
- `explanation`: `TEXT`
- `order_index`: `INTEGER NOT NULL DEFAULT 1`

#### `assessments`
Quizzes, examinations, and assignments.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `course_id`: `UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE`
- `title`: `TEXT NOT NULL`
- `type`: `TEXT NOT NULL CHECK (type IN ('quiz', 'exam', 'assignment'))`
- `academic_category`: `TEXT NOT NULL CHECK (academic_category IN ('continuous_assessment', 'final_exam', 're_sit_exam', 'lab_evaluation'))`
- `weight_percentage`: `NUMERIC(5,2) NOT NULL CHECK (weight_percentage >= 0 AND weight_percentage <= 100)`
- `duration_minutes`: `INTEGER CHECK (duration_minutes IS NULL OR duration_minutes > 0)`
- `max_attempts`: `INTEGER NOT NULL DEFAULT 1 CHECK (max_attempts >= 1)`
- `passing_score`: `NUMERIC(5,2) NOT NULL DEFAULT 50.00` (**percentage** of total points)
- `start_window`: `TIMESTAMPTZ`
- `end_window`: `TIMESTAMPTZ`
- `randomize_questions`: `BOOLEAN NOT NULL DEFAULT true`
- `randomize_options`: `BOOLEAN NOT NULL DEFAULT true`
- `feedback_release_policy`: `TEXT NOT NULL DEFAULT 'after_grading' CHECK (feedback_release_policy IN ('instant', 'after_deadline', 'after_grading', 'never'))`
- `status`: `TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'in_progress', 'concluded', 'graded'))`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `assessment_questions`
- `assessment_id`: `UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE`
- `question_id`: `UUID NOT NULL REFERENCES questions(id) ON DELETE RESTRICT`
- `points_override`: `NUMERIC(4,2)`
- `order_index`: `INTEGER NOT NULL DEFAULT 1`
- `PRIMARY KEY (assessment_id, question_id)`

#### `assessment_attempts`
Server-timed examination sittings.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `assessment_id`: `UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE`
- `student_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `attempt_number`: `INTEGER NOT NULL DEFAULT 1`
- `started_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `server_expires_at`: `TIMESTAMPTZ NOT NULL`
- `submitted_at`: `TIMESTAMPTZ`
- `score`: `NUMERIC(5,2)` (points obtained)
- `percentage`: `NUMERIC(5,2)` (`NULL` while manual grading is pending)
- `is_passed`: `BOOLEAN` (`NULL` while manual grading is pending)
- `status`: `TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'timed_out', 'graded', 'voided'))`
- `UNIQUE (assessment_id, student_id, attempt_number)`

#### `student_answers`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `attempt_id`: `UUID NOT NULL REFERENCES assessment_attempts(id) ON DELETE CASCADE`
- `question_id`: `UUID NOT NULL REFERENCES questions(id) ON DELETE RESTRICT`
- `selected_option_ids`: `UUID[]`
- `text_response`: `TEXT`
- `file_submission_path`: `TEXT`
- `marks_awarded`: `NUMERIC(4,2)`
- `is_graded`: `BOOLEAN NOT NULL DEFAULT false`
- `grader_id`: `UUID REFERENCES profiles(id)`
- `grader_feedback`: `TEXT`
- `created_at`, `updated_at`
- `UNIQUE (attempt_id, question_id)`

Students never write to this table directly; all writes go through `save_assessment_answer()`.

---

### 2.5 Academic Records, Grades & Official Certificates

#### `module_grades`
The official academic result for a student in a module.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `student_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `module_id`: `UUID NOT NULL REFERENCES modules(id) ON DELETE RESTRICT`
- `academic_year_id`: `UUID NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT`
- `continuous_assessment_grade`: `NUMERIC(4,2) CHECK (continuous_assessment_grade >= 0 AND continuous_assessment_grade <= 20)`
- `exam_grade`: `NUMERIC(4,2) CHECK (exam_grade >= 0 AND exam_grade <= 20)`
- `re_sit_grade`: `NUMERIC(4,2) CHECK (re_sit_grade >= 0 AND re_sit_grade <= 20)`
- `final_grade`: `NUMERIC(4,2) CHECK (final_grade >= 0 AND final_grade <= 20)` — **nullable** (changed in 1.1.0)
- `credits_earned`: `NUMERIC(4,1) NOT NULL DEFAULT 0.0`
- `validation_status`: `TEXT NOT NULL DEFAULT 'pending' CHECK (validation_status IN ('pending', 'validated', 'compensated', 'failed', 're_sit'))`
- `is_locked`: `BOOLEAN NOT NULL DEFAULT false`
- `approved_by`: `UUID REFERENCES profiles(id)`
- `approved_at`: `TIMESTAMPTZ`
- `created_at`, `updated_at`
- `UNIQUE (student_id, module_id, academic_year_id)`

#### `semester_results`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `student_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `semester_id`: `UUID NOT NULL REFERENCES semesters(id) ON DELETE RESTRICT`
- `academic_year_id`: `UUID NOT NULL REFERENCES academic_years(id) ON DELETE RESTRICT`
- `weighted_average`: `NUMERIC(4,2) NOT NULL CHECK (weighted_average >= 0 AND weighted_average <= 20)`
- `total_credits_earned`: `NUMERIC(4,1) NOT NULL DEFAULT 0.0`
- `is_validated`: `BOOLEAN NOT NULL DEFAULT false`
- `decision`: `TEXT NOT NULL DEFAULT 'pending' CHECK (decision IN ('pending', 'admitted', 'admitted_with_debts', 'failed', 're_sit'))`
- `deliberation_date`: `DATE`
- `created_at`, `updated_at`
- `UNIQUE (student_id, semester_id, academic_year_id)`

#### `certificate_templates`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `university_id`: `UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE`
- `title`: `TEXT NOT NULL`
- `type`: `TEXT NOT NULL CHECK (type IN ('degree', 'transcript', 'course_completion', 'honor_roll'))`
- `html_template`: `TEXT NOT NULL`
- `signatory_title_1`: `TEXT NOT NULL`
- `signatory_title_2`: `TEXT`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `certificates`
Official university certificates with public verification code.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `university_id`: `UUID NOT NULL REFERENCES universities(id) ON DELETE RESTRICT`
- `template_id`: `UUID NOT NULL REFERENCES certificate_templates(id) ON DELETE RESTRICT`
- `student_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT`
- `certificate_number`: `TEXT NOT NULL UNIQUE` (e.g., `UNIV-CERT-2026-M2IAA-0042`)
- `verification_code`: `TEXT NOT NULL UNIQUE` (e.g. `K9X2-74BM-W3QP-98LV`)
- `title`: `TEXT NOT NULL`
- `degree_specialty`: `TEXT NOT NULL`
- `issue_date`: `DATE NOT NULL DEFAULT CURRENT_DATE`
- `pdf_storage_path`: `TEXT NOT NULL`
- `status`: `TEXT NOT NULL DEFAULT 'issued' CHECK (status IN ('draft', 'approved', 'issued', 'revoked'))`
- `revocation_reason`: `TEXT`
- `issued_by`: `UUID NOT NULL REFERENCES profiles(id)`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

---

### 2.6 Communication & Notifications

#### `announcements`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `university_id`: `UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE`
- `author_id`: `UUID NOT NULL REFERENCES profiles(id)`
- `scope`: `TEXT NOT NULL CHECK (scope IN ('university', 'faculty', 'department', 'specialty', 'module', 'course'))`
- `target_entity_id`: `UUID`
- `title`: `TEXT NOT NULL`
- `content`: `TEXT NOT NULL`
- `is_pinned`: `BOOLEAN NOT NULL DEFAULT false`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `notifications`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `title`: `TEXT NOT NULL`
- `message`: `TEXT NOT NULL`
- `type`: `TEXT NOT NULL CHECK (type IN ('exam_due', 'grade_published', 'announcement', 'certificate_ready', 'enrollment'))`
- `action_url`: `TEXT`
- `is_read`: `BOOLEAN NOT NULL DEFAULT false`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

---

## 3. Database Indexes Strategy

Foreign keys are **not** indexed automatically in PostgreSQL, so they are indexed explicitly where queries need them.

```sql
-- Core lookups (migration 01)
CREATE INDEX idx_profiles_university ON profiles(university_id);
CREATE INDEX idx_student_enrollments_student ON student_enrollments(student_id, academic_year_id);
CREATE INDEX idx_teacher_assignments_teacher ON teacher_assignments(teacher_id, academic_year_id);
CREATE INDEX idx_modules_semester ON modules(semester_id);
CREATE INDEX idx_courses_module ON courses(module_id, academic_year_id);
CREATE INDEX idx_lessons_section ON lessons(section_id, order_index);
CREATE INDEX idx_lesson_progress_student ON lesson_progress(student_id, lesson_id);

-- Assessment engine (migration 01)
CREATE INDEX idx_assessment_attempts_student ON assessment_attempts(student_id, assessment_id);
CREATE INDEX idx_assessment_attempts_status ON assessment_attempts(status, server_expires_at);
CREATE INDEX idx_student_answers_attempt ON student_answers(attempt_id, question_id);

-- Grades, certificates, audit (migration 01)
CREATE INDEX idx_module_grades_student ON module_grades(student_id, academic_year_id);
CREATE INDEX idx_semester_results_student ON semester_results(student_id, semester_id);
CREATE INDEX idx_certificates_verification_code ON certificates(verification_code);
CREATE INDEX idx_audit_logs_actor ON audit_logs(actor_id, created_at DESC);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);

-- Added in migration 05
CREATE INDEX idx_course_sections_course ON course_sections(course_id, order_index);
CREATE INDEX idx_lesson_resources_lesson ON lesson_resources(lesson_id);
CREATE INDEX idx_question_banks_module ON question_banks(module_id);
CREATE INDEX idx_questions_bank ON questions(question_bank_id);
CREATE INDEX idx_question_options_question ON question_options(question_id);
CREATE INDEX idx_assessments_course ON assessments(course_id);
CREATE INDEX idx_assessment_questions_question ON assessment_questions(question_id);
CREATE INDEX idx_student_enrollments_level ON student_enrollments(academic_level_id);
CREATE INDEX idx_teacher_assignments_module ON teacher_assignments(module_id);
CREATE INDEX idx_semesters_level ON semesters(academic_level_id);
CREATE INDEX idx_module_grades_module ON module_grades(module_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_announcements_scope ON announcements(scope, target_entity_id);

-- Partial unique indexes (migration 05)
CREATE UNIQUE INDEX uq_academic_years_current ON academic_years(university_id) WHERE is_current;
CREATE UNIQUE INDEX uq_access_code_redemption_once ON access_code_redemptions(access_code_id, user_id);
```

> Four migration-01 indexes duplicate indexes that unique constraints already create (`idx_student_enrollments_student`, `idx_lesson_progress_student`, `idx_student_answers_attempt`, `idx_certificates_verification_code`). They are harmless but can be dropped to save write cost.

---

## 4. Triggers, Helper Functions & RPC

### 4.1 Triggers

| Trigger | Table | Purpose |
|---|---|---|
| `trg_set_updated_at` | `universities`, `profiles`, `faculties`, `departments`, `modules`, `courses`, `lessons`, `module_grades`, `semester_results` | Keeps `updated_at` current |
| `on_auth_user_created` → `handle_new_user()` | `auth.users` | Creates the `profiles` row on signup. Uses the **first university** in the table (single-university deployment); `university_id` from client metadata is deliberately ignored |
| `trg_protect_profile_columns` → `protect_profile_columns()` | `profiles` | Non-admin users cannot change `id`, `university_id`, `email`, `account_status`, `student_id_number` |

### 4.2 RLS helper functions (`SECURITY DEFINER`, `STABLE`, schema `public`)

| Function | Returns `true` when |
|---|---|
| `auth_user_has_role(role)` | current user has the role (or is `super_admin`) |
| `auth_my_university_id()` | returns the current user's university |
| `auth_is_teacher_assigned_to_module(module_id)` | current user is assigned to the module |
| `auth_is_student_enrolled_in_module(module_id)` | current user has an `enrolled` enrollment on the module's level |
| `auth_can_manage_course(course_id)` | admin, lead teacher, or teacher assigned to the course's module |
| `auth_can_read_course(course_id)` | can manage it, **or** it is published and the student is enrolled |
| `auth_course_of_section(id)` / `auth_course_of_lesson(id)` | resolves the parent course id |
| `auth_is_teacher_of_assessment(id)` / `auth_is_teacher_of_attempt(id)` | can manage the owning course |
| `auth_teacher_teaches_student(student_id)` | teacher is assigned to a module in the student's enrolled level and year |

### 4.3 RPC functions (called from the client)

All are `SECURITY DEFINER`, execute only for `authenticated` (except the last).

| Function | Behaviour |
|---|---|
| `redeem_access_code(p_code)` | Hashes the code (SHA-256), locks the row, checks university, expiry, usage limit and one-time-per-user; assigns the role; enrolls the user **only if** the role is `student`; increments usage; writes `access_code_redemptions` and `audit_logs`. `pgcrypto` lives in schema `extensions`, so the function sets `search_path = public, extensions` |
| `start_assessment_attempt(p_assessment_id)` | Checks the student is enrolled in the course's module and the start/end window; closes stale attempts; **resumes** an open attempt if one exists; enforces `max_attempts`; sets `server_expires_at = LEAST(now() + duration, end_window)`; returns questions with `is_correct` stripped, shuffled per the assessment flags |
| `get_attempt_questions(p_attempt_id)` | Reloads questions (fixed order) and saved answers for an open attempt, e.g. after a page refresh |
| `save_assessment_answer(p_attempt_id, p_question_id, p_selected_option_ids, p_text_response)` | Autosave. Rejects closed or expired attempts and questions that are not in the assessment |
| `submit_assessment_attempt(p_attempt_id)` | Auto-grades `single_choice`, `multiple_choice` (exact set match) and `true_false` using `points_override`; computes `score`, `percentage`, `is_passed`. Status becomes `graded`, `submitted` (manual grading pending) or `timed_out` (submitted more than 30 s after the deadline) |
| `verify_certificate_public(p_code)` | Executable by `anon`. Returns validity, certificate number, **recipient full name**, title, specialty, issue date, institution, status |

`private.attempt_questions_payload(...)` is an internal helper in the `private` schema, which is not exposed through the REST API.

---

## 5. Row Level Security (RLS) — as implemented

Every table has `ENABLE ROW LEVEL SECURITY`. "Admin" always includes `super_admin`. Writes that are not listed below are impossible from the client and must go through RPC or the service role.

| Domain | Read | Write |
|---|---|---|
| **profiles** | Own row; admin of the **same university**; a teacher whose module the student follows | Own row or admin; protected columns blocked by trigger |
| **roles** | All authenticated | Service role only |
| **user_roles** | Own roles, or admin | Admin |
| **permissions / role_permissions** | Admin | Admin |
| **University structure** (universities → modules, `module_prerequisites`) | All authenticated | Admin (`module_prerequisites` too) |
| **student_enrollments** | Own rows; admin | Admin (students enrol via `redeem_access_code`) |
| **teacher_assignments** | Own rows; admin | Admin |
| **courses** | `auth_can_read_course` (published + enrolled, or manager) | `auth_can_manage_course`; insert requires assignment to the module or admin |
| **course_sections, lessons, lesson_resources** | Manager, or published content of a course the student can read | Course managers only |
| **lesson_progress** | Own rows; any teacher; admin | Own rows |
| **bookmarks** | Own rows | Own rows |
| **question_banks** | Creator; admin | Creator; admin |
| **questions, question_options** | Any teacher; admin. **Students never**: `is_correct` is only exposed through RPC with the flag stripped | Any teacher; admin |
| **assessments** | Course managers; students when status ≠ `draft` and they can read the course | Course managers |
| **assessment_questions** | Course managers | Course managers |
| **assessment_attempts** | Own attempts; admin; teacher of the assessment | Insert/update only via RPC; assigned teacher may update (grading) |
| **student_answers** | Own answers; admin; teacher of the attempt | **No direct student writes**; only RPC; assigned teacher or admin may update (grading) |
| **module_grades** | Admin; teacher assigned to the module; the student **only if** `is_locked` **and** the semester has `is_grades_published` | Assigned teacher may insert/update while `is_locked = false` and `approved_by IS NULL`; admin has full control |
| **semester_results** | Admin; the student **only if** `is_validated` **and** the semester is published | Admin |
| **certificates** | Own **issued** certificates; admin. Public check via `verify_certificate_public` | Admin |
| **certificate_templates** | Admin | Admin |
| **access_codes** | Admin | Admin |
| **access_code_redemptions** | Admin | Via `redeem_access_code` only |
| **audit_logs** | Admin | Via functions / service role only |
| **announcements** | All authenticated | Any teacher; admin |
| **notifications** | Own rows | Own rows |

---

## 6. Storage

Buckets are created in migration `04`; policies were tightened in `05`.

| Bucket | Public | Size limit | Path convention | Access |
|---|---|---|---|---|
| `avatars` | yes | 5 MB | `{user_id}/{file}` | Public read; user may insert, update, delete in own folder |
| `course-thumbnails` | yes | 5 MB | `{course_id}/{file}` | Public read; teacher/admin write |
| `lesson-documents` | no | 100 MB | `{course_id}/{file}` | Read: `auth_can_read_course`; write: `auth_can_manage_course` |
| `lesson-videos` | no | 500 MB | `{course_id}/{file}` | Same as above |
| `student-submissions` | no | 50 MB | `{assessment_id}/{student_id}/{file}` | Student uploads/reads own folder (segment 2); teacher/admin read all |
| `official-certificates` | no | 10 MB | `{student_id}/{file}` | Student reads own folder; admin read/write; service role generates PDFs |

> Supabase's free plan caps uploads at about 50 MB per file regardless of the bucket limits above.

Files in `lesson-*` buckets whose first folder is not a valid course UUID are not readable by anyone except the service role.

---

## 7. Deployment Order & Bootstrap

1. `01` core schema → `02` RLS → `03` RPC → `04` storage → `05` fixes & hardening.
2. `seed.sql` (roles, university, hierarchy, modules). **Do not** include the access-code insert; it moved to step 5.
3. Create the first admin in **Authentication → Users** (auto-confirm). The trigger creates the profile; this requires step 2 to have run first, because a university must exist.
4. Run `06_bootstrap_admin_and_access_code.sql` with the admin's email: it grants `admin` + `super_admin` and inserts the development registration code.
5. Migrations 01–04 are not idempotent for policies (`CREATE POLICY` without `DROP`). To rerun them, reset the project.

The development code `REG-2026-M2IAA-9F8K-4A2D` is for testing only. Delete it before production.

---

## 8. Known Limitations / Backlog

**Security & authorization**
- `question_banks` / `questions` / `question_options` are not scoped to assigned modules (any teacher sees every bank).
- Announcement `scope` / `target_entity_id` is stored but not enforced; any teacher can post or edit any announcement.
- `role_permissions` is not consulted by RLS.
- `account_status` (`suspended`, `archived`) is not checked in RLS.
- Admin policies are not tenant-scoped (only `profiles` is); the system assumes one university.
- `auth_is_student_enrolled_in_module` ignores the academic year, so past `enrolled` rows keep access.
- Students cannot read teacher profiles (needed to show instructor names); a public view is required.
- `feedback_release_policy` is stored but not enforced when students read answers/feedback.
- `verify_certificate_public` returns the recipient's full name (decision pending: mask it or keep it).

**Functional gaps**
- No ECTS engine: computing `module_grades.final_grade`, compensation, `semester_results` and deliberation decisions is not implemented.
- No RPC to finalize an attempt after manual grading (set `score`, `percentage`, `is_passed`, status `graded`).
- No scheduled job (e.g. `pg_cron`) to time out and auto-submit expired attempts.
- No RPC to generate access codes (hashing currently happens in the application or SQL).
- `audit_logs` is only fed by `redeem_access_code`; grade, role and certificate triggers are missing, and the table is not physically immutable.

**Performance & hygiene**
- Policies call `auth.uid()` directly; wrapping as `(select auth.uid())` improves performance at scale.
- Four redundant indexes (see section 3).
- `modules.code`, `profiles.student_id_number` are globally unique (not per university).
- Security-definer helpers live in `public` and are therefore callable through the REST API; they only return booleans or ids about the caller, but moving them to the `private` schema is recommended.
