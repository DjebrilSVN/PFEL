-- Ensure authenticated admins and faculty can read directory profiles in Supabase
DROP POLICY IF EXISTS "profiles_read_directory" ON public.profiles;
CREATE POLICY "profiles_read_directory"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (
        public.auth_user_has_role('admin')
        OR public.auth_user_has_role('teacher')
        OR id = auth.uid()
        OR role = 'teacher'
    );
