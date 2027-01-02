-- =============================================================================
-- FITPRO Production Hardening, Cascade Deletes & Feature Migration
-- Run this idempotent script in Supabase Dashboard -> SQL Editor
-- =============================================================================

BEGIN;

-- 1. ADD NEW COLUMNS (NON-BREAKING, IDEMPOTENT)
ALTER TABLE public.attendance
  ADD COLUMN IF NOT EXISTS check_in_time timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS check_out_time timestamptz;

ALTER TABLE public.members
  ADD COLUMN IF NOT EXISTS last_reminder_sent date,
  ADD COLUMN IF NOT EXISTS paused_at date,
  ADD COLUMN IF NOT EXISTS paused_days_left integer;

ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS payment_mode text NOT NULL DEFAULT 'upi',
  ADD COLUMN IF NOT EXISTS balance_due numeric(10,2) NOT NULL DEFAULT 0;

-- 2. HARDEN FOREIGN KEYS TO ON DELETE CASCADE (FIXES MEMBER DELETE 23503 ERROR)
DO $$
DECLARE
  fk record;
BEGIN
  FOR fk IN
    SELECT c.conname, t.relname AS table_name
    FROM pg_constraint c
    JOIN pg_class t ON c.conrelid = t.oid
    JOIN pg_namespace n ON t.relnamespace = n.oid
    JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = ANY(c.conkey)
    WHERE n.nspname = 'public'
      AND c.contype = 'f'
      AND t.relname IN ('payments', 'attendance')
      AND a.attname = 'member_id'
  LOOP
    EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT %I', fk.table_name, fk.conname);
  END LOOP;
END $$;

ALTER TABLE public.payments
  ADD CONSTRAINT payments_member_id_fkey
  FOREIGN KEY (member_id) REFERENCES public.members(id) ON DELETE CASCADE;

ALTER TABLE public.attendance
  ADD CONSTRAINT attendance_member_id_fkey
  FOREIGN KEY (member_id) REFERENCES public.members(id) ON DELETE CASCADE;

-- Ensure unique daily attendance per member (prevents duplicate check-ins)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.attendance'::regclass
      AND contype = 'u'
      AND conname = 'attendance_unique_daily'
  ) THEN
    ALTER TABLE public.attendance
      ADD CONSTRAINT attendance_unique_daily UNIQUE (gym_id, member_id, check_in_date);
  END IF;
EXCEPTION WHEN duplicate_table OR duplicate_object THEN
  NULL;
END $$;

-- 3. SERVER-SIDE BUSINESS LOGIC & FEE TAMPERING CONSTRAINTS
DO $$
BEGIN
  ALTER TABLE public.members DROP CONSTRAINT IF EXISTS members_fee_positive_chk;
  ALTER TABLE public.members ADD CONSTRAINT members_fee_positive_chk
    CHECK (fee_amount > 0 AND fee_amount <= 1000000);

  ALTER TABLE public.members DROP CONSTRAINT IF EXISTS members_plan_months_chk;
  ALTER TABLE public.members ADD CONSTRAINT members_plan_months_chk
    CHECK (plan_months IN (1, 2, 3, 6, 12, 24));

  ALTER TABLE public.members DROP CONSTRAINT IF EXISTS members_batch_chk;
  ALTER TABLE public.members ADD CONSTRAINT members_batch_chk
    CHECK (batch IN ('morning', 'evening', 'both'));

  ALTER TABLE public.members DROP CONSTRAINT IF EXISTS members_fee_status_chk;
  ALTER TABLE public.members ADD CONSTRAINT members_fee_status_chk
    CHECK (fee_status IN ('paid', 'pending'));

  ALTER TABLE public.members DROP CONSTRAINT IF EXISTS members_paused_days_chk;
  ALTER TABLE public.members ADD CONSTRAINT members_paused_days_chk
    CHECK (paused_days_left IS NULL OR (paused_days_left >= 0 AND paused_days_left <= 1095));

  ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_amount_chk;
  ALTER TABLE public.payments ADD CONSTRAINT payments_amount_chk
    CHECK (amount > 0 AND amount <= 1000000);

  ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_months_chk;
  ALTER TABLE public.payments ADD CONSTRAINT payments_months_chk
    CHECK (months_added >= 0 AND months_added <= 36);

  ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_mode_chk;
  ALTER TABLE public.payments ADD CONSTRAINT payments_mode_chk
    CHECK (payment_mode IN ('upi', 'cash', 'card'));

  ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_balance_chk;
  ALTER TABLE public.payments ADD CONSTRAINT payments_balance_chk
    CHECK (balance_due >= 0 AND balance_due <= 1000000);

  ALTER TABLE public.expenses DROP CONSTRAINT IF EXISTS expenses_amount_chk;
  ALTER TABLE public.expenses ADD CONSTRAINT expenses_amount_chk
    CHECK (amount > 0 AND amount <= 1000000);
END $$;

-- 4. HARDENED AUTO-EXTEND MEMBERSHIP TRIGGER (BLOCKS CROSS-TENANT FORGERY)
CREATE OR REPLACE FUNCTION public.auto_extend_membership()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  target_member public.members%ROWTYPE;
  base_date date;
