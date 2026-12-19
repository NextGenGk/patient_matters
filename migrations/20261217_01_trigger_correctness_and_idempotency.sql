-- ============================================================================
-- Migration: 20261217_01_trigger_correctness_and_idempotency.sql
-- Phase 2: Trigger & Financial Correctness (PROPOSED — DO NOT AUTO-RUN ON PROD)
--
-- Scope:
--   1. Fix update_doctor_patient_relationship() idempotency, reassignment, and DELETE handling
--   2. Fix sync_clinic_doctor_count() to update both OLD and NEW clinic_id
--   3. Fix refresh_doctor_rating() to handle reassignment, deletes, and skip no-op updates
--   4. Fix sync_treated_patients() and update_appointment_aggregates() for reassignment/DELETE
--   5. Harden generate_token_number() with transaction-scoped advisory lock
--   6. Harden auto_generate_receipt() idempotency (explicit transaction_id conflict target)
--   7. Reconcile drifted doctor_patient_relationships counts from appointments
--
-- Rollback:
--   Restore prior function definitions from backups/schema_ydilthpjeaprjbfnmxvy_20261217.sql
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Recompute helper + trigger for doctor_patient_relationships
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public._recompute_doctor_patient_relationship(p_did uuid, p_pid uuid)
RETURNS void
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
    v_first_date date;
    v_last_date date;
    v_total integer;
BEGIN
    IF p_did IS NULL OR p_pid IS NULL THEN
        RETURN;
    END IF;

    PERFORM pg_advisory_xact_lock(hashtext('rel:' || p_did::text || ':' || p_pid::text));

    SELECT MIN(scheduled_date),
           MAX(scheduled_date),
           COUNT(*)::integer
      INTO v_first_date, v_last_date, v_total
      FROM public.appointments
     WHERE did = p_did
       AND pid = p_pid
       AND status <> 'cancelled';

    IF v_total > 0 THEN
        INSERT INTO public.doctor_patient_relationships (
            did, pid, first_appointment_date, last_appointment_date, total_appointments, relationship_status
        )
        VALUES (p_did, p_pid, v_first_date, v_last_date, v_total, 'active')
        ON CONFLICT (did, pid) DO UPDATE
        SET first_appointment_date = EXCLUDED.first_appointment_date,
            last_appointment_date  = EXCLUDED.last_appointment_date,
            total_appointments     = EXCLUDED.total_appointments,
            relationship_status    = 'active',
            updated_at             = CURRENT_TIMESTAMP;
    ELSE
        UPDATE public.doctor_patient_relationships
           SET total_appointments  = 0,
               relationship_status = 'inactive',
               updated_at          = CURRENT_TIMESTAMP
         WHERE did = p_did
           AND pid = p_pid;
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_doctor_patient_relationship()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        PERFORM public._recompute_doctor_patient_relationship(NEW.did, NEW.pid);
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        PERFORM public._recompute_doctor_patient_relationship(OLD.did, OLD.pid);
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.did IS NOT DISTINCT FROM NEW.did
           AND OLD.pid IS NOT DISTINCT FROM NEW.pid
           AND OLD.status IS NOT DISTINCT FROM NEW.status
           AND OLD.scheduled_date IS NOT DISTINCT FROM NEW.scheduled_date THEN
            RETURN NEW;
        END IF;

        IF OLD.did IS DISTINCT FROM NEW.did OR OLD.pid IS DISTINCT FROM NEW.pid THEN
            PERFORM public._recompute_doctor_patient_relationship(OLD.did, OLD.pid);
        END IF;
        PERFORM public._recompute_doctor_patient_relationship(NEW.did, NEW.pid);
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trigger_update_relationship ON public.appointments;
CREATE TRIGGER trigger_update_relationship
    AFTER INSERT OR DELETE OR UPDATE OF did, pid, status, scheduled_date
    ON public.appointments
    FOR EACH ROW
    EXECUTE FUNCTION public.update_doctor_patient_relationship();

-- ----------------------------------------------------------------------------
-- 2. Fix sync_clinic_doctor_count() for clinic_id moves, INSERT, DELETE
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sync_clinic_doctor_count()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
    IF TG_OP IN ('UPDATE', 'DELETE') AND OLD.clinic_id IS NOT NULL THEN
        IF TG_OP = 'DELETE' OR OLD.clinic_id IS DISTINCT FROM NEW.clinic_id THEN
            UPDATE public.clinics
               SET total_doctors = (
                   SELECT COUNT(*) FROM public.doctors WHERE clinic_id = OLD.clinic_id
               )
             WHERE clinic_id = OLD.clinic_id;
        END IF;
    END IF;

    IF TG_OP IN ('INSERT', 'UPDATE') AND NEW.clinic_id IS NOT NULL THEN
        UPDATE public.clinics
           SET total_doctors = (
               SELECT COUNT(*) FROM public.doctors WHERE clinic_id = NEW.clinic_id
           )
         WHERE clinic_id = NEW.clinic_id;
    END IF;

    RETURN COALESCE(NEW, OLD);
