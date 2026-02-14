-- =====================================================
-- Migration: Add User Entitlement Fields for External Payment Funnel
-- Purpose: Support inurpc.com/pestguard payment integration
-- Tables Modified: user_profiles
-- Tables Created: audit_logs
-- =====================================================

-- 1. Add entitlement fields to user_profiles
ALTER TABLE public.user_profiles
ADD COLUMN IF NOT EXISTS plan TEXT DEFAULT 'free',
ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS current_period_end TIMESTAMPTZ DEFAULT NULL;

-- 2. Add constraint to validate plan values
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'user_profiles_plan_check'
    ) THEN
        ALTER TABLE public.user_profiles
        ADD CONSTRAINT user_profiles_plan_check 
        CHECK (plan IN ('free', 'pro'));
    END IF;
END $$;

-- 3. Add constraint to validate subscription_status values
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'user_profiles_subscription_status_check'
    ) THEN
        ALTER TABLE public.user_profiles
        ADD CONSTRAINT user_profiles_subscription_status_check 
        CHECK (subscription_status IS NULL OR subscription_status IN ('active', 'trialing', 'past_due', 'canceled'));
    END IF;
END $$;

-- 4. Create audit_logs table for entitlement tracking
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    event_data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. Add indexes for audit_logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_event_type ON public.audit_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at);

-- 6. Enable RLS on audit_logs
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 7. RLS policies for audit_logs
DROP POLICY IF EXISTS "users_view_own_audit_logs" ON public.audit_logs;
CREATE POLICY "users_view_own_audit_logs"
ON public.audit_logs
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "users_insert_own_audit_logs" ON public.audit_logs;
CREATE POLICY "users_insert_own_audit_logs"
ON public.audit_logs
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- 8. Update handle_new_user trigger to set default plan
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.user_profiles (id, email, full_name, avatar_url, phone, plan)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
        COALESCE(NEW.raw_user_meta_data->>'phone', ''),
        'free'
    );
    RETURN NEW;
END;
$$;

-- 9. Add comment for documentation
COMMENT ON COLUMN public.user_profiles.plan IS 'User plan tier: free or pro';
COMMENT ON COLUMN public.user_profiles.subscription_status IS 'Subscription status: active, trialing, past_due, canceled';
COMMENT ON COLUMN public.user_profiles.current_period_end IS 'End date of current subscription period';
COMMENT ON TABLE public.audit_logs IS 'Audit log for tracking entitlement events (opened_upgrade_link, entitlement_checked, pro_activated)';