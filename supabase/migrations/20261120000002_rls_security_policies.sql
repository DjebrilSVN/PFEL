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

