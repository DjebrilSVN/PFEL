# Database Architecture & PostgreSQL Specification

> **Document Version**: 1.0.0  
> **Status**: Ready for Architectural Review (Phase 0)  
> **Engine**: PostgreSQL 15+ (via Supabase)  
> **Project**: University E-Learning Management System (PFEL LMS)

---

## 1. Relational Model & Entity-Relationship Diagram

```mermaid
erDiagram
    UNIVERSITIES ||--o{ FACULTIES : contains
    FACULTIES ||--o{ DEPARTMENTS : contains
    DEPARTMENTS ||--o{ ACADEMIC_PROGRAMS : offers
    ACADEMIC_PROGRAMS ||--o{ ACADEMIC_LEVELS : structures
    ACADEMIC_LEVELS ||--o{ SEMESTERS : partitions
    SEMESTERS ||--o{ MODULES : includes
    MODULES ||--o{ COURSES : implements
    COURSES ||--o{ COURSE_SECTIONS : divides_into
    COURSE_SECTIONS ||--o{ LESSONS : contains
    LESSONS ||--o{ LESSON_RESOURCES : attaches
    LESSONS ||--o{ LESSON_PROGRESS : tracks

    USERS ||--|| PROFILES : has
    PROFILES ||--o{ USER_ROLES : assigned
    ROLES ||--o{ USER_ROLES : grants
    ROLES ||--o{ ROLE_PERMISSIONS : includes
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : defines

    PROFILES ||--o{ STUDENT_ENROLLMENTS : enrolls
    ACADEMIC_YEARS ||--o{ STUDENT_ENROLLMENTS : registers
    SPECIALTIES ||--o{ STUDENT_ENROLLMENTS : targets
    
    PROFILES ||--o{ TEACHER_ASSIGNMENTS : assigned_to
    MODULES ||--o{ TEACHER_ASSIGNMENTS : receives
    COURSES ||--o{ TEACHER_ASSIGNMENTS : allocates

    MODULES ||--o{ QUESTION_BANKS : owns
    QUESTION_BANKS ||--o{ QUESTIONS : contains
    QUESTIONS ||--o{ QUESTION_OPTIONS : provides
    
    COURSES ||--o{ ASSESSMENTS : conducts
    ASSESSMENTS ||--o{ ASSESSMENT_QUESTIONS : selects
    ASSESSMENTS ||--o{ ASSESSMENT_ATTEMPTS : takes
    PROFILES ||--o{ ASSESSMENT_ATTEMPTS : performs
    ASSESSMENT_ATTEMPTS ||--o{ STUDENT_ANSWERS : records

    MODULES ||--o{ MODULE_GRADES : evaluates
    PROFILES ||--o{ MODULE_GRADES : achieves
    SEMESTERS ||--o{ SEMESTER_RESULTS : summarizes
    PROFILES ||--o{ SEMESTER_RESULTS : obtains
    
    PROFILES ||--o{ CERTIFICATES : receives
    CERTIFICATE_TEMPLATES ||--o{ CERTIFICATES : formats
    UNIVERSITIES ||--o{ CERTIFICATES : certifies
```

---

## 2. Table Specifications by Domain

### 2.1 Identity, Access Control & Auditing

#### `profiles`
Central user profile extending `auth.users`.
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
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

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

#### `role_permissions`
- `role_id`: `UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE`
- `permission_id`: `UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE`
- `PRIMARY KEY (role_id, permission_id)`

