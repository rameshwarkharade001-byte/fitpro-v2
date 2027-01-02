-- =============================================================================
-- FITPRO Security Hardening, Approval Gate & Free-Tier Commercial Migration
-- Copyright (c) 2027 Rameshwar Kharade / RK Tech Solutions. All rights reserved.
--
-- Scope: All 6 application tables in fitpro-v2:
--   public.gyms (also serves as gym owner profile/workspace)
--   public.members (member ID passes & validity)
--   public.attendance (QR check-ins & check-outs)
--   public.payments (fee ledger & renewals)
--   public.expenses (gym operating expenses)
--   public.enquiries (walk-in CRM leads)
-- (There are no separate passes, checkins, or profiles tables in this schema.)
--
-- Safe to re-run (100% idempotent). Run in Supabase Dashboard -> SQL Editor.
-- =============================================================================

BEGIN;

-- 1. ADD APPROVAL GATE & COMMERCIAL PLAN COLUMNS TO public.gyms
--    OPEN TESTING MODE (default): new signups are auto-approved with an open
--    member limit (100000) so testers can use the full app immediately.
--    Strict multi-tenant RLS isolation remains fully enforced.
--    See the bottom of this file for the 1-step SQL snippet to enable manual
--    Super Admin approval ('pending') and the 5-member Free Tier later.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'gyms' AND column_name = 'approval_status'
  ) THEN
    ALTER TABLE public.gyms
      ADD COLUMN approval_status text NOT NULL DEFAULT 'approved';
  ELSE
    ALTER TABLE public.gyms
      ALTER COLUMN approval_status SET DEFAULT 'approved';
  END IF;

  UPDATE public.gyms
    SET approval_status = 'approved'
    WHERE approval_status = 'pending';

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'gyms' AND column_name = 'plan_tier'
  ) THEN
    ALTER TABLE public.gyms
      ADD COLUMN plan_tier text NOT NULL DEFAULT 'free';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'gyms' AND column_name = 'member_limit'
  ) THEN
    ALTER TABLE public.gyms
      ADD COLUMN member_limit integer NOT NULL DEFAULT 100000;
  ELSE
    ALTER TABLE public.gyms
      ALTER COLUMN member_limit SET DEFAULT 100000;
  END IF;

  UPDATE public.gyms
    SET member_limit = 100000
    WHERE plan_tier = 'free' AND member_limit = 5;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'gyms' AND column_name = 'approved_at'
  ) THEN
    ALTER TABLE public.gyms
      ADD COLUMN approved_at timestamptz;
  END IF;

  UPDATE public.gyms
    SET approved_at = now()
    WHERE approval_status = 'approved' AND approved_at IS NULL;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'gyms' AND column_name = 'subscription_ends_at'
  ) THEN
    ALTER TABLE public.gyms
      ADD COLUMN subscription_ends_at timestamptz;
  END IF;
END $$;

-- 2. COMMERCIAL & APPROVAL CHECK CONSTRAINTS
DO $$
BEGIN
  ALTER TABLE public.gyms DROP CONSTRAINT IF EXISTS gyms_approval_status_chk;
  ALTER TABLE public.gyms ADD CONSTRAINT gyms_approval_status_chk
    CHECK (approval_status IN ('pending', 'approved', 'suspended'));

  ALTER TABLE public.gyms DROP CONSTRAINT IF EXISTS gyms_plan_tier_chk;
  ALTER TABLE public.gyms ADD CONSTRAINT gyms_plan_tier_chk
    CHECK (plan_tier IN ('free', 'pro', 'enterprise'));

  ALTER TABLE public.gyms DROP CONSTRAINT IF EXISTS gyms_member_limit_chk;
  ALTER TABLE public.gyms ADD CONSTRAINT gyms_member_limit_chk
    CHECK (member_limit >= 0 AND member_limit <= 100000);
END $$;

