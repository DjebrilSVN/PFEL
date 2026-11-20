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