#### `user_roles`
- `user_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `role_id`: `UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE`
- `PRIMARY KEY (user_id, role_id)`

#### `access_codes`
Cryptographically generated onboarding registration keys.
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `code_hash`: `TEXT NOT NULL UNIQUE` (Argon2 / SHA-256 digest of key)
- `display_prefix`: `TEXT NOT NULL` (e.g., `REG-M2IAA-****`)
- `university_id`: `UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE`
- `target_program_id`: `UUID NOT NULL REFERENCES academic_programs(id) ON DELETE CASCADE`
- `target_academic_year_id`: `UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE`
- `assigned_role`: `TEXT NOT NULL DEFAULT 'student' CHECK (assigned_role IN ('student', 'teacher'))`
- `max_uses`: `INTEGER NOT NULL DEFAULT 1 CHECK (max_uses >= 1)`
- `used_count`: `INTEGER NOT NULL DEFAULT 0 CHECK (used_count <= max_uses)`
- `expires_at`: `TIMESTAMPTZ NOT NULL`
- `status`: `TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'exhausted', 'revoked', 'expired'))`
- `created_by`: `UUID NOT NULL REFERENCES profiles(id)`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `access_code_redemptions`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `access_code_id`: `UUID NOT NULL REFERENCES access_codes(id) ON DELETE CASCADE`
- `user_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `redeemed_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `ip_address`: `INET`

#### `audit_logs`
Immutable tamper-evident record of sensitive actions.
- `id`: `BIGSERIAL PRIMARY KEY`
- `university_id`: `UUID NOT NULL REFERENCES universities(id)`
- `actor_id`: `UUID NOT NULL REFERENCES profiles(id)`
- `action`: `TEXT NOT NULL` (e.g., `GRADE_MODIFIED`, `ROLE_ESCALATED`, `CERTIFICATE_ISSUED`)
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
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `faculties`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `university_id`: `UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE`
- `name`: `TEXT NOT NULL`
- `code`: `TEXT NOT NULL`
- `dean_profile_id`: `UUID REFERENCES profiles(id) ON DELETE SET NULL`
- `UNIQUE (university_id, code)`

#### `departments`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `faculty_id`: `UUID NOT NULL REFERENCES faculties(id) ON DELETE CASCADE`
- `name`: `TEXT NOT NULL`
- `code`: `TEXT NOT NULL`
- `head_profile_id`: `UUID REFERENCES profiles(id) ON DELETE SET NULL`
- `UNIQUE (faculty_id, code)`

#### `academic_programs`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `department_id`: `UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE`
- `name`: `TEXT NOT NULL` (e.g., "Master en Informatique")
- `code`: `TEXT NOT NULL`
- `degree_type`: `TEXT NOT NULL CHECK (degree_type IN ('licence', 'master', 'doctorate', 'engineer'))`
- `duration_years`: `INTEGER NOT NULL DEFAULT 2 CHECK (duration_years >= 1)`
- `total_credits_required`: `INTEGER NOT NULL DEFAULT 120`
- `UNIQUE (department_id, code)`

#### `specialties`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `academic_program_id`: `UUID NOT NULL REFERENCES academic_programs(id) ON DELETE CASCADE`
- `name`: `TEXT NOT NULL` (e.g., "Intelligence Artificielle et Applications - IAA")
- `code`: `TEXT NOT NULL`
- `UNIQUE (academic_program_id, code)`

#### `academic_years`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `university_id`: `UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE`
- `label`: `TEXT NOT NULL` (e.g., "2026-2027")
- `start_date`: `DATE NOT NULL`
- `end_date`: `DATE NOT NULL`
- `is_current`: `BOOLEAN NOT NULL DEFAULT false`
- `CHECK (end_date > start_date)`
- `UNIQUE (university_id, label)`

#### `academic_levels`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `specialty_id`: `UUID NOT NULL REFERENCES specialties(id) ON DELETE CASCADE`
- `code`: `TEXT NOT NULL` (e.g., `M2`)
- `name`: `TEXT NOT NULL` (e.g., "Master 2ème Année")
- `year_order`: `INTEGER NOT NULL CHECK (year_order >= 1)`
- `UNIQUE (specialty_id, code)`

#### `semesters`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `academic_level_id`: `UUID NOT NULL REFERENCES academic_levels(id) ON DELETE CASCADE`
- `code`: `TEXT NOT NULL` (e.g., `S3`)
- `name`: `TEXT NOT NULL` (e.g., "Semestre 3")
- `start_date`: `DATE`
- `end_date`: `DATE`
- `required_credits`: `INTEGER NOT NULL DEFAULT 30`
- `is_grades_published`: `BOOLEAN NOT NULL DEFAULT false`

#### `modules`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `semester_id`: `UUID NOT NULL REFERENCES semesters(id) ON DELETE CASCADE`
- `department_id`: `UUID NOT NULL REFERENCES departments(id) ON DELETE RESTRICT`
- `name`: `TEXT NOT NULL` (e.g., "Plateformes de Formation En Ligne")
- `code`: `TEXT NOT NULL UNIQUE` (e.g., "PFEL-501")
- `credits`: `NUMERIC(4,1) NOT NULL CHECK (credits > 0)` (e.g. 4.0 ECTS)
- `coefficient`: `NUMERIC(3,1) NOT NULL CHECK (coefficient > 0)` (e.g. 2.0)
- `passing_grade`: `NUMERIC(4,2) NOT NULL DEFAULT 10.00 CHECK (passing_grade >= 0 AND passing_grade <= 20)`
- `is_compensable`: `BOOLEAN NOT NULL DEFAULT true`
- `has_elimination_mark`: `BOOLEAN NOT NULL DEFAULT true`
- `elimination_mark`: `NUMERIC(4,2) NOT NULL DEFAULT 5.00`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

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
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `teacher_id`: `UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `module_id`: `UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE`
- `academic_year_id`: `UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE`
- `role_in_module`: `TEXT NOT NULL DEFAULT 'coordinator' CHECK (role_in_module IN ('coordinator', 'lecturer', 'lab_instructor', 'teaching_assistant'))`
- `UNIQUE (teacher_id, module_id, academic_year_id, role_in_module)`

---

### 2.3 Courses, Educational Content & Progress