-- 3. INDEXES FOR TENANT ISOLATION & RLS POLICY PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_gyms_owner_id ON public.gyms (owner_id);
CREATE INDEX IF NOT EXISTS idx_members_gym_id ON public.members (gym_id);
CREATE INDEX IF NOT EXISTS idx_attendance_gym_date ON public.attendance (gym_id, check_in_date);
CREATE INDEX IF NOT EXISTS idx_payments_gym_id ON public.payments (gym_id);
CREATE INDEX IF NOT EXISTS idx_expenses_gym_id ON public.expenses (gym_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_gym_id ON public.enquiries (gym_id);

-- 4. PROTECT COMMERCIAL & APPROVAL FIELDS FROM CLIENT-SIDE TAMPERING
--    SECURITY INVOKER ensures current_user reflects the actual caller:
--      - PostgREST JWT user -> 'authenticated' (blocked from escalating plan/ownership)
--      - Service Role / SQL Editor -> 'service_role' / 'postgres' / 'supabase_admin' (allowed)
CREATE OR REPLACE FUNCTION public.protect_gym_commercial_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  is_privileged boolean;
BEGIN
  is_privileged := (
    COALESCE(auth.role(), '') = 'service_role'
    OR current_user IN ('postgres', 'supabase_admin', 'service_role')
  );

  IF NOT is_privileged THEN
    IF TG_OP = 'INSERT' THEN
      NEW.owner_id := auth.uid();
      -- OPEN TESTING DEFAULTS (change to 'pending' and 5 when enabling Super Admin mode)
      NEW.approval_status := 'approved';
      NEW.plan_tier := 'free';
      NEW.member_limit := 100000;
      NEW.approved_at := now();
      NEW.subscription_ends_at := NULL;
    ELSIF TG_OP = 'UPDATE' THEN
      IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN
        RAISE EXCEPTION 'Cannot transfer gym ownership.' USING ERRCODE = 'insufficient_privilege';
      END IF;
      IF NEW.approval_status IS DISTINCT FROM OLD.approval_status THEN
        RAISE EXCEPTION 'Approval status can only be modified by an administrator.' USING ERRCODE = 'insufficient_privilege';
      END IF;
      IF NEW.plan_tier IS DISTINCT FROM OLD.plan_tier THEN
        RAISE EXCEPTION 'Subscription plan tier can only be modified by an administrator.' USING ERRCODE = 'insufficient_privilege';
      END IF;
      IF NEW.member_limit IS DISTINCT FROM OLD.member_limit THEN
        RAISE EXCEPTION 'Member limit can only be modified by an administrator.' USING ERRCODE = 'insufficient_privilege';
      END IF;
      IF NEW.approved_at IS DISTINCT FROM OLD.approved_at THEN
        RAISE EXCEPTION 'Approval timestamp is managed by the server.' USING ERRCODE = 'insufficient_privilege';
      END IF;
      IF NEW.subscription_ends_at IS DISTINCT FROM OLD.subscription_ends_at THEN
        RAISE EXCEPTION 'Subscription expiry is managed by the server.' USING ERRCODE = 'insufficient_privilege';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_gym_commercial_fields ON public.gyms;
CREATE TRIGGER trg_protect_gym_commercial_fields
  BEFORE INSERT OR UPDATE ON public.gyms
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_gym_commercial_fields();

-- 5. ATOMIC SERVER-SIDE MEMBER LIMIT & APPROVAL GATE TRIGGER
--    Locks the parent gym row (FOR UPDATE) to prevent concurrent inserts from
--    exceeding the configured free-tier (5) or paid-tier member quota.
CREATE OR REPLACE FUNCTION public.enforce_gym_member_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  gym_rec record;
  effective_limit integer;
  current_count integer;
BEGIN
  SELECT approval_status, plan_tier, member_limit, subscription_ends_at
  INTO gym_rec
  FROM public.gyms
  WHERE id = NEW.gym_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Gym not found or access denied (tenant isolation violation).'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF gym_rec.approval_status <> 'approved' THEN
    RAISE EXCEPTION 'Workspace approval required (current status: %). Please wait for admin approval before adding members.',
      gym_rec.approval_status
      USING ERRCODE = 'insufficient_privilege', HINT = 'APPROVAL_REQUIRED';
  END IF;

  -- If a paid subscription has expired, fall back to the free-tier cap (5)
  IF gym_rec.plan_tier <> 'free'
     AND gym_rec.subscription_ends_at IS NOT NULL
     AND gym_rec.subscription_ends_at < now() THEN
    effective_limit := LEAST(gym_rec.member_limit, 5);
  ELSE
    effective_limit := gym_rec.member_limit;
  END IF;

  SELECT count(*) INTO current_count
  FROM public.members
  WHERE gym_id = NEW.gym_id;

  IF current_count >= effective_limit THEN
    RAISE EXCEPTION 'Member limit reached (%/% on % plan). Upgrade your FITPRO plan to add more members.',
      current_count, effective_limit, upper(gym_rec.plan_tier)
      USING ERRCODE = 'check_violation', HINT = 'MEMBER_LIMIT_REACHED';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_gym_member_limit ON public.members;
CREATE TRIGGER trg_enforce_gym_member_limit
  BEFORE INSERT ON public.members
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_gym_member_limit();

-- 6. HARDEN auto_extend_membership() TO ALSO VERIFY APPROVED WORKSPACE
CREATE OR REPLACE FUNCTION public.auto_extend_membership()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  target_member public.members%ROWTYPE;
  gym_status text;
  base_date date;
BEGIN
  SELECT approval_status INTO gym_status
  FROM public.gyms
  WHERE id = NEW.gym_id;

  IF gym_status IS DISTINCT FROM 'approved' THEN
    RAISE EXCEPTION 'Workspace approval required to record payments.'
      USING ERRCODE = 'insufficient_privilege', HINT = 'APPROVAL_REQUIRED';
  END IF;

  SELECT * INTO target_member
  FROM public.members
  WHERE id = NEW.member_id AND gym_id = NEW.gym_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member does not belong to specified gym (tenant isolation violation).'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF NEW.amount <= 0 OR NEW.amount > 1000000 THEN
    RAISE EXCEPTION 'Invalid payment amount.' USING ERRCODE = 'check_violation';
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

-- 7. REVOKE ALL DIRECT TABLE ACCESS FROM anon & ENABLE STRICT RLS
REVOKE ALL ON TABLE
  public.gyms,
  public.members,
  public.attendance,
  public.payments,
  public.expenses,
  public.enquiries
FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.gyms,
  public.members,
  public.attendance,
  public.payments,
  public.expenses,
  public.enquiries
TO authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

ALTER TABLE public.gyms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- Cleanly drop existing policies so migration is fully idempotent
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

-- GYMS: strictly scoped to auth.uid() (commercial columns protected by trigger)
CREATE POLICY gyms_select_own ON public.gyms
  FOR SELECT TO authenticated
  USING (owner_id = (SELECT auth.uid()));

CREATE POLICY gyms_insert_own ON public.gyms
  FOR INSERT TO authenticated
  WITH CHECK (owner_id = (SELECT auth.uid()));

CREATE POLICY gyms_update_own ON public.gyms
  FOR UPDATE TO authenticated
  USING (owner_id = (SELECT auth.uid()))
  WITH CHECK (owner_id = (SELECT auth.uid()));

CREATE POLICY gyms_delete_own ON public.gyms
  FOR DELETE TO authenticated
  USING (owner_id = (SELECT auth.uid()));

-- MEMBERS: owner can read own gym; mutations require approved workspace
CREATE POLICY members_select_own ON public.members
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = members.gym_id
      AND g.owner_id = (SELECT auth.uid())
  ));

