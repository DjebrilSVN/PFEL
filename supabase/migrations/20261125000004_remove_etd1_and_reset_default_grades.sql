-- Completely remove the test student Etd1 (etd1@ddd.com) from the database
DELETE FROM public.student_course_enrollments
WHERE student_id = 'ddb0fd17-9320-4862-92d2-616f1ba4505a';

DELETE FROM public.student_enrollments
WHERE student_id = 'ddb0fd17-9320-4862-92d2-616f1ba4505a';

DELETE FROM public.module_grades
WHERE student_id = 'ddb0fd17-9320-4862-92d2-616f1ba4505a';

DELETE FROM public.profiles
WHERE id = 'ddb0fd17-9320-4862-92d2-616f1ba4505a'
   OR lower(email) = 'etd1@ddd.com';

DELETE FROM auth.users
WHERE id = 'ddb0fd17-9320-4862-92d2-616f1ba4505a'
   OR lower(email) = 'etd1@ddd.com';