#### `courses`
The instructional syllabus and courseware for a module.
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
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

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
- `content_body`: `TEXT` (Rich-text markdown / HTML)
- `media_storage_path`: `TEXT` (Supabase storage path or external stream identifier)
- `media_duration_seconds`: `INTEGER`
- `document_page_count`: `INTEGER`
- `is_free_preview`: `BOOLEAN NOT NULL DEFAULT false`
- `is_published`: `BOOLEAN NOT NULL DEFAULT true`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `lesson_resources`
- `id`: `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `lesson_id`: `UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE`
- `title`: `TEXT NOT NULL`
- `file_storage_path`: `TEXT NOT NULL`
- `file_type`: `TEXT NOT NULL`
- `file_size_bytes`: `BIGINT NOT NULL`
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`

#### `lesson_progress`
Individual student tracking (learning engagement layer).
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
- `passing_score`: `NUMERIC(5,2) NOT NULL DEFAULT 50.00`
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
- `score`: `NUMERIC(5,2)`
- `percentage`: `NUMERIC(5,2)`
- `is_passed`: `BOOLEAN`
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
- `created_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `updated_at`: `TIMESTAMPTZ NOT NULL DEFAULT now()`
- `UNIQUE (attempt_id, question_id)`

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
- `final_grade`: `NUMERIC(4,2) NOT NULL CHECK (final_grade >= 0 AND final_grade <= 20)`
- `credits_earned`: `NUMERIC(4,1) NOT NULL DEFAULT 0.0`
- `validation_status`: `TEXT NOT NULL DEFAULT 'pending' CHECK (validation_status IN ('pending', 'validated', 'compensated', 'failed', 're_sit'))`
- `is_locked`: `BOOLEAN NOT NULL DEFAULT false`
- `approved_by`: `UUID REFERENCES profiles(id)`
- `approved_at`: `TIMESTAMPTZ`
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

```sql
-- Indexes for High-Traffic Foreign Keys and Filtering
CREATE INDEX idx_profiles_university ON profiles(university_id);
CREATE INDEX idx_student_enrollments_student ON student_enrollments(student_id, academic_year_id);
CREATE INDEX idx_teacher_assignments_teacher ON teacher_assignments(teacher_id, academic_year_id);
CREATE INDEX idx_modules_semester ON modules(semester_id);
CREATE INDEX idx_courses_module ON courses(module_id, academic_year_id);
CREATE INDEX idx_lessons_section ON lessons(section_id, order_index);
CREATE INDEX idx_lesson_progress_student ON lesson_progress(student_id, lesson_id);

-- Assessment Engine Performance Indexes
CREATE INDEX idx_assessment_attempts_student ON assessment_attempts(student_id, assessment_id);
CREATE INDEX idx_assessment_attempts_status ON assessment_attempts(status, server_expires_at);
CREATE INDEX idx_student_answers_attempt ON student_answers(attempt_id, question_id);

-- Grade & Certificate Fast Lookups
CREATE INDEX idx_module_grades_student ON module_grades(student_id, academic_year_id);
CREATE INDEX idx_semester_results_student ON semester_results(student_id, semester_id);
CREATE INDEX idx_certificates_verification_code ON certificates(verification_code);

-- Audit Trail Composite Index
CREATE INDEX idx_audit_logs_actor ON audit_logs(actor_id, created_at DESC);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
```

---

## 4. Row Level Security (RLS) Strategy & Principles

Every single table in the schema has `ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;`.

### Key Policies Overview

1. **`profiles`**:
   - `SELECT`: A user can read their own profile. Teachers can read profiles of students enrolled in their assigned modules. Administrators can read all profiles in their university.
   - `UPDATE`: A user can update their own non-sensitive fields (`avatar_url`, `phone`). Only administrators can update `account_status`, `student_id_number`, and roles.

2. **`courses` & `lessons`**:
   - `SELECT`: Published lessons can be read by students actively enrolled in the parent module. Teachers assigned to the course can read all states (draft/published). Admins can read all.
   - `INSERT / UPDATE / DELETE`: Only assigned teachers or administrators can modify courses and lessons.

3. **`questions` & `question_options`**:
   - `SELECT`: Question options where `is_correct = true` are **NEVER readable by students** via direct table queries. The assessment engine exposes question options with `is_correct` masked or projected out via secure database views/RPC functions. Teachers assigned to the module have full access.

4. **`assessment_attempts` & `student_answers`**:
   - `SELECT`: A student can read their own attempts and answers. Teachers can read answers for courses they teach.
   - `INSERT / UPDATE`: A student can only insert answers into an attempt that has `status = 'in_progress'` and `now() < server_expires_at`.

5. **`module_grades` & `semester_results`**:
   - `SELECT`: Students can read their own grades ONLY when `is_locked = true` and `is_grades_published = true` for the semester.
   - `INSERT / UPDATE`: Students have **zero write access**. Only authorized teachers can input continuous assessment grades; final approval is locked by administrators.

6. **`certificates`**:
   - `SELECT`: A student can read their own issued certificates. Public verification is handled through a `SECURITY DEFINER` function returning only minimal public metadata.
   - `INSERT / UPDATE`: Only authorized administrators can issue or revoke certificates.
