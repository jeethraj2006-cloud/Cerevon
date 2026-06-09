
-- Revoke EXECUTE on internal SECURITY DEFINER functions from public/anon/authenticated.
-- These are trigger/utility functions and should not be callable via PostgREST.
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_first_admin() FROM PUBLIC, anon, authenticated;

-- Tighten overly-permissive INSERT policies (replace WITH CHECK (true) with basic validation)
DROP POLICY IF EXISTS "Anyone can request appointment" ON public.appointments;
CREATE POLICY "Anyone can request appointment"
ON public.appointments
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(patient_name) BETWEEN 1 AND 200
  AND length(department) BETWEEN 1 AND 100
  AND appointment_date >= CURRENT_DATE
  AND (email IS NULL OR length(email) <= 320)
  AND (phone IS NULL OR length(phone) <= 40)
  AND (notes IS NULL OR length(notes) <= 2000)
  AND status = 'pending'
);

DROP POLICY IF EXISTS "Anyone can contact" ON public.contact_requests;
CREATE POLICY "Anyone can contact"
ON public.contact_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(name) BETWEEN 1 AND 200
  AND length(message) BETWEEN 1 AND 5000
  AND (email IS NULL OR length(email) <= 320)
  AND (phone IS NULL OR length(phone) <= 40)
  AND (subject IS NULL OR length(subject) <= 300)
  AND status = 'new'
);

DROP POLICY IF EXISTS "Anyone can ask a doctor" ON public.doctor_questions;
CREATE POLICY "Anyone can ask a doctor"
ON public.doctor_questions
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(patient_name) BETWEEN 1 AND 200
  AND length(email) BETWEEN 3 AND 320
  AND length(message) BETWEEN 1 AND 5000
  AND (phone IS NULL OR length(phone) <= 40)
  AND status = 'new'
  AND response IS NULL
);
