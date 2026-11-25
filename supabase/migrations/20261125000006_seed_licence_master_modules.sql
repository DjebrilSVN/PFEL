-- Seed 3 modules per stage & semester for Licence (L1-L3 -> Mohmoud Zennaki)
-- and 3 modules per stage & semester for Master (M1-M2 -> Dr. Bendahman Abdrahman).
-- No generic sections or lessons are created for these modules.
DO $$
DECLARE
    v_dept_id UUID;
    v_year_id UUID;
    v_sem_s1 UUID;
    v_sem_s2 UUID;
    v_zennaki_id UUID;
    v_bendahman_id UUID;
    v_mod_id UUID;
    rec RECORD;
BEGIN
    SELECT id INTO v_dept_id FROM public.departments ORDER BY created_at ASC LIMIT 1;
    SELECT id INTO v_year_id FROM public.academic_years ORDER BY is_current DESC, created_at ASC LIMIT 1;
    SELECT id INTO v_sem_s1 FROM public.semesters WHERE code ILIKE '%1%' OR name ILIKE '%1%' ORDER BY created_at ASC LIMIT 1;
    SELECT id INTO v_sem_s2 FROM public.semesters WHERE code ILIKE '%2%' OR name ILIKE '%2%' ORDER BY created_at ASC LIMIT 1;

    IF v_sem_s2 IS NULL THEN
        v_sem_s2 := v_sem_s1;
    END IF;

    SELECT id INTO v_zennaki_id FROM public.profiles WHERE id = '0f595f41-ae26-4927-9c52-47f30787d966' OR lower(email) = 'djebrilchennoufi2005@gmail.com' LIMIT 1;
    SELECT id INTO v_bendahman_id FROM public.profiles WHERE lower(email) = 'djebrilcoursera@gmail.com' LIMIT 1;

    IF v_dept_id IS NULL OR v_year_id IS NULL OR v_sem_s1 IS NULL THEN
        RETURN;
    END IF;

    FOR rec IN
        SELECT * FROM (VALUES
            -- Licence L1 S1 (Zennaki)
            ('INF-111', 'Algorithms & Programming I', 'S1', 4.0, 2.0, 'licence'),
            ('INF-112', 'Computer Architecture & Logic', 'S1', 4.0, 2.0, 'licence'),
            ('INF-113', 'Discrete Mathematics I', 'S1', 3.0, 1.5, 'licence'),
            -- Licence L1 S2 (Zennaki)
            ('INF-121', 'Algorithms & Programming II', 'S2', 4.0, 2.0, 'licence'),
            ('INF-122', 'Operating Systems Fundamentals', 'S2', 4.0, 2.0, 'licence'),
            ('INF-123', 'Linear Algebra & Analysis', 'S2', 3.0, 1.5, 'licence'),
            -- Licence L2 S1 (Zennaki)
            ('INF-211', 'Object-Oriented Programming', 'S1', 4.0, 2.0, 'licence'),
            ('INF-212', 'Computer Networks Basics', 'S1', 4.0, 2.0, 'licence'),
            ('INF-213', 'Information Systems Modeling', 'S1', 3.0, 1.5, 'licence'),
            -- Licence L2 S2 (Zennaki)
            ('INF-221', 'Web Application Development', 'S2', 4.0, 2.0, 'licence'),
            ('INF-222', 'Theory of Computation', 'S2', 4.0, 2.0, 'licence'),
            ('INF-223', 'Probability & Statistics', 'S2', 3.0, 1.5, 'licence'),
            -- Licence L3 S1 (Zennaki)
            ('SWE-201', 'Software Engineering & Architecture', 'S1', 3.0, 1.5, 'licence'),
            ('INF-311', 'Operating Systems & Concurrency', 'S1', 4.0, 2.0, 'licence'),
            ('INF-312', 'Compilers & Formal Languages', 'S1', 4.0, 2.0, 'licence'),
            -- Licence L3 S2 (Zennaki)
            ('CS-302', 'Database Management Systems', 'S2', 4.0, 2.0, 'licence'),
            ('INF-321', 'Artificial Intelligence Foundations', 'S2', 4.0, 2.0, 'licence'),
            ('INF-322', 'Mobile & Distributed Systems', 'S2', 3.0, 1.5, 'licence'),
            -- Master M1 S1 (Bendahman)
            ('MCS-411', 'Advanced Algorithms & Complexity', 'S1', 4.0, 2.0, 'master'),
            ('MCS-412', 'Machine Learning & Pattern Recognition', 'S1', 4.0, 2.0, 'master'),
            ('MCS-413', 'Advanced Database Architectures', 'S1', 4.0, 2.0, 'master'),
            -- Master M1 S2 (Bendahman)
            ('CS-405', 'Distributed Cloud Architectures', 'S2', 4.0, 2.0, 'master'),
            ('MCS-421', 'Deep Learning & Neural Networks', 'S2', 4.0, 2.0, 'master'),
            ('MCS-422', 'Network & Cloud Security', 'S2', 4.0, 2.0, 'master'),
            -- Master M2 S1 (Bendahman)
            ('MCS-511', 'Big Data & Stream Processing', 'S1', 4.0, 2.0, 'master'),
            ('MCS-512', 'Natural Language Processing', 'S1', 4.0, 2.0, 'master'),
            ('MCS-513', 'Research Methodology & Ethics', 'S1', 3.0, 1.5, 'master'),
            -- Master M2 S2 (Bendahman)
            ('MCS-521', 'Enterprise Microservices Engineering', 'S2', 4.0, 2.0, 'master'),
            ('MCS-522', 'Master Seminar & Scientific Writing', 'S2', 3.0, 1.5, 'master'),
            ('MCS-523', 'Master Thesis & Graduation Project', 'S2', 6.0, 3.0, 'master')
        ) AS t(code, name, sem, credits, coeff, stage)
    LOOP
        INSERT INTO public.modules (
            semester_id, department_id, name, code, credits, coefficient,
            passing_grade, is_compensable, has_elimination_mark, elimination_mark
        )
        VALUES (
            CASE WHEN rec.sem = 'S1' THEN v_sem_s1 ELSE v_sem_s2 END,
            v_dept_id,
            rec.name,
            rec.code,
            rec.credits,
            rec.coeff,
            10.00,
            true,
            true,
            5.00
        )
        ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
        RETURNING id INTO v_mod_id;

        IF v_mod_id IS NOT NULL THEN
            INSERT INTO public.courses (
                module_id, academic_year_id, title, slug, description, lead_teacher_id, status
            )
            VALUES (
                v_mod_id,
                v_year_id,
                rec.name,
                lower(rec.code),
                rec.name || ' curriculum unit.',
                CASE WHEN rec.stage = 'master' THEN COALESCE(v_bendahman_id, v_zennaki_id) ELSE v_zennaki_id END,
                'published'
            )
            ON CONFLICT (slug) DO UPDATE SET
                lead_teacher_id = COALESCE(EXCLUDED.lead_teacher_id, public.courses.lead_teacher_id);
        END IF;
    END LOOP;
END $$;
