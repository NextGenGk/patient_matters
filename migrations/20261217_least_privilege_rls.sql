-- ============================================================================
-- AURASUTRA SHARED DATABASE — LEAST-PRIVILEGE & RLS HARDENING MIGRATION
-- Target: Shared AuraSutra Postgres (patient_matters, doctor_matters, admin_view)
-- Generated: 2026-12-17 | Phase 2 Remediation (PROPOSED — DO NOT AUTO-RUN ON PROD)
--
-- Preconditions verified on live read-only inspection (2026-12-17):
--   1. All three AuraSutra apps query Postgres server-side via `postgres` /
--      DATABASE_URL (`postgres` role) and InsForge/Supabase service keys.
--      Zero browser/mobile clients query PostgREST with the `anon` key.
--   2. Currently 23/26 public base tables have relrowsecurity = false,
--      public.users has permissive `public_users_read` (USING (true) for anon),
--      ALL 26 tables + 9 views grant full DML (SELECT/INSERT/UPDATE/DELETE/TRUNCATE)
--      to `anon` and `authenticated`, both `postgres` and `supabase_admin` have
--      default privileges granting full access to `anon`/`authenticated`, and
--      4 SECURITY DEFINER functions (archive_chat_*, purge_appointment_chat)
--      are executable by `anon` and `authenticated`.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Remove overly permissive anonymous read policy on public.users
--    (Apps use Clerk + server-side DATABASE_URL; do not rely on Supabase auth.uid())
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS public_users_read ON public.users;
DROP POLICY IF EXISTS users_select_own ON public.users;

-- ----------------------------------------------------------------------------
-- 2. Revoke direct table, view, materialized view, and sequence grants
--    from PostgREST roles (`anon`, `authenticated`, `PUBLIC`)
-- ----------------------------------------------------------------------------
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated, PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated, PUBLIC;

-- Explicitly protect materialized views as well
REVOKE ALL ON public.adherence_progress_summary FROM anon, authenticated, PUBLIC;
REVOKE ALL ON public.mv_doctor_earnings_cache FROM anon, authenticated, PUBLIC;

-- ----------------------------------------------------------------------------
-- 3. Restrict SECURITY DEFINER and trigger helper functions in public schema
-- ----------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.archive_chat_batch(uuid, uuid, uuid, uuid, boolean) FROM anon, authenticated, PUBLIC;
REVOKE ALL ON FUNCTION public.archive_chat_on_appointment_completed() FROM anon, authenticated, PUBLIC;
REVOKE ALL ON FUNCTION public.archive_chat_on_prescription_sent() FROM anon, authenticated, PUBLIC;
REVOKE ALL ON FUNCTION public.purge_appointment_chat(uuid) FROM anon, authenticated, PUBLIC;

-- Also prevent PostgREST RPC exposure of internal trigger functions
DO $$
DECLARE
  fn RECORD;
BEGIN
  FOR fn IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = ANY (ARRAY[
        'audit_adherence_status_change',
        'auto_create_adherence_records',
        'auto_generate_receipt',
        'auto_insert_user_role',
        'auto_manage_user_roles',
        'auto_skip_pending_medications',
        'enforce_doctor_role',
        'enforce_patient_role',
        'generate_receipt_number',
        'generate_token_number',
        'refresh_adherence_summary',
        'refresh_doctor_rating',
        'set_appointment_completed_at',
        'sync_appointment_payment_status',
        'sync_clinic_doctor_count',
        'sync_clinic_name_to_doctors',
        'sync_doctor_verification_to_user',
        'sync_treated_patients',
        'sync_user_role_tables',
        'update_appointment_aggregates',
        'update_doctor_patient_relationship',
        'update_updated_at_column',
        'validate_user_role_change',
        'wallet_hold_payout_on_request',
        'wallet_owner_role',
        'wallet_settle_payout_on_status',
        'wallet_settle_refund_on_processed'
      ])
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM anon, authenticated, PUBLIC;', fn.sig);
  END LOOP;
END
$$;

-- ----------------------------------------------------------------------------
-- 4. Lock down future objects via ALTER DEFAULT PRIVILEGES
-- ----------------------------------------------------------------------------
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated, PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon, authenticated, PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON FUNCTIONS FROM anon, authenticated, PUBLIC;

