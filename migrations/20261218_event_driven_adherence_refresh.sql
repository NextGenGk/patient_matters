-- ============================================================================
-- Migration: 20261218_event_driven_adherence_refresh.sql
-- Event-Driven Adherence Materialized View Refresh (PROPOSED — DO NOT AUTO-RUN ON PROD)
--
-- Goals:
--   1. Add monotonic `dirty_version` generation counter to `public.mv_refresh_queue`
--      so concurrent adherence writes during a refresh cannot be lost.
--   2. Preserve trigger-based dirty tracking on `medication_adherence` and `prescriptions`.
--   3. Harden `public.refresh_adherence_summary_if_dirty(boolean)` to:
--        - Serialize concurrent refreshes via `pg_try_advisory_xact_lock`
--        - Skip work when `dirty = false` (unless `p_force = true`)
--        - Clear `dirty = false` ONLY if `dirty_version` did not advance during refresh
--        - Keep `dirty = true` and persist `last_error` + `retry_count` on failure
--
-- Rollback:
--   Restore `mark_adherence_summary_dirty()` and `refresh_adherence_summary_if_dirty()`
--   from `20261217_02_adherence_and_mv_optimization.sql`.
-- ============================================================================

BEGIN;

ALTER TABLE public.mv_refresh_queue
    ADD COLUMN IF NOT EXISTS dirty_version bigint NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.mark_adherence_summary_dirty()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
    INSERT INTO public.mv_refresh_queue (view_name, dirty, dirty_version, last_requested_at)
    VALUES ('adherence_progress_summary', true, 1, CURRENT_TIMESTAMP)
    ON CONFLICT (view_name) DO UPDATE
    SET dirty             = true,
        dirty_version     = public.mv_refresh_queue.dirty_version + 1,
        last_requested_at = CURRENT_TIMESTAMP;
    RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.refresh_adherence_summary_if_dirty(p_force boolean DEFAULT false)
RETURNS boolean
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
    v_dirty boolean;
    v_gen   bigint;
BEGIN
    IF NOT pg_try_advisory_xact_lock(hashtext('mv:adherence_progress_summary')) THEN
        RETURN false;
    END IF;

    SELECT dirty, dirty_version
      INTO v_dirty, v_gen
      FROM public.mv_refresh_queue
     WHERE view_name = 'adherence_progress_summary';

    IF NOT p_force AND COALESCE(v_dirty, false) = false THEN
        RETURN false;
    END IF;

    REFRESH MATERIALIZED VIEW CONCURRENTLY public.adherence_progress_summary;

    -- Only mark clean if no concurrent write incremented dirty_version during refresh
    UPDATE public.mv_refresh_queue
       SET dirty             = CASE WHEN dirty_version = v_gen THEN false ELSE true END,
           last_refreshed_at = CURRENT_TIMESTAMP,
           last_error        = NULL,
           retry_count       = 0
     WHERE view_name = 'adherence_progress_summary';

    RETURN true;
EXCEPTION
    WHEN OTHERS THEN
        UPDATE public.mv_refresh_queue
           SET dirty       = true,
               last_error  = left(SQLERRM, 500),
               retry_count = retry_count + 1
         WHERE view_name = 'adherence_progress_summary';
        RAISE WARNING 'adherence_progress_summary refresh failed: %', SQLERRM;
        RETURN false;
END;
$$;

COMMIT;