BEGIN
  SELECT * INTO target_member
  FROM public.members
  WHERE id = NEW.member_id AND gym_id = NEW.gym_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member does not belong to specified gym (tenant isolation violation)';
  END IF;

  IF NEW.amount <= 0 OR NEW.amount > 1000000 THEN
    RAISE EXCEPTION 'Invalid payment amount';
  END IF;

  base_date := GREATEST(COALESCE(target_member.expiry_date, CURRENT_DATE), CURRENT_DATE);

  UPDATE public.members
  SET
    expiry_date = CASE
      WHEN COALESCE(NEW.months_added, 0) > 0
        THEN (base_date + make_interval(months => NEW.months_added))::date
      ELSE target_member.expiry_date
    END,
    fee_status = CASE
      WHEN COALESCE(NEW.balance_due, 0) = 0 THEN 'paid'
      ELSE 'pending'
    END,
    paused_at = NULL,
    paused_days_left = NULL
  WHERE id = NEW.member_id AND gym_id = NEW.gym_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_auto_extend_membership ON public.payments;
CREATE TRIGGER trg_auto_extend_membership
  AFTER INSERT ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_extend_membership();

-- 5. STRICT MULTI-TENANT RLS POLICIES ON ALL 6 TABLES (ANTI-IDOR)
ALTER TABLE public.gyms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- Drop existing policies cleanly so script is safe to re-run
DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('gyms', 'members', 'attendance', 'payments', 'expenses', 'enquiries')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  END LOOP;
END $$;

-- GYMS: owner_id strictly equals auth.uid()
CREATE POLICY gyms_select_own ON public.gyms FOR SELECT USING (owner_id = auth.uid());
CREATE POLICY gyms_insert_own ON public.gyms FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY gyms_update_own ON public.gyms FOR UPDATE USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY gyms_delete_own ON public.gyms FOR DELETE USING (owner_id = auth.uid());

-- MEMBERS: gym must belong to auth.uid()
CREATE POLICY members_select_own ON public.members FOR SELECT
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));
CREATE POLICY members_insert_own ON public.members FOR INSERT
  WITH CHECK (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));
CREATE POLICY members_update_own ON public.members FOR UPDATE
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()))
  WITH CHECK (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));
CREATE POLICY members_delete_own ON public.members FOR DELETE
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));

-- ATTENDANCE: gym belongs to auth.uid() AND member_id belongs to SAME gym_id!
CREATE POLICY attendance_select_own ON public.attendance FOR SELECT
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));
CREATE POLICY attendance_insert_own ON public.attendance FOR INSERT
  WITH CHECK (
    gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.members m WHERE m.id = attendance.member_id AND m.gym_id = attendance.gym_id)
  );
CREATE POLICY attendance_update_own ON public.attendance FOR UPDATE
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()))
  WITH CHECK (
    gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.members m WHERE m.id = attendance.member_id AND m.gym_id = attendance.gym_id)
  );
CREATE POLICY attendance_delete_own ON public.attendance FOR DELETE
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));

-- PAYMENTS: gym belongs to auth.uid() AND member_id belongs to SAME gym_id!
CREATE POLICY payments_select_own ON public.payments FOR SELECT
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));
CREATE POLICY payments_insert_own ON public.payments FOR INSERT
  WITH CHECK (
    gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.members m WHERE m.id = payments.member_id AND m.gym_id = payments.gym_id)
  );
CREATE POLICY payments_update_own ON public.payments FOR UPDATE
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()))
  WITH CHECK (
    gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.members m WHERE m.id = payments.member_id AND m.gym_id = payments.gym_id)
  );
CREATE POLICY payments_delete_own ON public.payments FOR DELETE
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));

-- EXPENSES
CREATE POLICY expenses_select_own ON public.expenses FOR SELECT
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));
CREATE POLICY expenses_insert_own ON public.expenses FOR INSERT
  WITH CHECK (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));
CREATE POLICY expenses_update_own ON public.expenses FOR UPDATE
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()))
  WITH CHECK (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));
CREATE POLICY expenses_delete_own ON public.expenses FOR DELETE
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));

-- ENQUIRIES
CREATE POLICY enquiries_select_own ON public.enquiries FOR SELECT
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));
CREATE POLICY enquiries_insert_own ON public.enquiries FOR INSERT
  WITH CHECK (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));
CREATE POLICY enquiries_update_own ON public.enquiries FOR UPDATE
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()))
  WITH CHECK (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));
CREATE POLICY enquiries_delete_own ON public.enquiries FOR DELETE
  USING (gym_id IN (SELECT id FROM public.gyms WHERE owner_id = auth.uid()));

COMMIT;

-- =============================================================================
-- OPTIONAL: DAILY 9:00 AM IST WHATSAPP EXPIRY REMINDER CRON (pg_cron + pg_net)
-- 1) Deploy Edge Function: supabase functions deploy expiry-reminders
-- 2) Set secrets: CRON_SECRET, WHATSAPP_WEBHOOK_URL, WHATSAPP_API_TOKEN
-- 3) Enable pg_cron & pg_net in Dashboard -> Database -> Extensions
-- 4) Replace <PROJECT_REF> and <CRON_SECRET> then run:
--
-- SELECT cron.schedule(
--   'fitpro-daily-expiry-reminders',
--   '30 3 * * *', -- 9:00 AM IST daily
--   $$
--   SELECT net.http_post(
--     url := 'https://<PROJECT_REF>.supabase.co/functions/v1/expiry-reminders',
--     headers := jsonb_build_object(
--       'Content-Type', 'application/json',
--       'Authorization', 'Bearer <CRON_SECRET>'
--     ),
--     body := '{}'::jsonb
--   );
--   $$
-- );
-- =============================================================================