CREATE POLICY members_insert_own ON public.members
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = members.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ));

CREATE POLICY members_update_own ON public.members
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = members.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = members.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ));

CREATE POLICY members_delete_own ON public.members
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = members.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ));

-- ATTENDANCE: fixes unqualified gym_id bug (uses m.gym_id = attendance.gym_id)
CREATE POLICY attendance_select_own ON public.attendance
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = attendance.gym_id
      AND g.owner_id = (SELECT auth.uid())
  ));

CREATE POLICY attendance_insert_own ON public.attendance
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.gyms g
      WHERE g.id = attendance.gym_id
        AND g.owner_id = (SELECT auth.uid())
        AND g.approval_status = 'approved'
    )
    AND EXISTS (
      SELECT 1 FROM public.members m
      WHERE m.id = attendance.member_id
        AND m.gym_id = attendance.gym_id
    )
  );

CREATE POLICY attendance_update_own ON public.attendance
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = attendance.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ))
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.gyms g
      WHERE g.id = attendance.gym_id
        AND g.owner_id = (SELECT auth.uid())
        AND g.approval_status = 'approved'
    )
    AND EXISTS (
      SELECT 1 FROM public.members m
      WHERE m.id = attendance.member_id
        AND m.gym_id = attendance.gym_id
    )
  );

