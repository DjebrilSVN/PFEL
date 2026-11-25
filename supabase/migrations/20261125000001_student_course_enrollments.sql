-- ==============================================================================
-- Student Course Enrollments Table & RLS Policies
-- Persists per-student enrollment in specific courses/modules in PostgreSQL
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.student_course_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    course_code TEXT,
    status TEXT NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'withdrawn')),
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (student_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_student_course_enrollments_student
    ON public.student_course_enrollments(student_id);

CREATE INDEX IF NOT EXISTS idx_student_course_enrollments_course
    ON public.student_course_enrollments(course_id);

ALTER TABLE public.student_course_enrollments ENABLE ROW LEVEL SECURITY;

-- Students can read, insert, update, and delete their own course enrollments
DROP POLICY IF EXISTS "student_manage_own_course_enrollments" ON public.student_course_enrollments;
CREATE POLICY "student_manage_own_course_enrollments"
    ON public.student_course_enrollments
    FOR ALL
    TO authenticated
    USING (student_id = auth.uid())
    WITH CHECK (student_id = auth.uid());

-- Teachers and Admins can view all course enrollments for rosters & deliberation
DROP POLICY IF EXISTS "teacher_admin_read_course_enrollments" ON public.student_course_enrollments;
CREATE POLICY "teacher_admin_read_course_enrollments"
    ON public.student_course_enrollments
    FOR SELECT
    TO authenticated
    USING (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));

-- Allow all authenticated users (including students) to read basic faculty/teacher profiles
-- so course instructor names resolve accurately from lead_teacher_id
DROP POLICY IF EXISTS "profiles_read_teachers_public" ON public.profiles;
CREATE POLICY "profiles_read_teachers_public"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (role = 'teacher');
