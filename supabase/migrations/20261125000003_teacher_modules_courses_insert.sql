-- Allow authenticated teachers and admins to create modules and courses
DROP POLICY IF EXISTS "modules_teacher_insert" ON public.modules;
CREATE POLICY "modules_teacher_insert" ON public.modules
    FOR INSERT TO authenticated
    WITH CHECK (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));

DROP POLICY IF EXISTS "courses_teacher_insert" ON public.courses;
CREATE POLICY "courses_teacher_insert" ON public.courses
    FOR INSERT TO authenticated
    WITH CHECK (
        lead_teacher_id = auth.uid()
        OR public.auth_user_has_role('teacher')
        OR public.auth_user_has_role('admin')
    );
