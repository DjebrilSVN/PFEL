-- Allow teachers and admins to insert notifications for enrolled students
DROP POLICY IF EXISTS "notifications_teacher_insert" ON public.notifications;
CREATE POLICY "notifications_teacher_insert" ON public.notifications
    FOR INSERT TO authenticated
    WITH CHECK (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin'));
