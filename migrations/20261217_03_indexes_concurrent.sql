-- ============================================================================
-- Migration: 20261217_03_indexes_concurrent.sql
-- Phase 3: Index Optimization (RUN OUTSIDE TRANSACTION BLOCK)
-- (PROPOSED — DO NOT AUTO-RUN ON PROD)
--
-- All indexes below are exact duplicates of existing UNIQUE constraints or
-- duplicate non-unique indexes verified against pg_stat_user_indexes.
-- ============================================================================

-- Duplicate non-unique indexes shadowed by UNIQUE constraints on finance_transactions:
DROP INDEX CONCURRENTLY IF EXISTS public.idx_transactions_razorpay_order;
DROP INDEX CONCURRENTLY IF EXISTS public.idx_transactions_razorpay_payment;

-- Duplicate non-unique index on finance_transactions.common_payment_id (covered by idx_finance_transactions_common_payment_id):
DROP INDEX CONCURRENTLY IF EXISTS public.idx_transactions_common_payment_id;

-- Duplicate non-unique indexes shadowed by UNIQUE constraints on users:
DROP INDEX CONCURRENTLY IF EXISTS public.idx_users_auth_id;
DROP INDEX CONCURRENTLY IF EXISTS public.idx_users_email;
DROP INDEX CONCURRENTLY IF EXISTS public.idx_users_phone;

-- Duplicate single-column index on notifications(uid) covered by notifications_uid_created_at_idx(uid, created_at DESC):
-- (Verify plan parity on staging before executing)
-- DROP INDEX CONCURRENTLY IF EXISTS public.idx_notifications_uid;

-- Rollback:
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transactions_razorpay_order ON public.finance_transactions USING btree (razorpay_order_id);
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transactions_razorpay_payment ON public.finance_transactions USING btree (razorpay_payment_id);
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_transactions_common_payment_id ON public.finance_transactions USING btree (common_payment_id);
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_auth_id ON public.users USING btree (auth_id);
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_email ON public.users USING btree (email);
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_phone ON public.users USING btree (phone);
