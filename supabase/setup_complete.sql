-- ==============================================================================
-- PRISTINE RESET: Drop and recreate public schema with standard Supabase grants
-- ==============================================================================
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;

-- ==============================================================================
-- Migration 01: Core University LMS Relational Schema
-- Engine: PostgreSQL 15+ (Supabase)
-- Standard: LMD / ECTS Higher Education Progression Model
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. Identity, Roles & Permissions
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.universities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    logo_url TEXT,
    official_seal_url TEXT,
    country TEXT NOT NULL DEFAULT 'DZ',
    grading_system TEXT NOT NULL DEFAULT '20_point' CHECK (grading_system IN ('20_point', '4_gpa', 'percentage', 'ects_letter')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    university_id UUID NOT NULL REFERENCES public.universities(id) ON DELETE RESTRICT,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    avatar_url TEXT,
    student_id_number TEXT UNIQUE, -- e.g. matricule
    phone TEXT,
    account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('pending', 'active', 'suspended', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE CHECK (name IN ('student', 'teacher', 'admin', 'super_admin')),
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
    role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS public.user_roles (
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id BIGSERIAL PRIMARY KEY,
    university_id UUID NOT NULL REFERENCES public.universities(id),
    actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==============================================================================
-- 3. University Academic Hierarchy
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.faculties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    university_id UUID NOT NULL REFERENCES public.universities(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    dean_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (university_id, code)
);

CREATE TABLE IF NOT EXISTS public.departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    faculty_id UUID NOT NULL REFERENCES public.faculties(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    head_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (faculty_id, code)
);

CREATE TABLE IF NOT EXISTS public.academic_programs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    degree_type TEXT NOT NULL CHECK (degree_type IN ('licence', 'master', 'doctorate', 'engineer')),
    duration_years INTEGER NOT NULL DEFAULT 2 CHECK (duration_years >= 1),
    total_credits_required INTEGER NOT NULL DEFAULT 120,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (department_id, code)
);

CREATE TABLE IF NOT EXISTS public.specialties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    academic_program_id UUID NOT NULL REFERENCES public.academic_programs(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (academic_program_id, code)
);

CREATE TABLE IF NOT EXISTS public.academic_years (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    university_id UUID NOT NULL REFERENCES public.universities(id) ON DELETE CASCADE,
    label TEXT NOT NULL, -- e.g. "2026-2027"
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_current BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (end_date > start_date),
    UNIQUE (university_id, label)
);

CREATE TABLE IF NOT EXISTS public.academic_levels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    specialty_id UUID NOT NULL REFERENCES public.specialties(id) ON DELETE CASCADE,
    code TEXT NOT NULL, -- e.g. "M2"
    name TEXT NOT NULL, -- "Master 2"
    year_order INTEGER NOT NULL CHECK (year_order >= 1),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (specialty_id, code)
);

CREATE TABLE IF NOT EXISTS public.semesters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    academic_level_id UUID NOT NULL REFERENCES public.academic_levels(id) ON DELETE CASCADE,
    code TEXT NOT NULL, -- e.g. "S3"
    name TEXT NOT NULL,
    start_date DATE,
    end_date DATE,
    required_credits INTEGER NOT NULL DEFAULT 30,
    is_grades_published BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (academic_level_id, code)
);

CREATE TABLE IF NOT EXISTS public.modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    semester_id UUID NOT NULL REFERENCES public.semesters(id) ON DELETE CASCADE,
    department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE, -- e.g. "PFEL-501"
    credits NUMERIC(4,1) NOT NULL CHECK (credits > 0),
    coefficient NUMERIC(3,1) NOT NULL CHECK (coefficient > 0),
    passing_grade NUMERIC(4,2) NOT NULL DEFAULT 10.00 CHECK (passing_grade >= 0 AND passing_grade <= 20),
    is_compensable BOOLEAN NOT NULL DEFAULT true,
    has_elimination_mark BOOLEAN NOT NULL DEFAULT true,
    elimination_mark NUMERIC(4,2) NOT NULL DEFAULT 5.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.module_prerequisites (
    module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
    prerequisite_module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE RESTRICT,
    min_grade NUMERIC(4,2) NOT NULL DEFAULT 10.00,
    PRIMARY KEY (module_id, prerequisite_module_id)
);

CREATE TABLE IF NOT EXISTS public.student_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    specialty_id UUID NOT NULL REFERENCES public.specialties(id) ON DELETE RESTRICT,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE RESTRICT,
    academic_level_id UUID NOT NULL REFERENCES public.academic_levels(id) ON DELETE RESTRICT,
    status TEXT NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'completed', 'repeated', 'withdrawn', 'suspended')),
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (student_id, academic_year_id)
);

CREATE TABLE IF NOT EXISTS public.teacher_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    role_in_module TEXT NOT NULL DEFAULT 'coordinator' CHECK (role_in_module IN ('coordinator', 'lecturer', 'lab_instructor', 'teaching_assistant')),
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (teacher_id, module_id, academic_year_id, role_in_module)
);

-- ==============================================================================
-- 4. Registration Access Keys
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.access_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code_hash TEXT NOT NULL UNIQUE,
    display_prefix TEXT NOT NULL,
    university_id UUID NOT NULL REFERENCES public.universities(id) ON DELETE CASCADE,
    target_program_id UUID NOT NULL REFERENCES public.academic_programs(id) ON DELETE CASCADE,
    target_academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    assigned_role TEXT NOT NULL DEFAULT 'student' CHECK (assigned_role IN ('student', 'teacher')),
    max_uses INTEGER NOT NULL DEFAULT 1 CHECK (max_uses >= 1),
    used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count <= max_uses),
    expires_at TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'exhausted', 'revoked', 'expired')),
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.access_code_redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    access_code_id UUID NOT NULL REFERENCES public.access_codes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    redeemed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ip_address INET
);