END;
$$;

-- ----------------------------------------------------------------------------
-- 3. Fix refresh_doctor_rating() for reassignment, delete, and no-op updates
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.refresh_doctor_rating()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
    IF TG_OP = 'UPDATE'
       AND OLD.did IS NOT DISTINCT FROM NEW.did
       AND OLD.rating IS NOT DISTINCT FROM NEW.rating
       AND OLD.is_published IS NOT DISTINCT FROM NEW.is_published THEN
        RETURN NULL;
    END IF;

    IF TG_OP IN ('UPDATE', 'DELETE') AND OLD.did IS NOT NULL THEN
        IF TG_OP = 'DELETE' OR OLD.did IS DISTINCT FROM NEW.did THEN
            UPDATE public.doctors d
               SET avg_rating = (
                       SELECT ROUND(AVG(r.rating)::numeric, 2)
                       FROM public.reviews r
                       WHERE r.did = OLD.did AND r.is_published = true
                   ),
                   total_reviews = (
                       SELECT COUNT(*)
                       FROM public.reviews r
                       WHERE r.did = OLD.did AND r.is_published = true
                   )
             WHERE d.did = OLD.did;
        END IF;
    END IF;

    IF TG_OP IN ('INSERT', 'UPDATE') AND NEW.did IS NOT NULL THEN
        UPDATE public.doctors d
           SET avg_rating = (
                   SELECT ROUND(AVG(r.rating)::numeric, 2)
                   FROM public.reviews r
                   WHERE r.did = NEW.did AND r.is_published = true
               ),
               total_reviews = (
                   SELECT COUNT(*)
                   FROM public.reviews r
                   WHERE r.did = NEW.did AND r.is_published = true
               )
         WHERE d.did = NEW.did;
    END IF;

    RETURN NULL;
END;
$$;

-- ----------------------------------------------------------------------------
-- 4. Fix sync_treated_patients() & update_appointment_aggregates()
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sync_treated_patients()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
    v_did uuid;
    v_pid uuid;
BEGIN
    IF TG_OP = 'UPDATE'
       AND OLD.did IS NOT DISTINCT FROM NEW.did
       AND OLD.pid IS NOT DISTINCT FROM NEW.pid
       AND OLD.status IS NOT DISTINCT FROM NEW.status THEN
        RETURN NEW;
    END IF;

    FOR v_did IN
        SELECT DISTINCT x FROM (VALUES (CASE WHEN TG_OP IN ('UPDATE','DELETE') THEN OLD.did END),
                                      (CASE WHEN TG_OP IN ('INSERT','UPDATE') THEN NEW.did END)) t(x)
        WHERE x IS NOT NULL
    LOOP
        UPDATE public.doctors
           SET treated_patient_uids = COALESCE((
               SELECT ARRAY_AGG(DISTINCT u.uid)
               FROM public.appointments a
               JOIN public.patients p ON p.pid = a.pid
               JOIN public.users u ON u.uid = p.uid
               WHERE a.did = v_did AND a.status <> 'cancelled'
           ), '{}')
         WHERE did = v_did;
    END LOOP;

    FOR v_pid IN
        SELECT DISTINCT x FROM (VALUES (CASE WHEN TG_OP IN ('UPDATE','DELETE') THEN OLD.pid END),
                                      (CASE WHEN TG_OP IN ('INSERT','UPDATE') THEN NEW.pid END)) t(x)
        WHERE x IS NOT NULL
    LOOP
        UPDATE public.patients
           SET connected_doctor_uids = COALESCE((
               SELECT ARRAY_AGG(DISTINCT u.uid)
               FROM public.appointments a
               JOIN public.doctors d ON d.did = a.did
               JOIN public.users u ON u.uid = d.uid
               WHERE a.pid = v_pid AND a.status <> 'cancelled'
           ), '{}')
         WHERE pid = v_pid;
    END LOOP;

    RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_treated_patients ON public.appointments;
CREATE TRIGGER trg_sync_treated_patients
    AFTER INSERT OR DELETE OR UPDATE OF status, pid, did
    ON public.appointments
    FOR EACH ROW
    EXECUTE FUNCTION public.sync_treated_patients();

CREATE OR REPLACE FUNCTION public.update_appointment_aggregates()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
    v_pid uuid;
    v_did uuid;
