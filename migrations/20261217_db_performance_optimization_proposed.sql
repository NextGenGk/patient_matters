-- ============================================================================
-- AURASUTRA DATABASE PERFORMANCE — PROPOSED NON-DESTRUCTIVE OPTIMIZATION SQL
-- Generated: 2026-12-17 | Phase 2 Remediation (PROPOSED — DO NOT AUTO-RUN ON PROD)
--
-- Evidence gathered from read-only pg_stat_user_tables / pg_stat_user_indexes
-- and repository code audit (patient_matters, doctor_matters, admin_view):
--   1. `mv_doctor_earnings_cache` has 0 callers across patient_matters,
--      doctor_matters, or admin_view. `adherence_progress_summary` has 1 caller:
--      `patient_matters/app/api/patient/dashboard/route.ts` (line 51, `clinicStats`),
--      which computes the global `clinicAverage` fallback (defaulting to 75 on error).
--      When dropping `trigger_refresh_adherence_summary`, enable either the
--      scheduled pg_cron refresh below or replace that scalar query.
--   2. `trigger_refresh_adherence_summary` runs
--      `REFRESH MATERIALIZED VIEW CONCURRENTLY adherence_progress_summary` on
--      every INSERT/UPDATE/DELETE statement to `medication_adherence`, and falls
--      back to blocking `REFRESH MATERIALIZED VIEW adherence_progress_summary`
--      in its EXCEPTION handler under lock contention.
--   3. `finance_transactions` has 17 indexes for 33 live rows, of which 10 have
--      `idx_scan = 0` (`idx_transactions_razorpay_payment` had 7 scans while its
--      duplicate UNIQUE index `finance_transactions_razorpay_payment_id_key` had 0).
--      Dropping exact duplicate indexes lowers write amplification cleanly.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Eliminate synchronous per-statement Materialized View refresh lockstorm
--    (Schedule refresh asynchronously via cron only if MV consumers are added)
-- ----------------------------------------------------------------------------
DROP TRIGGER IF EXISTS trigger_refresh_adherence_summary ON public.medication_adherence;

-- Optional async daily/hourly refresh via pg_cron instead of synchronous write trigger:
-- SELECT cron.schedule(
--   'refresh_adherence_summary_nightly',
--   '0 2 * * *',
--   $$REFRESH MATERIALIZED VIEW CONCURRENTLY public.adherence_progress_summary;$$
-- );

-- ----------------------------------------------------------------------------
-- 2. Drop duplicate / provably redundant zero-scan indexes
--    (Use CONCURRENTLY outside a transaction block in production to avoid locks)
-- ----------------------------------------------------------------------------
-- Duplicate coverage on finance_transactions.common_payment_id (both 0 scans):
DROP INDEX CONCURRENTLY IF EXISTS public.idx_transactions_common_payment_id;
DROP INDEX CONCURRENTLY IF EXISTS public.idx_finance_transactions_common_payment_id;

-- Redundant non-unique index shadowed by UNIQUE constraint finance_transactions_razorpay_order_id_key:
DROP INDEX CONCURRENTLY IF EXISTS public.idx_transactions_razorpay_order;

-- Redundant non-unique index shadowed by UNIQUE constraint finance_transactions_razorpay_payment_id_key:
DROP INDEX CONCURRENTLY IF EXISTS public.idx_transactions_razorpay_payment;

-- Redundant indexes on users/patients/notifications shadowed by unique/composite indexes:
-- users_auth_id_key covers exact lookups already served by idx_users_auth_id (0 scans):
DROP INDEX CONCURRENTLY IF EXISTS public.idx_users_auth_id;

-- patients_uid_key / idx_patients_uid (review which to keep before dropping; keep unique patients_uid_key
-- after verifying plan parity on idx_patients_uid):
-- DROP INDEX CONCURRENTLY IF EXISTS public.idx_patients_uid;

-- notifications_uid_created_at_idx (uid, created_at DESC) serves leading-column `uid` predicates:
-- DROP INDEX CONCURRENTLY IF EXISTS public.idx_notifications_uid;

-- ----------------------------------------------------------------------------
-- 3. Additional unused finance_transactions indexes (0 scans observed; verify
--    after 1 billing cycle in staging/prod before dropping):
-- ----------------------------------------------------------------------------
-- DROP INDEX CONCURRENTLY IF EXISTS public.idx_finance_transactions_doctor_paid_at;
-- DROP INDEX CONCURRENTLY IF EXISTS public.idx_finance_transactions_doctor_type;
-- DROP INDEX CONCURRENTLY IF EXISTS public.idx_finance_transactions_transfer_status;
-- DROP INDEX CONCURRENTLY IF EXISTS public.idx_transactions_did_type_status;
-- DROP INDEX CONCURRENTLY IF EXISTS public.idx_transactions_pid;

-- ============================================================================
-- ROLLBACK PLAN
-- ============================================================================
-- CREATE TRIGGER trigger_refresh_adherence_summary
--   AFTER INSERT OR DELETE OR UPDATE ON public.medication_adherence
--   FOR EACH STATEMENT EXECUTE FUNCTION public.refresh_adherence_summary();
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transactions_razorpay_order
--   ON public.finance_transactions USING btree (razorpay_order_id);
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transactions_razorpay_payment
--   ON public.finance_transactions USING btree (razorpay_payment_id);
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_auth_id
--   ON public.users USING btree (auth_id);