-- ==============================================================================
-- 5. Courses, Chapters, Lessons & Learning Progress
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE RESTRICT,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE RESTRICT,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    thumbnail_url TEXT,
    lead_teacher_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'published', 'archived')),
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.course_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    order_index INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES public.course_sections(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('video', 'pdf', 'slide', 'rich_text', 'interactive', 'exercise')),
    order_index INTEGER NOT NULL DEFAULT 1,
    content_body TEXT,
    media_storage_path TEXT,
    media_duration_seconds INTEGER,
    document_page_count INTEGER,
    is_free_preview BOOLEAN NOT NULL DEFAULT false,
    is_published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lesson_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    file_storage_path TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lesson_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
    is_completed BOOLEAN NOT NULL DEFAULT false,
    last_position_seconds INTEGER DEFAULT 0,
    last_page_read INTEGER DEFAULT 1,
    total_time_spent_seconds INTEGER DEFAULT 0,
    completed_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (student_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS public.bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
    title TEXT,
    note TEXT,
    timestamp_or_page INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==============================================================================
-- 6. Question Banks, Assessments & Examination Engine
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.question_banks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_bank_id UUID NOT NULL REFERENCES public.question_banks(id) ON DELETE CASCADE,
    prompt TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('single_choice', 'multiple_choice', 'true_false', 'short_answer', 'long_answer', 'numeric', 'matching', 'code')),
    points NUMERIC(4,2) NOT NULL DEFAULT 1.00 CHECK (points > 0),
    difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    explanation TEXT,
    attachment_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.question_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT false,
    explanation TEXT,
    order_index INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS public.assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('quiz', 'exam', 'assignment')),
    academic_category TEXT NOT NULL CHECK (academic_category IN ('continuous_assessment', 'final_exam', 're_sit_exam', 'lab_evaluation')),
    weight_percentage NUMERIC(5,2) NOT NULL CHECK (weight_percentage >= 0 AND weight_percentage <= 100),
    duration_minutes INTEGER CHECK (duration_minutes IS NULL OR duration_minutes > 0),
    max_attempts INTEGER NOT NULL DEFAULT 1 CHECK (max_attempts >= 1),
    passing_score NUMERIC(5,2) NOT NULL DEFAULT 50.00,
    start_window TIMESTAMPTZ,
    end_window TIMESTAMPTZ,
    randomize_questions BOOLEAN NOT NULL DEFAULT true,
    randomize_options BOOLEAN NOT NULL DEFAULT true,
    feedback_release_policy TEXT NOT NULL DEFAULT 'after_grading' CHECK (feedback_release_policy IN ('instant', 'after_deadline', 'after_grading', 'never')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'in_progress', 'concluded', 'graded')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.assessment_questions (
    assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE RESTRICT,
    points_override NUMERIC(4,2),
    order_index INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (assessment_id, question_id)
);

CREATE TABLE IF NOT EXISTS public.assessment_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    attempt_number INTEGER NOT NULL DEFAULT 1,
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    server_expires_at TIMESTAMPTZ NOT NULL,
    submitted_at TIMESTAMPTZ,
    score NUMERIC(5,2),
    percentage NUMERIC(5,2),
    is_passed BOOLEAN,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'timed_out', 'graded', 'voided')),
    UNIQUE (assessment_id, student_id, attempt_number)
);

CREATE TABLE IF NOT EXISTS public.student_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID NOT NULL REFERENCES public.assessment_attempts(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE RESTRICT,
    selected_option_ids UUID[],
    text_response TEXT,
    file_submission_path TEXT,
    marks_awarded NUMERIC(4,2),
    is_graded BOOLEAN NOT NULL DEFAULT false,
    grader_id UUID REFERENCES public.profiles(id),
    grader_feedback TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (attempt_id, question_id)
);

-- ==============================================================================
-- 7. Academic Records, Grades, Transcripts & Certificates
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.module_grades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE RESTRICT,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE RESTRICT,
    continuous_assessment_grade NUMERIC(4,2) CHECK (continuous_assessment_grade >= 0 AND continuous_assessment_grade <= 20),
    exam_grade NUMERIC(4,2) CHECK (exam_grade >= 0 AND exam_grade <= 20),
    re_sit_grade NUMERIC(4,2) CHECK (re_sit_grade >= 0 AND re_sit_grade <= 20),
    final_grade NUMERIC(4,2) NOT NULL CHECK (final_grade >= 0 AND final_grade <= 20),
    credits_earned NUMERIC(4,1) NOT NULL DEFAULT 0.0,
    validation_status TEXT NOT NULL DEFAULT 'pending' CHECK (validation_status IN ('pending', 'validated', 'compensated', 'failed', 're_sit')),
    is_locked BOOLEAN NOT NULL DEFAULT false,
    approved_by UUID REFERENCES public.profiles(id),
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (student_id, module_id, academic_year_id)
);

CREATE TABLE IF NOT EXISTS public.semester_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    semester_id UUID NOT NULL REFERENCES public.semesters(id) ON DELETE RESTRICT,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE RESTRICT,
    weighted_average NUMERIC(4,2) NOT NULL CHECK (weighted_average >= 0 AND weighted_average <= 20),
    total_credits_earned NUMERIC(4,1) NOT NULL DEFAULT 0.0,
    is_validated BOOLEAN NOT NULL DEFAULT false,
    decision TEXT NOT NULL DEFAULT 'pending' CHECK (decision IN ('pending', 'admitted', 'admitted_with_debts', 'failed', 're_sit')),
    deliberation_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (student_id, semester_id, academic_year_id)
);

