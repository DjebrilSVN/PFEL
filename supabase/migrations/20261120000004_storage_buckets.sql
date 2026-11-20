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
CREATE POLICY "avatars_public_select" ON storage.objects
    FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "avatars_user_upload" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Course Thumbnails: Public read, teacher/admin upload
CREATE POLICY "thumbnails_public_select" ON storage.objects
    FOR SELECT USING (bucket_id = 'course-thumbnails');

CREATE POLICY "thumbnails_teacher_upload" ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'course-thumbnails' AND (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin')));

-- Lesson Documents: Private read for authenticated, teacher/admin upload
CREATE POLICY "documents_authenticated_read" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'lesson-documents');

CREATE POLICY "documents_teacher_upload" ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'lesson-documents' AND (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin')));

-- Lesson Videos: Private read for authenticated, teacher/admin upload
CREATE POLICY "videos_authenticated_read" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'lesson-videos');

CREATE POLICY "videos_teacher_upload" ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'lesson-videos' AND (public.auth_user_has_role('teacher') OR public.auth_user_has_role('admin')));

-- Student Submissions: Student upload to own folder, teacher/admin read all
CREATE POLICY "submissions_student_upload" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'student-submissions'
        AND auth.uid()::text = (storage.foldername(name))[2]
    );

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
CREATE POLICY "certificates_student_read" ON storage.objects
    FOR SELECT TO authenticated
    USING (
        bucket_id = 'official-certificates'
        AND (
            auth.uid()::text = (storage.foldername(name))[1]
            OR public.auth_user_has_role('admin')
        )
    );
