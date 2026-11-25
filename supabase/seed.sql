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