CREATE POLICY attendance_delete_own ON public.attendance
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = attendance.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ));

-- PAYMENTS: fixes unqualified gym_id bug (uses m.gym_id = payments.gym_id)
CREATE POLICY payments_select_own ON public.payments
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = payments.gym_id
      AND g.owner_id = (SELECT auth.uid())
  ));

CREATE POLICY payments_insert_own ON public.payments
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.gyms g
      WHERE g.id = payments.gym_id
        AND g.owner_id = (SELECT auth.uid())
        AND g.approval_status = 'approved'
    )
    AND EXISTS (
      SELECT 1 FROM public.members m
      WHERE m.id = payments.member_id
        AND m.gym_id = payments.gym_id
    )
  );

CREATE POLICY payments_update_own ON public.payments
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = payments.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ))
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.gyms g
      WHERE g.id = payments.gym_id
        AND g.owner_id = (SELECT auth.uid())
        AND g.approval_status = 'approved'
    )
    AND EXISTS (
      SELECT 1 FROM public.members m
      WHERE m.id = payments.member_id
        AND m.gym_id = payments.gym_id
    )
  );

CREATE POLICY payments_delete_own ON public.payments
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = payments.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ));

-- EXPENSES
CREATE POLICY expenses_select_own ON public.expenses
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = expenses.gym_id
      AND g.owner_id = (SELECT auth.uid())
  ));

CREATE POLICY expenses_insert_own ON public.expenses
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = expenses.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ));

CREATE POLICY expenses_update_own ON public.expenses
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = expenses.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = expenses.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ));

CREATE POLICY expenses_delete_own ON public.expenses
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = expenses.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ));

-- ENQUIRIES
CREATE POLICY enquiries_select_own ON public.enquiries
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = enquiries.gym_id
      AND g.owner_id = (SELECT auth.uid())
  ));

CREATE POLICY enquiries_insert_own ON public.enquiries
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = enquiries.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ));

CREATE POLICY enquiries_update_own ON public.enquiries
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = enquiries.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = enquiries.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ));

CREATE POLICY enquiries_delete_own ON public.enquiries
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.gyms g
    WHERE g.id = enquiries.gym_id
      AND g.owner_id = (SELECT auth.uid())
      AND g.approval_status = 'approved'
  ));

COMMIT;

-- =============================================================================
-- ADMIN OPERATIONS CHEATSHEET (Run as postgres in Supabase SQL Editor)
--
-- 1) View pending gym applications:
--    SELECT id, gym_name, owner_id, approval_status, plan_tier, member_limit, created_at
--    FROM public.gyms
--    WHERE approval_status = 'pending'
--    ORDER BY created_at DESC;
--
-- 2) Approve a pending gym on the Free Tier (5-member limit):
--    UPDATE public.gyms
--    SET approval_status = 'approved', approved_at = now()
--    WHERE id = '<GYM_UUID>';
--
-- 3) Upgrade an approved gym to Pro (e.g., 500 members, 1 year):
--    UPDATE public.gyms
--    SET approval_status = 'approved',
--        plan_tier = 'pro',
--        member_limit = 500,
--        approved_at = COALESCE(approved_at, now()),
--        subscription_ends_at = now() + interval '1 year'
--    WHERE id = '<GYM_UUID>';
--
-- 4) Suspend a gym workspace (blocks writes immediately, preserves read/export):
--    UPDATE public.gyms
--    SET approval_status = 'suspended'
--    WHERE id = '<GYM_UUID>';
--
-- 5) Re-enable Super Admin Approval ('pending') & 5-Member Free Tier later:
--    a) Set in Vercel env vars:
--       VITE_ENFORCE_APPROVAL_GATE=true
--       VITE_ENFORCE_MEMBER_LIMIT=true
--    b) Update defaults in Postgres (and change INSERT defaults inside
--       public.protect_gym_commercial_fields() back to 'pending' and 5):
--       ALTER TABLE public.gyms ALTER COLUMN approval_status SET DEFAULT 'pending';
--       ALTER TABLE public.gyms ALTER COLUMN member_limit SET DEFAULT 5;
-- =============================================================================