DO $$
BEGIN
  ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
    REVOKE ALL ON TABLES FROM anon, authenticated, PUBLIC;
  ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
    REVOKE ALL ON SEQUENCES FROM anon, authenticated, PUBLIC;
  ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
    REVOKE ALL ON FUNCTIONS FROM anon, authenticated, PUBLIC;
EXCEPTION
  WHEN insufficient_privilege THEN
    RAISE NOTICE 'Skipping ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin (insufficient_privilege)';
END
$$;

-- ----------------------------------------------------------------------------
-- 5. Enable Row Level Security (default-deny for anon/authenticated) on all
--    remaining 23 public base tables (server-side postgres/service_role unaffected)
-- ----------------------------------------------------------------------------
ALTER TABLE public.app_storage_buckets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointment_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_patient_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_queue_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_adherence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_adherence_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payout_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refund_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 6. Enforce security_invoker = true on all 9 non-materialized public views
--    so views never bypass caller permissions (PostgreSQL 15+)
-- ----------------------------------------------------------------------------
ALTER VIEW public.adherence_progress SET (security_invoker = true);
ALTER VIEW public.v_admin_platform_summary SET (security_invoker = true);
ALTER VIEW public.v_clinic_doctor_revenue SET (security_invoker = true);
ALTER VIEW public.v_daily_consultation_activity SET (security_invoker = true);
ALTER VIEW public.v_doctor_earnings_summary SET (security_invoker = true);
ALTER VIEW public.v_doctor_monthly_earnings SET (security_invoker = true);
ALTER VIEW public.v_doctor_transfer_status SET (security_invoker = true);
ALTER VIEW public.v_doctor_wallet_balances SET (security_invoker = true);
ALTER VIEW public.v_patient_wallet_summary SET (security_invoker = true);

COMMIT;

-- ============================================================================
-- VERIFICATION HARNESS (run inside a rolled-back transaction in staging/prod)
-- ============================================================================
-- BEGIN;
--   SET LOCAL ROLE anon;
--   -- Expected: permission denied for table users / patients / appointments / finance_transactions
--   SELECT count(*) FROM public.users;
--   SELECT count(*) FROM public.finance_transactions;
--   RESET ROLE;
--
--   SET LOCAL ROLE authenticated;
--   -- Expected: permission denied for table doctors / prescriptions / notifications
--   SELECT count(*) FROM public.doctors;
--   SELECT count(*) FROM public.prescriptions;
--   RESET ROLE;
-- ROLLBACK;

-- ============================================================================
-- ROLLBACK PLAN (if emergency revert is ever needed)
-- ============================================================================
-- BEGIN;
--   DROP POLICY IF EXISTS users_select_own ON public.users;
--   CREATE POLICY public_users_read ON public.users FOR SELECT TO authenticated, anon USING (true);
--   ALTER VIEW public.adherence_progress SET (security_invoker = false);
--   ALTER VIEW public.v_admin_platform_summary SET (security_invoker = false);
--   ALTER VIEW public.v_clinic_doctor_revenue SET (security_invoker = false);
--   ALTER VIEW public.v_daily_consultation_activity SET (security_invoker = false);
--   ALTER VIEW public.v_doctor_earnings_summary SET (security_invoker = false);
--   ALTER VIEW public.v_doctor_monthly_earnings SET (security_invoker = false);
--   ALTER VIEW public.v_doctor_transfer_status SET (security_invoker = false);
--   ALTER VIEW public.v_doctor_wallet_balances SET (security_invoker = false);
--   ALTER VIEW public.v_patient_wallet_summary SET (security_invoker = false);
--   -- Only disable RLS / re-grant if an emergency regression requires it (prefer
--   -- narrow table-specific GRANT/POLICY over Schema-wide GRANT ALL):
--   ALTER TABLE public.app_storage_buckets DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.appointment_messages DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.appointments DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.call_sessions DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.clinics DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.coupons DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.doctor_availability DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.doctor_patient_relationships DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.doctor_queue_state DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.doctors DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.finance_transactions DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.global_settings DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.medication_adherence DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.medication_adherence_audit DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.notifications DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.patients DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.payout_requests DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.prescriptions DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.push_tokens DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.receipts DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.refund_requests DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.reviews DISABLE ROW LEVEL SECURITY;
--   ALTER TABLE public.wallet_transactions DISABLE ROW LEVEL SECURITY;
-- COMMIT;