BEGIN
    IF TG_OP = 'UPDATE'
       AND OLD.did IS NOT DISTINCT FROM NEW.did
       AND OLD.pid IS NOT DISTINCT FROM NEW.pid
       AND OLD.status IS NOT DISTINCT FROM NEW.status
       AND OLD.scheduled_date IS NOT DISTINCT FROM NEW.scheduled_date THEN
        RETURN NEW;
    END IF;

    FOR v_pid IN
        SELECT DISTINCT x FROM (VALUES (CASE WHEN TG_OP IN ('UPDATE','DELETE') THEN OLD.pid END),
                                      (CASE WHEN TG_OP IN ('INSERT','UPDATE') THEN NEW.pid END)) t(x)
        WHERE x IS NOT NULL
    LOOP
        UPDATE public.patients
           SET total_appointments_count = (SELECT COUNT(*) FROM public.appointments WHERE pid = v_pid),
               last_appointment_date    = (SELECT MAX(scheduled_date) FROM public.appointments WHERE pid = v_pid AND status = 'completed')
         WHERE pid = v_pid;
    END LOOP;

    FOR v_did IN
        SELECT DISTINCT x FROM (VALUES (CASE WHEN TG_OP IN ('UPDATE','DELETE') THEN OLD.did END),
                                      (CASE WHEN TG_OP IN ('INSERT','UPDATE') THEN NEW.did END)) t(x)
        WHERE x IS NOT NULL
    LOOP
        UPDATE public.doctors
           SET total_consultations = (SELECT COUNT(*) FROM public.appointments WHERE did = v_did AND status = 'completed')
         WHERE did = v_did;
    END LOOP;

    RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_update_appointment_aggregates ON public.appointments;
CREATE TRIGGER trg_update_appointment_aggregates
    AFTER INSERT OR DELETE OR UPDATE OF status, pid, did, scheduled_date
    ON public.appointments
    FOR EACH ROW
    EXECUTE FUNCTION public.update_appointment_aggregates();

-- ----------------------------------------------------------------------------
-- 5. Concurrency-safe offline token allocation
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.generate_token_number()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
    next_token integer;
BEGIN
    IF NEW.mode IN ('offline', 'in_person') AND NEW.token_number IS NULL THEN
        PERFORM pg_advisory_xact_lock(
            hashtext('token:' || NEW.did::text || ':' || NEW.scheduled_date::text)
        );

        SELECT COALESCE(MAX(token_number), 0) + 1
          INTO next_token
          FROM public.appointments
         WHERE did = NEW.did
           AND scheduled_date = NEW.scheduled_date
           AND mode IN ('offline', 'in_person');

        NEW.token_number := next_token;
        NEW.queue_position := next_token;
    END IF;

    RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 6. Receipt idempotency: unique constraint + explicit conflict target
--    (Preflight: verified 0 duplicate transaction_id rows in production)
-- ----------------------------------------------------------------------------
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'public.receipts'::regclass
          AND conname = 'receipts_transaction_id_key'
    ) THEN
        ALTER TABLE public.receipts
            ADD CONSTRAINT receipts_transaction_id_key UNIQUE (transaction_id);
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.auto_generate_receipt()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
    v_patient_name text;
    v_doctor_name text;
BEGIN
    SELECT u.name INTO v_patient_name
      FROM public.patients p JOIN public.users u ON u.uid = p.uid
     WHERE p.pid = NEW.pid;

    SELECT u.name INTO v_doctor_name
      FROM public.doctors d JOIN public.users u ON u.uid = d.uid
     WHERE d.did = NEW.did;

    INSERT INTO public.receipts (
        transaction_id, receipt_date, pid, did, patient_name, doctor_name,
        consultation_fee, tax_amount, discount_amount, total_amount, payment_method, razorpay_payment_id
    )
    VALUES (
        NEW.transaction_id, CURRENT_DATE, NEW.pid, NEW.did,
        COALESCE(v_patient_name, 'Patient'), COALESCE(v_doctor_name, 'Doctor'),
        COALESCE(NEW.doctor_net_amount, NEW.amount), 0, 0, NEW.amount,
        NEW.payment_method, NEW.razorpay_payment_id
    )
    ON CONFLICT (transaction_id) DO NOTHING;

    RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 7. Reconcile historical doctor_patient_relationships drift
-- ----------------------------------------------------------------------------
UPDATE public.doctor_patient_relationships r
   SET total_appointments     = COALESCE(a.cnt, 0),
       first_appointment_date = COALESCE(a.first_dt, r.first_appointment_date),
       last_appointment_date  = COALESCE(a.last_dt, r.last_appointment_date),
       relationship_status    = CASE WHEN COALESCE(a.cnt, 0) > 0 THEN 'active' ELSE 'inactive' END,
       updated_at             = CURRENT_TIMESTAMP
  FROM (
      SELECT did, pid,
             COUNT(*)::integer AS cnt,
             MIN(scheduled_date) AS first_dt,
             MAX(scheduled_date) AS last_dt
        FROM public.appointments
       WHERE status <> 'cancelled'
       GROUP BY did, pid
  ) a
 WHERE r.did = a.did AND r.pid = a.pid
   AND (r.total_appointments IS DISTINCT FROM a.cnt
        OR r.first_appointment_date IS DISTINCT FROM a.first_dt
        OR r.last_appointment_date IS DISTINCT FROM a.last_dt);

UPDATE public.doctor_patient_relationships r
   SET total_appointments  = 0,
       relationship_status = 'inactive',
       updated_at          = CURRENT_TIMESTAMP
 WHERE NOT EXISTS (
     SELECT 1 FROM public.appointments a
      WHERE a.did = r.did AND a.pid = r.pid AND a.status <> 'cancelled'
 )
   AND r.total_appointments <> 0;

COMMIT;
