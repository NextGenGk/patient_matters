-- ============================================================================
-- Migration: 20261217_02_adherence_and_mv_optimization.sql
-- Phase 3: Adherence Generation & Asynchronous Materialized View Refresh
-- (PROPOSED — DO NOT AUTO-RUN ON PROD)
--
-- Goals:
--   1. Convert auto_create_adherence_records() from nested WHILE/FOREACH loops
--      into a single set-based INSERT INTO medication_adherence.
--   2. Remove synchronous blocking REFRESH MATERIALIZED VIEW inside
--      refresh_adherence_summary() (and its silent EXCEPTION fallback).
--   3. Replace with debounced dirty-flag table mv_refresh_queue +
--      advisory-locked refresh_adherence_summary_if_dirty() for cron/worker.
--   4. Invalidate summary when prescriptions.is_active changes too.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Set-based auto_create_adherence_records()
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.auto_create_adherence_records()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
    IF NEW.sent_to_patient = TRUE AND (OLD IS NULL OR OLD.sent_to_patient IS DISTINCT FROM TRUE) THEN
        INSERT INTO public.medication_adherence (
            prescription_id, pid, medicine_name, scheduled_date, scheduled_time,
            is_taken, is_skipped, synced
        )
        SELECT
            NEW.prescription_id,
            NEW.pid,
            med.medicine_name,
            (CURRENT_DATE + day_offset)::date,
            slot_time::time,
            false,
            false,
            false
        FROM jsonb_array_elements(COALESCE(NEW.medicines, '[]'::jsonb)) AS elem(med_json)
        CROSS JOIN LATERAL (
            SELECT
                COALESCE(NULLIF(TRIM(med_json->>'name'), ''), 'Medicine') AS medicine_name,
                CASE
                    WHEN LOWER(TRIM(COALESCE(med_json->>'duration', ''))) ~ '^\d+\s*day'
                        THEN GREATEST(1, (regexp_match(LOWER(TRIM(med_json->>'duration')), '(\d+)'))[1]::integer)
                    WHEN LOWER(TRIM(COALESCE(med_json->>'duration', ''))) ~ '^\d+\s*week'
                        THEN GREATEST(1, (regexp_match(LOWER(TRIM(med_json->>'duration')), '(\d+)'))[1]::integer * 7)
                    WHEN LOWER(TRIM(COALESCE(med_json->>'duration', ''))) ~ '^\d+\s*month'
                        THEN GREATEST(1, (regexp_match(LOWER(TRIM(med_json->>'duration')), '(\d+)'))[1]::integer * 30)
                    WHEN LOWER(TRIM(COALESCE(med_json->>'duration', ''))) ~ '^\d+\s*year'
                        THEN GREATEST(1, (regexp_match(LOWER(TRIM(med_json->>'duration')), '(\d+)'))[1]::integer * 365)
                    ELSE 7
                END AS duration_days,
                COALESCE(
                    NULLIF(ARRAY(SELECT jsonb_array_elements_text(med_json->'times')), '{}'),
                    CASE
                        WHEN LOWER(TRIM(COALESCE(med_json->>'frequency', ''))) ~ 'twice|2 times|morning.*night|morning.*evening'
                            THEN ARRAY['09:00', '21:00']
                        WHEN LOWER(TRIM(COALESCE(med_json->>'frequency', ''))) ~ 'thrice|3 times|morning.*afternoon.*night'
                            THEN ARRAY['09:00', '14:00', '21:00']
                        WHEN LOWER(TRIM(COALESCE(med_json->>'frequency', ''))) ~ '4 times|four times'
                            THEN ARRAY['08:00', '12:00', '16:00', '20:00']
                        WHEN LOWER(TRIM(COALESCE(med_json->>'frequency', ''))) ~ 'bedtime|night'
                            THEN ARRAY['22:00']
                        WHEN LOWER(TRIM(COALESCE(med_json->>'frequency', ''))) ~ 'afternoon|lunch'
                            THEN ARRAY['14:00']
                        WHEN LOWER(TRIM(COALESCE(med_json->>'frequency', ''))) ~ 'morning|breakfast'
                            THEN ARRAY['08:00']
                        ELSE ARRAY['09:00']
                    END
                ) AS dosage_times
        ) AS med
        CROSS JOIN LATERAL generate_series(0, med.duration_days - 1) AS day_offset
        CROSS JOIN LATERAL unnest(med.dosage_times) AS slot_time
        ON CONFLICT (prescription_id, medicine_name, scheduled_date, scheduled_time)
        DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 2. Lightweight debounced materialized-view refresh queue
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.mv_refresh_queue (
    view_name         text PRIMARY KEY,
    dirty             boolean NOT NULL DEFAULT false,
    last_requested_at timestamptz,
    last_refreshed_at timestamptz,
    last_error        text,
    retry_count       integer NOT NULL DEFAULT 0
);

INSERT INTO public.mv_refresh_queue (view_name, dirty, last_requested_at)
VALUES ('adherence_progress_summary', false, CURRENT_TIMESTAMP)
ON CONFLICT (view_name) DO NOTHING;

CREATE OR REPLACE FUNCTION public.mark_adherence_summary_dirty()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
    INSERT INTO public.mv_refresh_queue (view_name, dirty, last_requested_at)
    VALUES ('adherence_progress_summary', true, CURRENT_TIMESTAMP)
    ON CONFLICT (view_name) DO UPDATE
    SET dirty             = true,
        last_requested_at = CURRENT_TIMESTAMP;
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trigger_refresh_adherence_summary ON public.medication_adherence;
CREATE TRIGGER trigger_refresh_adherence_summary
    AFTER INSERT OR DELETE OR UPDATE ON public.medication_adherence
    FOR EACH STATEMENT
    EXECUTE FUNCTION public.mark_adherence_summary_dirty();

DROP TRIGGER IF EXISTS trigger_mark_adherence_dirty_on_rx ON public.prescriptions;
CREATE TRIGGER trigger_mark_adherence_dirty_on_rx
    AFTER INSERT OR DELETE OR UPDATE OF is_active ON public.prescriptions
    FOR EACH STATEMENT
    EXECUTE FUNCTION public.mark_adherence_summary_dirty();

-- Worker-callable refresh function (run outside long transactions; never blocks writers)
CREATE OR REPLACE FUNCTION public.refresh_adherence_summary_if_dirty(p_force boolean DEFAULT false)
RETURNS boolean
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
    v_dirty boolean;
BEGIN
    IF NOT pg_try_advisory_xact_lock(hashtext('mv:adherence_progress_summary')) THEN
        RETURN false;
    END IF;

    SELECT dirty INTO v_dirty
      FROM public.mv_refresh_queue
     WHERE view_name = 'adherence_progress_summary';

    IF NOT p_force AND COALESCE(v_dirty, false) = false THEN
        RETURN false;
    END IF;

    REFRESH MATERIALIZED VIEW CONCURRENTLY public.adherence_progress_summary;

    UPDATE public.mv_refresh_queue
       SET dirty             = false,
           last_refreshed_at = CURRENT_TIMESTAMP,
           last_error        = NULL,
           retry_count       = 0
     WHERE view_name = 'adherence_progress_summary';

    RETURN true;
EXCEPTION
    WHEN OTHERS THEN
        UPDATE public.mv_refresh_queue
           SET last_error  = SQLERRM,
               retry_count = retry_count + 1
         WHERE view_name = 'adherence_progress_summary';
        RAISE;
END;
$$;

COMMIT;