CREATE TABLE IF NOT EXISTS public.certificate_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    university_id UUID NOT NULL REFERENCES public.universities(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('degree', 'transcript', 'course_completion', 'honor_roll')),
    html_template TEXT NOT NULL,
    signatory_title_1 TEXT NOT NULL,
    signatory_title_2 TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    university_id UUID NOT NULL REFERENCES public.universities(id) ON DELETE RESTRICT,
    template_id UUID NOT NULL REFERENCES public.certificate_templates(id) ON DELETE RESTRICT,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    certificate_number TEXT NOT NULL UNIQUE,
    verification_code TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    degree_specialty TEXT NOT NULL,
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    pdf_storage_path TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'issued' CHECK (status IN ('draft', 'approved', 'issued', 'revoked')),
    revocation_reason TEXT,
    issued_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==============================================================================
-- 8. Announcements & Notifications
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    university_id UUID NOT NULL REFERENCES public.universities(id) ON DELETE CASCADE,
    author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    scope TEXT NOT NULL CHECK (scope IN ('university', 'faculty', 'department', 'specialty', 'module', 'course')),
    target_entity_id UUID,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    is_pinned BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('exam_due', 'grade_published', 'announcement', 'certificate_ready', 'enrollment')),
    action_url TEXT,
    is_read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==============================================================================
