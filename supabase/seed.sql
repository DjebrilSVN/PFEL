-- ==============================================================================
-- Development Seed Data
-- Platform: University E-Learning LMS (PFEL)
-- Context: Master 2 IAA / Higher Education Curriculum
-- ==============================================================================

-- 1. Seed Roles
INSERT INTO public.roles (id, name, description) VALUES
    ('11111111-1111-1111-1111-111111111111', 'student', 'Enrolled University Student'),
    ('22222222-2222-2222-2222-222222222222', 'teacher', 'Course Professor / Teaching Assistant'),
    ('33333333-3333-3333-3333-333333333333', 'admin', 'University Department Administrator'),
    ('44444444-4444-4444-4444-444444444444', 'super_admin', 'Institution Super Administrator')
ON CONFLICT (name) DO NOTHING;

-- 2. Seed University & Structure
INSERT INTO public.universities (id, name, code, grading_system) VALUES
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Université des Sciences et de la Technologie Houari Boumediene', 'USTHB', '20_point')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.faculties (id, university_id, name, code) VALUES
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Faculté d’Informatique', 'INFO')
ON CONFLICT (university_id, code) DO NOTHING;

INSERT INTO public.departments (id, faculty_id, name, code) VALUES
    ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Département d’Intelligence Artificielle', 'DIA')
ON CONFLICT (faculty_id, code) DO NOTHING;

INSERT INTO public.academic_programs (id, department_id, name, code, degree_type, duration_years, total_credits_required) VALUES
    ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Master en Informatique', 'MINF', 'master', 2, 120)
ON CONFLICT (department_id, code) DO NOTHING;

INSERT INTO public.specialties (id, academic_program_id, name, code) VALUES
    ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'Intelligence Artificielle et Applications', 'M2-IAA')
ON CONFLICT (academic_program_id, code) DO NOTHING;

INSERT INTO public.academic_years (id, university_id, label, start_date, end_date, is_current) VALUES
    ('ffffffff-ffff-ffff-ffff-ffffffffffff', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2026-2027', '2026-09-15', '2027-06-30', true)
ON CONFLICT (university_id, label) DO NOTHING;

INSERT INTO public.academic_levels (id, specialty_id, code, name, year_order) VALUES
    ('10101010-1010-1010-1010-101010101010', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'M2', 'Master 2ème Année', 2)
ON CONFLICT (specialty_id, code) DO NOTHING;

INSERT INTO public.semesters (id, academic_level_id, code, name, required_credits, is_grades_published) VALUES
    ('20202020-2020-2020-2020-202020202020', '10101010-1010-1010-1010-101010101010', 'S3', 'Semestre 3 (Enseignements)', 30, false),
    ('30303030-3030-3030-3030-303030303030', '10101010-1010-1010-1010-101010101010', 'S4', 'Semestre 4 (Stage & PFE)', 30, false)
ON CONFLICT (academic_level_id, code) DO NOTHING;

-- 3. Seed Modules
INSERT INTO public.modules (id, semester_id, department_id, name, code, credits, coefficient, passing_grade, is_compensable) VALUES
    ('40404040-4040-4040-4040-404040404040', '20202020-2020-2020-2020-202020202020', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Plateformes de Formation En Ligne (PFEL)', 'PFEL-501', 4.0, 2.0, 10.00, true),
    ('50505050-5050-5050-5050-505050505050', '20202020-2020-2020-2020-202020202020', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Apprentissage Profond & Vision', 'IAA-502', 6.0, 3.0, 10.00, true),
    ('60606060-6060-6060-6060-606060606060', '20202020-2020-2020-2020-202020202020', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Systèmes Distribués & Cloud Computing', 'SYS-503', 4.0, 2.0, 10.00, true)
ON CONFLICT (code) DO NOTHING;

-- 4. Seed Active Registration Access Key
INSERT INTO public.access_codes (
    id, code_hash, display_prefix, university_id, target_program_id, target_academic_year_id, assigned_role, max_uses, used_count, expires_at, status, created_by
) VALUES (
    '70707070-7070-7070-7070-707070707070',
    encode(digest('REG-2026-M2IAA-9F8K-4A2D', 'sha256'), 'hex'),
    'REG-2026-M2IAA-****',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'dddddddd-dddd-dddd-dddd-dddddddddddd',
    'ffffffff-ffff-ffff-ffff-ffffffffffff',
    'student',
    50,
    0,
    '2027-10-30 23:59:59Z',
    'active',
    '33333333-3333-3333-3333-333333333333'
) ON CONFLICT (code_hash) DO NOTHING;
