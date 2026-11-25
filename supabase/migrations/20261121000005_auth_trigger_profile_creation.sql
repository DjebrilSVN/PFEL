-- ==============================================================================
-- Migration 05: Supabase Auth Profile Auto-Provisioning & Public Discovery
-- Engine: PostgreSQL 15+ (Supabase)
-- ==============================================================================

-- 1. Automated Profile Creation Trigger on auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
    v_default_uni_id UUID;
    v_role_id UUID;
    v_role_name TEXT;
    v_full_name TEXT;
    v_first_name TEXT;
    v_last_name TEXT;
BEGIN
    -- Resolve default university
    SELECT id INTO v_default_uni_id FROM public.universities LIMIT 1;
    IF v_default_uni_id IS NULL THEN
        SELECT 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid INTO v_default_uni_id;
    END IF;

    -- Extract metadata or supply sensible defaults
    v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1));
    v_first_name := COALESCE(NEW.raw_user_meta_data->>'first_name', split_part(v_full_name, ' ', 1));
    v_last_name := COALESCE(NEW.raw_user_meta_data->>'last_name', substring(v_full_name from position(' ' in v_full_name) + 1));
    v_role_name := COALESCE(NEW.raw_user_meta_data->>'role', 'student');

    -- Insert profile
    INSERT INTO public.profiles (
        id,
        university_id,
        email,
        full_name,
        first_name,
        last_name,
        account_status
    ) VALUES (
        NEW.id,
        v_default_uni_id,
        NEW.email,
        v_full_name,
        v_first_name,
        v_last_name,
        'active'
    ) ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        updated_at = now();

    -- Assign role
    SELECT id INTO v_role_id FROM public.roles WHERE name = v_role_name;
    IF v_role_id IS NOT NULL THEN
        INSERT INTO public.user_roles (user_id, role_id)
        VALUES (NEW.id, v_role_id)
        ON CONFLICT (user_id, role_id) DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. Allow anonymous public reading of academic curricula (LMD degrees, semesters, modules)
DROP POLICY IF EXISTS "university_structure_read_public" ON public.universities;
CREATE POLICY "university_structure_read_public" ON public.universities FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "faculties_read_public" ON public.faculties;
CREATE POLICY "faculties_read_public" ON public.faculties FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "departments_read_public" ON public.departments;
CREATE POLICY "departments_read_public" ON public.departments FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "programs_read_public" ON public.academic_programs;
CREATE POLICY "programs_read_public" ON public.academic_programs FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "specialties_read_public" ON public.specialties;
CREATE POLICY "specialties_read_public" ON public.specialties FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "years_read_public" ON public.academic_years;
CREATE POLICY "years_read_public" ON public.academic_years FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "levels_read_public" ON public.academic_levels;
CREATE POLICY "levels_read_public" ON public.academic_levels FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "semesters_read_public" ON public.semesters;
CREATE POLICY "semesters_read_public" ON public.semesters FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "modules_read_public" ON public.modules;
CREATE POLICY "modules_read_public" ON public.modules FOR SELECT TO anon, authenticated USING (true);