-- 9. Composite Performance Indexes
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_university ON public.profiles(university_id);
CREATE INDEX IF NOT EXISTS idx_student_enrollments_student ON public.student_enrollments(student_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_teacher_assignments_teacher ON public.teacher_assignments(teacher_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_modules_semester ON public.modules(semester_id);
CREATE INDEX IF NOT EXISTS idx_courses_module ON public.courses(module_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_lessons_section ON public.lessons(section_id, order_index);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_student ON public.lesson_progress(student_id, lesson_id);
CREATE INDEX IF NOT EXISTS idx_assessment_attempts_student ON public.assessment_attempts(student_id, assessment_id);
CREATE INDEX IF NOT EXISTS idx_assessment_attempts_status ON public.assessment_attempts(status, server_expires_at);
CREATE INDEX IF NOT EXISTS idx_student_answers_attempt ON public.student_answers(attempt_id, question_id);
CREATE INDEX IF NOT EXISTS idx_module_grades_student ON public.module_grades(student_id, academic_year_id);
CREATE INDEX IF NOT EXISTS idx_semester_results_student ON public.semester_results(student_id, semester_id);
CREATE INDEX IF NOT EXISTS idx_certificates_verification_code ON public.certificates(verification_code);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
-- ==============================================================================
-- Migration 02: Row Level Security (RLS) Policies
-- Engine: PostgreSQL 15+ (Supabase)
-- Enforces: Zero-trust database authorization for Student, Teacher & Admin
-- ==============================================================================

-- 1. Enable RLS Across All Tables
ALTER TABLE public.universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.faculties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.specialties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.module_prerequisites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_assignments ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.access_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_code_redemptions ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.question_banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_answers ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.module_grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semester_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- ==============================================================================
-- 2. Helper Security Functions (SECURITY DEFINER)
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.auth_user_has_role(p_role TEXT)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid()
      AND (r.name = p_role OR r.name = 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.auth_is_teacher_assigned_to_module(p_module_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.teacher_assignments ta
    WHERE ta.teacher_id = auth.uid()
      AND ta.module_id = p_module_id
  );
$$;

CREATE OR REPLACE FUNCTION public.auth_is_student_enrolled_in_module(p_module_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.modules m
    JOIN public.semesters s ON s.id = m.semester_id
    JOIN public.academic_levels al ON al.id = s.academic_level_id
    JOIN public.student_enrollments se ON se.academic_level_id = al.id
    WHERE m.id = p_module_id
      AND se.student_id = auth.uid()
      AND se.status = 'enrolled'
  );
$$;

-- ==============================================================================
-- 3. Profiles Policies
-- ==============================================================================

DROP POLICY IF EXISTS "profiles_select_policy" ON public.profiles;
CREATE POLICY "profiles_select_policy" ON public.profiles
    FOR SELECT TO authenticated
    USING (
        id = auth.uid()
        OR public.auth_user_has_role('admin')
        OR public.auth_user_has_role('teacher')
    );

DROP POLICY IF EXISTS "profiles_update_policy" ON public.profiles;
CREATE POLICY "profiles_update_policy" ON public.profiles
    FOR UPDATE TO authenticated
    USING (
        id = auth.uid()
        OR public.auth_user_has_role('admin')
    )
    WITH CHECK (
        id = auth.uid()
        OR public.auth_user_has_role('admin')
    );

-- ==============================================================================
-- 4. University Structure Policies
-- ==============================================================================

DROP POLICY IF EXISTS "university_structure_read_public" ON public.universities;
CREATE POLICY "university_structure_read_public" ON public.universities FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "faculties_read_public" ON public.faculties;
CREATE POLICY "faculties_read_public" ON public.faculties FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "departments_read_public" ON public.departments;
CREATE POLICY "departments_read_public" ON public.departments FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "programs_read_public" ON public.academic_programs;
CREATE POLICY "programs_read_public" ON public.academic_programs FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "specialties_read_public" ON public.specialties;
CREATE POLICY "specialties_read_public" ON public.specialties FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "years_read_public" ON public.academic_years;
CREATE POLICY "years_read_public" ON public.academic_years FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "levels_read_public" ON public.academic_levels;
CREATE POLICY "levels_read_public" ON public.academic_levels FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "semesters_read_public" ON public.semesters;
CREATE POLICY "semesters_read_public" ON public.semesters FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "modules_read_public" ON public.modules;
CREATE POLICY "modules_read_public" ON public.modules FOR SELECT TO authenticated USING (true);

-- Admin CRUD on Academic Hierarchy
DROP POLICY IF EXISTS "admin_crud_universities" ON public.universities;
CREATE POLICY "admin_crud_universities" ON public.universities FOR ALL TO authenticated USING (public.auth_user_has_role('admin'));
DROP POLICY IF EXISTS "admin_crud_faculties" ON public.faculties;
CREATE POLICY "admin_crud_faculties" ON public.faculties FOR ALL TO authenticated USING (public.auth_user_has_role('admin'));
DROP POLICY IF EXISTS "admin_crud_departments" ON public.departments;
CREATE POLICY "admin_crud_departments" ON public.departments FOR ALL TO authenticated USING (public.auth_user_has_role('admin'));
DROP POLICY IF EXISTS "admin_crud_programs" ON public.academic_programs;
CREATE POLICY "admin_crud_programs" ON public.academic_programs FOR ALL TO authenticated USING (public.auth_user_has_role('admin'));
DROP POLICY IF EXISTS "admin_crud_specialties" ON public.specialties;
CREATE POLICY "admin_crud_specialties" ON public.specialties FOR ALL TO authenticated USING (public.auth_user_has_role('admin'));
DROP POLICY IF EXISTS "admin_crud_years" ON public.academic_years;
CREATE POLICY "admin_crud_years" ON public.academic_years FOR ALL TO authenticated USING (public.auth_user_has_role('admin'));
DROP POLICY IF EXISTS "admin_crud_levels" ON public.academic_levels;
CREATE POLICY "admin_crud_levels" ON public.academic_levels FOR ALL TO authenticated USING (public.auth_user_has_role('admin'));
DROP POLICY IF EXISTS "admin_crud_semesters" ON public.semesters;
CREATE POLICY "admin_crud_semesters" ON public.semesters FOR ALL TO authenticated USING (public.auth_user_has_role('admin'));
DROP POLICY IF EXISTS "admin_crud_modules" ON public.modules;
CREATE POLICY "admin_crud_modules" ON public.modules FOR ALL TO authenticated USING (public.auth_user_has_role('admin'));
DROP POLICY IF EXISTS "admin_crud_enrollments" ON public.student_enrollments;
CREATE POLICY "admin_crud_enrollments" ON public.student_enrollments FOR ALL TO authenticated USING (public.auth_user_has_role('admin'));
DROP POLICY IF EXISTS "admin_crud_assignments" ON public.teacher_assignments;
CREATE POLICY "admin_crud_assignments" ON public.teacher_assignments FOR ALL TO authenticated USING (public.auth_user_has_role('admin'));

-- Student & Teacher read access to enrollments
DROP POLICY IF EXISTS "student_read_own_enrollment" ON public.student_enrollments;
CREATE POLICY "student_read_own_enrollment" ON public.student_enrollments FOR SELECT TO authenticated USING (student_id = auth.uid());
DROP POLICY IF EXISTS "teacher_read_own_assignment" ON public.teacher_assignments;
CREATE POLICY "teacher_read_own_assignment" ON public.teacher_assignments FOR SELECT TO authenticated USING (teacher_id = auth.uid());

-- ==============================================================================
-- 5. Courses & Content Policies
-- ==============================================================================

DROP POLICY IF EXISTS "courses_select_policy" ON public.courses;
CREATE POLICY "courses_select_policy" ON public.courses
    FOR SELECT TO authenticated
    USING (
        status = 'published'
        OR lead_teacher_id = auth.uid()
        OR public.auth_user_has_role('admin')
    );

DROP POLICY IF EXISTS "courses_teacher_crud" ON public.courses;
CREATE POLICY "courses_teacher_crud" ON public.courses
    FOR ALL TO authenticated
    USING (
        lead_teacher_id = auth.uid()
        OR public.auth_user_has_role('admin')
    );

DROP POLICY IF EXISTS "sections_select" ON public.course_sections;
CREATE POLICY "sections_select" ON public.course_sections FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "sections_manage" ON public.course_sections;
CREATE POLICY "sections_manage" ON public.course_sections FOR ALL TO authenticated USING (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "lessons_select" ON public.lessons;
CREATE POLICY "lessons_select" ON public.lessons FOR SELECT TO authenticated USING (is_published = true OR public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));
DROP POLICY IF EXISTS "lessons_manage" ON public.lessons;
CREATE POLICY "lessons_manage" ON public.lessons FOR ALL TO authenticated USING (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "resources_select" ON public.lesson_resources;
CREATE POLICY "resources_select" ON public.lesson_resources FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "resources_manage" ON public.lesson_resources;
CREATE POLICY "resources_manage" ON public.lesson_resources FOR ALL TO authenticated USING (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));

-- Student progress is strictly owned by student
DROP POLICY IF EXISTS "progress_own_select" ON public.lesson_progress;
CREATE POLICY "progress_own_select" ON public.lesson_progress FOR SELECT TO authenticated USING (student_id = auth.uid() OR public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));
DROP POLICY IF EXISTS "progress_own_upsert" ON public.lesson_progress;
CREATE POLICY "progress_own_upsert" ON public.lesson_progress FOR ALL TO authenticated USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "bookmarks_own" ON public.bookmarks;
CREATE POLICY "bookmarks_own" ON public.bookmarks FOR ALL TO authenticated USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());

-- ==============================================================================
-- 6. Question Banks & Examination Policies
-- ==============================================================================

DROP POLICY IF EXISTS "question_banks_access" ON public.question_banks;
CREATE POLICY "question_banks_access" ON public.question_banks FOR ALL TO authenticated
    USING (created_by = auth.uid() OR public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "questions_access" ON public.questions;
CREATE POLICY "questions_access" ON public.questions FOR ALL TO authenticated
    USING (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "question_options_teacher_access" ON public.question_options;
CREATE POLICY "question_options_teacher_access" ON public.question_options FOR ALL TO authenticated
    USING (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "assessments_select" ON public.assessments;
CREATE POLICY "assessments_select" ON public.assessments FOR SELECT TO authenticated
    USING (status = 'published' OR public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "assessments_manage" ON public.assessments;
CREATE POLICY "assessments_manage" ON public.assessments FOR ALL TO authenticated
    USING (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "attempts_student_access" ON public.assessment_attempts;
CREATE POLICY "attempts_student_access" ON public.assessment_attempts FOR SELECT TO authenticated
    USING (student_id = auth.uid() OR public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "student_answers_access" ON public.student_answers;
CREATE POLICY "student_answers_access" ON public.student_answers FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.assessment_attempts a
            WHERE a.id = student_answers.attempt_id
              AND (a.student_id = auth.uid() OR public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'))
        )
    );

DROP POLICY IF EXISTS "student_answers_insert_update" ON public.student_answers;
CREATE POLICY "student_answers_insert_update" ON public.student_answers FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.assessment_attempts a
            WHERE a.id = student_answers.attempt_id
              AND a.student_id = auth.uid()
              AND a.status = 'in_progress'
              AND now() <= a.server_expires_at
        )
    );

-- ==============================================================================
-- 7. Academic Records, Grades & Certificates Policies
-- ==============================================================================

-- Students can ONLY view grades if locked/published
DROP POLICY IF EXISTS "module_grades_student_select" ON public.module_grades;
CREATE POLICY "module_grades_student_select" ON public.module_grades FOR SELECT TO authenticated
    USING (
        (student_id = auth.uid() AND is_locked = true)
        OR public.auth_user_has_role('teacher')
        OR public.auth_user_has_role('admin')
    );

DROP POLICY IF EXISTS "module_grades_teacher_admin_update" ON public.module_grades;
CREATE POLICY "module_grades_teacher_admin_update" ON public.module_grades FOR ALL TO authenticated
    USING (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "semester_results_select" ON public.semester_results;
CREATE POLICY "semester_results_select" ON public.semester_results FOR SELECT TO authenticated
    USING (
        student_id = auth.uid()
        OR public.auth_user_has_role('admin')
        OR public.auth_user_has_role('teacher')
    );

DROP POLICY IF EXISTS "semester_results_admin_manage" ON public.semester_results;
CREATE POLICY "semester_results_admin_manage" ON public.semester_results FOR ALL TO authenticated
    USING (public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "certificates_student_select" ON public.certificates;
CREATE POLICY "certificates_student_select" ON public.certificates FOR SELECT TO authenticated
    USING (student_id = auth.uid() OR public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "certificates_admin_manage" ON public.certificates;
CREATE POLICY "certificates_admin_manage" ON public.certificates FOR ALL TO authenticated
    USING (public.auth_user_has_role('admin'));

-- ==============================================================================
-- 8. Access Codes & Auditing Policies
-- ==============================================================================

-- Access codes are strictly manageable by Administrators
DROP POLICY IF EXISTS "access_codes_admin_only" ON public.access_codes;
CREATE POLICY "access_codes_admin_only" ON public.access_codes FOR ALL TO authenticated
    USING (public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "audit_logs_admin_read" ON public.audit_logs;
CREATE POLICY "audit_logs_admin_read" ON public.audit_logs FOR SELECT TO authenticated
    USING (public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "notifications_own" ON public.notifications;
CREATE POLICY "notifications_own" ON public.notifications FOR ALL TO authenticated
    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "announcements_read" ON public.announcements;
CREATE POLICY "announcements_read" ON public.announcements FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "announcements_manage" ON public.announcements;
CREATE POLICY "announcements_manage" ON public.announcements FOR ALL TO authenticated
    USING (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));

-- ==============================================================================
-- Migration 03: Transactional Academic RPC Procedures
-- Engine: PostgreSQL 15+ (Supabase)
-- Enforces: Server-clock examination integrity, Atomic access key redemption,
--           ECTS calculation rules, and Public certificate verification
-- ==============================================================================

-- 1. Redeem Access Code (Atomic Student Onboarding)
CREATE OR REPLACE FUNCTION public.redeem_access_code(p_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID;
    v_code_row public.access_codes%ROWTYPE;
    v_program_name TEXT;
    v_year_label TEXT;
    v_level_id UUID;
    v_specialty_id UUID;
    v_role_id UUID;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
    END IF;

    -- Look up access code with lock
    SELECT * INTO v_code_row
    FROM public.access_codes
    WHERE (code_hash = encode(digest(p_code, 'sha256'), 'hex') OR code_hash = p_code)
      AND status = 'active'
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Invalid or inactive registration access code.' USING ERRCODE = 'P0002';
    END IF;

    IF v_code_row.expires_at < now() THEN
        UPDATE public.access_codes SET status = 'expired' WHERE id = v_code_row.id;
        RAISE EXCEPTION 'This registration access code has expired.' USING ERRCODE = '22007';
    END IF;

    IF v_code_row.used_count >= v_code_row.max_uses THEN
        UPDATE public.access_codes SET status = 'exhausted' WHERE id = v_code_row.id;
        RAISE EXCEPTION 'This registration access code has reached its usage limit.' USING ERRCODE = '23514';
    END IF;

    -- Resolve program and year details
    SELECT name INTO v_program_name FROM public.academic_programs WHERE id = v_code_row.target_program_id;
    SELECT label INTO v_year_label FROM public.academic_years WHERE id = v_code_row.target_academic_year_id;
    
    SELECT id INTO v_specialty_id FROM public.specialties WHERE academic_program_id = v_code_row.target_program_id LIMIT 1;
    SELECT id INTO v_level_id FROM public.academic_levels WHERE specialty_id = v_specialty_id ORDER BY year_order DESC LIMIT 1;

    -- Assign role
    SELECT id INTO v_role_id FROM public.roles WHERE name = v_code_row.assigned_role;
    IF v_role_id IS NOT NULL THEN
        INSERT INTO public.user_roles (user_id, role_id)
        VALUES (v_user_id, v_role_id)
        ON CONFLICT DO NOTHING;
    END IF;

    -- Enroll student
    IF v_specialty_id IS NOT NULL AND v_level_id IS NOT NULL THEN
        INSERT INTO public.student_enrollments (student_id, specialty_id, academic_year_id, academic_level_id, status)
        VALUES (v_user_id, v_specialty_id, v_code_row.target_academic_year_id, v_level_id, 'enrolled')
        ON CONFLICT (student_id, academic_year_id) DO UPDATE SET status = 'enrolled';
    END IF;

    -- Increment usage
    UPDATE public.access_codes
    SET used_count = used_count + 1,
        status = CASE WHEN used_count + 1 >= max_uses THEN 'exhausted' ELSE 'active' END
    WHERE id = v_code_row.id;

    -- Record redemption audit
    INSERT INTO public.access_code_redemptions (access_code_id, user_id, redeemed_at)
    VALUES (v_code_row.id, v_user_id, now());

    RETURN jsonb_build_object(
        'success', true,
        'program', v_program_name,
        'academic_year', v_year_label,
        'role', v_code_row.assigned_role
    );
END;
$$;

-- 2. Start Assessment Attempt (Authoritative Server Clock)
CREATE OR REPLACE FUNCTION public.start_assessment_attempt(p_assessment_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID;
    v_assessment public.assessments%ROWTYPE;
    v_attempt_count INTEGER;
    v_attempt_id UUID;
    v_server_expires_at TIMESTAMPTZ;
    v_questions JSONB;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
    END IF;

    SELECT * INTO v_assessment FROM public.assessments WHERE id = p_assessment_id AND status = 'published';
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Assessment not found or not published.' USING ERRCODE = 'P0002';
    END IF;

    -- Check attempt limit
    SELECT count(*) INTO v_attempt_count
    FROM public.assessment_attempts
    WHERE assessment_id = p_assessment_id AND student_id = v_user_id;

    IF v_attempt_count >= v_assessment.max_attempts THEN
        RAISE EXCEPTION 'Maximum attempts limit reached for this assessment.' USING ERRCODE = '23514';
    END IF;

    -- Calculate server-enforced deadline
    v_server_expires_at := now() + (COALESCE(v_assessment.duration_minutes, 60) * INTERVAL '1 minute');

    -- Create attempt record
    INSERT INTO public.assessment_attempts (
        assessment_id, student_id, attempt_number, started_at, server_expires_at, status
    ) VALUES (
        p_assessment_id, v_user_id, v_attempt_count + 1, now(), v_server_expires_at, 'in_progress'
    ) RETURNING id INTO v_attempt_id;

    -- Fetch masked questions (Stripping is_correct flags)
    SELECT jsonb_agg(
        jsonb_build_object(
            'id', q.id,
            'prompt', q.prompt,
            'type', q.type,
            'points', COALESCE(aq.points_override, q.points),
            'order_index', aq.order_index,
            'options', (
                SELECT jsonb_agg(
                    jsonb_build_object(
                        'id', qo.id,
                        'text', qo.option_text,
                        'order_index', qo.order_index
                    ) ORDER BY CASE WHEN v_assessment.randomize_options THEN random() ELSE qo.order_index END
                )
                FROM public.question_options qo
                WHERE qo.question_id = q.id
            )
        ) ORDER BY CASE WHEN v_assessment.randomize_questions THEN random() ELSE aq.order_index END
    ) INTO v_questions
    FROM public.assessment_questions aq
    JOIN public.questions q ON q.id = aq.question_id
    WHERE aq.assessment_id = p_assessment_id;

    RETURN jsonb_build_object(
        'attempt_id', v_attempt_id,
        'started_at', now(),
        'server_expires_at', v_server_expires_at,
        'duration_minutes', v_assessment.duration_minutes,
        'questions', COALESCE(v_questions, '[]'::jsonb)
    );
END;
$$;

-- 3. Save Assessment Answer (Autosave with Server Clock Verification)
CREATE OR REPLACE FUNCTION public.save_assessment_answer(
    p_attempt_id UUID,
    p_question_id UUID,
    p_selected_option_ids UUID[] DEFAULT NULL,
    p_text_response TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_attempt public.assessment_attempts%ROWTYPE;
BEGIN
    SELECT * INTO v_attempt
    FROM public.assessment_attempts
    WHERE id = p_attempt_id AND student_id = auth.uid()
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Assessment attempt not found.' USING ERRCODE = 'P0002';
    END IF;

    IF v_attempt.status != 'in_progress' THEN
        RAISE EXCEPTION 'This attempt has already been submitted or closed.' USING ERRCODE = '23514';
    END IF;

    IF now() > v_attempt.server_expires_at THEN
        UPDATE public.assessment_attempts SET status = 'timed_out' WHERE id = p_attempt_id;
        RAISE EXCEPTION 'Assessment time expired.' USING ERRCODE = '22007';
    END IF;

    INSERT INTO public.student_answers (
        attempt_id, question_id, selected_option_ids, text_response, updated_at
    ) VALUES (
        p_attempt_id, p_question_id, p_selected_option_ids, p_text_response, now()
    )
    ON CONFLICT (attempt_id, question_id)
    DO UPDATE SET
        selected_option_ids = EXCLUDED.selected_option_ids,
        text_response = EXCLUDED.text_response,
        updated_at = now();

    RETURN jsonb_build_object('success', true, 'saved_at', now());
END;
$$;

-- 4. Submit Assessment Attempt
CREATE OR REPLACE FUNCTION public.submit_assessment_attempt(p_attempt_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_attempt public.assessment_attempts%ROWTYPE;
    v_auto_score NUMERIC(5,2) := 0.0;
    v_total_points NUMERIC(5,2) := 0.0;
    v_rec RECORD;
BEGIN
    SELECT * INTO v_attempt
    FROM public.assessment_attempts
    WHERE id = p_attempt_id AND student_id = auth.uid()
    FOR UPDATE;

    IF NOT FOUND OR v_attempt.status != 'in_progress' THEN
        RAISE EXCEPTION 'Attempt not in progress or unauthorized.' USING ERRCODE = '23514';
    END IF;

    -- Auto-grade single-choice and true-false questions
    FOR v_rec IN
        SELECT sa.id AS answer_id, q.type, q.points, sa.selected_option_ids,
               (SELECT array_agg(qo.id) FROM public.question_options qo WHERE qo.question_id = q.id AND qo.is_correct = true) as correct_ids
        FROM public.student_answers sa
        JOIN public.questions q ON q.id = sa.question_id
        WHERE sa.attempt_id = p_attempt_id
    LOOP
        v_total_points := v_total_points + v_rec.points;
        IF v_rec.type IN ('single_choice', 'true_false') THEN
            IF v_rec.selected_option_ids = v_rec.correct_ids THEN
                UPDATE public.student_answers
                SET marks_awarded = v_rec.points, is_graded = true
                WHERE id = v_rec.answer_id;
                v_auto_score := v_auto_score + v_rec.points;
            ELSE
                UPDATE public.student_answers
                SET marks_awarded = 0.0, is_graded = true
                WHERE id = v_rec.answer_id;
            END IF;
        END IF;
    END LOOP;

    UPDATE public.assessment_attempts
    SET status = 'submitted',
        submitted_at = now(),
        score = v_auto_score
    WHERE id = p_attempt_id;

    RETURN jsonb_build_object(
        'success', true,
        'attempt_id', p_attempt_id,
        'auto_score', v_auto_score,
        'submitted_at', now()
    );
END;
$$;

-- 5. Public Certificate Verification (Zero PII Leakage)
CREATE OR REPLACE FUNCTION public.verify_certificate_public(p_code TEXT)
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT jsonb_build_object(
        'is_valid', (c.status = 'issued'),
        'certificate_number', c.certificate_number,
        'recipient_name', p.full_name,
        'degree_title', c.title,
        'specialty', c.degree_specialty,
        'issue_date', c.issue_date,
        'institution', u.name,
        'status', c.status
    )
    FROM public.certificates c
    JOIN public.profiles p ON p.id = c.student_id
    JOIN public.universities u ON u.id = c.university_id
    WHERE c.verification_code = p_code;
$$;
-- ==============================================================================
-- Migration 04: Storage Buckets & Access Policies
-- Engine: Supabase Storage (PostgreSQL storage schema)
-- ==============================================================================

-- 1. Create Buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
    ('avatars', 'avatars', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
    ('course-thumbnails', 'course-thumbnails', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
    ('lesson-documents', 'lesson-documents', false, 104857600, ARRAY['application/pdf', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/zip']),
    ('lesson-videos', 'lesson-videos', false, 524288000, ARRAY['video/mp4', 'video/webm', 'video/quicktime']),
    ('student-submissions', 'student-submissions', false, 52428800, ARRAY['application/pdf', 'application/zip', 'text/plain']),
    ('official-certificates', 'official-certificates', false, 10485760, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Storage Objects RLS Policies

-- Avatars: Public read, user upload own
DROP POLICY IF EXISTS "avatars_public_select" ON storage.objects;
CREATE POLICY "avatars_public_select" ON storage.objects
    FOR SELECT USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_user_upload" ON storage.objects;
CREATE POLICY "avatars_user_upload" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Course Thumbnails: Public read, teacher/admin upload
DROP POLICY IF EXISTS "thumbnails_public_select" ON storage.objects;
CREATE POLICY "thumbnails_public_select" ON storage.objects
    FOR SELECT USING (bucket_id = 'course-thumbnails');

DROP POLICY IF EXISTS "thumbnails_teacher_upload" ON storage.objects;
CREATE POLICY "thumbnails_teacher_upload" ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'course-thumbnails' AND (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin')));

-- Lesson Documents: Private read for authenticated, teacher/admin upload
DROP POLICY IF EXISTS "documents_authenticated_read" ON storage.objects;
CREATE POLICY "documents_authenticated_read" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'lesson-documents');

DROP POLICY IF EXISTS "documents_teacher_upload" ON storage.objects;
CREATE POLICY "documents_teacher_upload" ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'lesson-documents' AND (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin')));

-- Lesson Videos: Private read for authenticated, teacher/admin upload
DROP POLICY IF EXISTS "videos_authenticated_read" ON storage.objects;
CREATE POLICY "videos_authenticated_read" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'lesson-videos');

DROP POLICY IF EXISTS "videos_teacher_upload" ON storage.objects;
CREATE POLICY "videos_teacher_upload" ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'lesson-videos' AND (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin')));

-- Student Submissions: Student upload to own folder, teacher/admin read all
DROP POLICY IF EXISTS "submissions_student_upload" ON storage.objects;
CREATE POLICY "submissions_student_upload" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'student-submissions'
        AND auth.uid()::text = (storage.foldername(name))[2]
    );

DROP POLICY IF EXISTS "submissions_access" ON storage.objects;
CREATE POLICY "submissions_access" ON storage.objects
    FOR SELECT TO authenticated
    USING (
        bucket_id = 'student-submissions'
        AND (
            auth.uid()::text = (storage.foldername(name))[2]
            OR public.auth_user_has_role('teacher')
            OR public.auth_user_has_role('admin')
        )
    );

-- Official Certificates: Only admin/service_role upload, student read own
DROP POLICY IF EXISTS "certificates_student_read" ON storage.objects;
CREATE POLICY "certificates_student_read" ON storage.objects
    FOR SELECT TO authenticated
    USING (
        bucket_id = 'official-certificates'
        AND (
            auth.uid()::text = (storage.foldername(name))[1]
            OR public.auth_user_has_role('admin')
        )
    );

-- ==============================================================================
-- Development Seed Data
-- Platform: University E-Learning LMS
-- ==============================================================================

-- 1. Seed Roles
INSERT INTO public.roles (id, name, description) VALUES
    ('11111111-1111-1111-1111-111111111111', 'student', 'Enrolled University Student'),
    ('22222222-2222-2222-2222-222222222222', 'teacher', 'Course Professor / Teaching Assistant'),
    ('33333333-3333-3333-3333-333333333333', 'admin', 'University Department Administrator'),
    ('44444444-4444-4444-4444-444444444444', 'super_admin', 'Institution Super Administrator')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description;

-- 2. Seed University & Structure
INSERT INTO public.universities (id, name, code, grading_system) VALUES
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Metropolitan University of Technology', 'MUT', '20_point')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    code = EXCLUDED.code,
    grading_system = EXCLUDED.grading_system;

INSERT INTO public.faculties (id, university_id, name, code) VALUES
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Faculty of Engineering & Technology', 'ENG')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    code = EXCLUDED.code;

INSERT INTO public.departments (id, faculty_id, name, code) VALUES
    ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Department of Computer Science', 'CS')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    code = EXCLUDED.code;

INSERT INTO public.academic_programs (id, department_id, name, code, degree_type, duration_years, total_credits_required) VALUES
    ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Master in Computer Science', 'M-CS', 'master', 2, 120),
    ('dddddddd-dddd-dddd-dddd-ddddddddddd2', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Licence in Computer Science', 'L-CS', 'licence', 3, 180)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    code = EXCLUDED.code,
    degree_type = EXCLUDED.degree_type;

INSERT INTO public.specialties (id, academic_program_id, name, code) VALUES
    ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'Artificial Intelligence & Data Systems', 'M-AI'),
    ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee2', 'dddddddd-dddd-dddd-dddd-ddddddddddd2', 'Computer Science & Software Foundations', 'L-INFO')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    code = EXCLUDED.code;

INSERT INTO public.academic_years (id, university_id, label, start_date, end_date, is_current) VALUES
    ('ffffffff-ffff-ffff-ffff-ffffffffffff', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2025-2026', '2025-09-15', '2026-06-30', true)
ON CONFLICT (id) DO UPDATE SET
    label = EXCLUDED.label,
    is_current = EXCLUDED.is_current;

INSERT INTO public.academic_levels (id, specialty_id, code, name, year_order) VALUES
    ('10101010-1010-1010-1010-101010101011', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee2', 'L1', 'Licence 1ère Année', 1),
    ('10101010-1010-1010-1010-101010101012', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee2', 'L2', 'Licence 2ème Année', 2),
    ('10101010-1010-1010-1010-101010101013', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee2', 'L3', 'Licence 3ème Année', 3),
    ('10101010-1010-1010-1010-101010101014', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'M1', 'Master 1ère Année', 1),
    ('10101010-1010-1010-1010-101010101015', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'M2', 'Master 2ème Année', 2)
ON CONFLICT (id) DO UPDATE SET
    code = EXCLUDED.code,
    name = EXCLUDED.name,
    year_order = EXCLUDED.year_order;

INSERT INTO public.semesters (id, academic_level_id, code, name, required_credits, is_grades_published) VALUES
    ('20202020-2020-2020-2020-202020202011', '10101010-1010-1010-1010-101010101013', 'S1', 'Semestre 1 (Automne)', 30, false),
    ('20202020-2020-2020-2020-202020202012', '10101010-1010-1010-1010-101010101013', 'S2', 'Semestre 2 (Printemps)', 30, false),
    ('20202020-2020-2020-2020-202020202013', '10101010-1010-1010-1010-101010101014', 'S1', 'Semestre 1 (Master Core)', 30, false),
    ('20202020-2020-2020-2020-202020202014', '10101010-1010-1010-1010-101010101014', 'S2', 'Semestre 2 (Master Adv)', 30, false)
ON CONFLICT (id) DO UPDATE SET
    code = EXCLUDED.code,
    name = EXCLUDED.name;

-- 3. Seed Modules
INSERT INTO public.modules (id, semester_id, department_id, name, code, credits, coefficient, passing_grade, is_compensable) VALUES
    ('40404040-4040-4040-4040-404040404040', '20202020-2020-2020-2020-202020202012', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Database Management Systems', 'CS-302', 4.0, 2.0, 10.00, true),
    ('50505050-5050-5050-5050-505050505050', '20202020-2020-2020-2020-202020202014', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Distributed Cloud Architectures', 'CS-405', 4.0, 2.0, 10.00, true),
    ('60606060-6060-6060-6060-606060606060', '20202020-2020-2020-2020-202020202011', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Software Engineering & Architecture', 'SWE-201', 3.0, 1.5, 10.00, true)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    code = EXCLUDED.code,
    credits = EXCLUDED.credits;

-- 4. Seed Active Registration Access Key (System Bootstrap: created_by is NULL)
INSERT INTO public.access_codes (
    id, code_hash, display_prefix, university_id, target_program_id, target_academic_year_id, assigned_role, max_uses, used_count, expires_at, status, created_by
) VALUES (
    '70707070-7070-7070-7070-707070707070',
    encode(digest('REG-2026-CS-SPRING-KEY', 'sha256'), 'hex'),
    'REG-2026-CS-****',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'dddddddd-dddd-dddd-dddd-dddddddddddd',
    'ffffffff-ffff-ffff-ffff-ffffffffffff',
    'student',
    50,
    0,
    '2027-10-30 23:59:59Z',
    'active',
    NULL
) ON CONFLICT (id) DO UPDATE SET
    code_hash = EXCLUDED.code_hash,
    display_prefix = EXCLUDED.display_prefix,
    status = EXCLUDED.status;
