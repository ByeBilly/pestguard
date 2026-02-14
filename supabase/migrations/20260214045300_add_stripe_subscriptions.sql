-- =====================================================
-- Supabase Migration: Add Stripe Subscription Fields
-- Purpose: Track Stripe subscription data and workspace plans
-- =====================================================

-- 1. Add Stripe fields to subscriptions table
ALTER TABLE public.subscriptions
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT,
ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS stripe_price_id TEXT,
ADD COLUMN IF NOT EXISTS current_period_start TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS current_period_end TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS cancel_at_period_end BOOLEAN DEFAULT false;

-- 2. Add workspace_id to subscriptions for workspace-level plans
ALTER TABLE public.subscriptions
ADD COLUMN IF NOT EXISTS workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE;

-- 3. Add plan field to workspaces table
ALTER TABLE public.workspaces
ADD COLUMN IF NOT EXISTS plan TEXT DEFAULT 'FREE';

-- 4. Create indexes for Stripe fields
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_customer_id ON public.subscriptions(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON public.subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_workspace_id ON public.subscriptions(workspace_id);
CREATE INDEX IF NOT EXISTS idx_workspaces_plan ON public.workspaces(plan);

-- 5. Update RLS policies for subscriptions (workspace-based access)
DROP POLICY IF EXISTS "users_view_workspace_subscriptions" ON public.subscriptions;
CREATE POLICY "users_view_workspace_subscriptions"
ON public.subscriptions
FOR SELECT
TO authenticated
USING (
  workspace_id IN (
    SELECT workspace_id FROM public.memberships WHERE user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "workspace_admins_manage_subscriptions" ON public.subscriptions;
CREATE POLICY "workspace_admins_manage_subscriptions"
ON public.subscriptions
FOR ALL
TO authenticated
USING (
  workspace_id IN (
    SELECT workspace_id FROM public.memberships 
    WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
  )
)
WITH CHECK (
  workspace_id IN (
    SELECT workspace_id FROM public.memberships 
    WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
  )
);

-- 6. Update existing subscriptions to set default workspace (first workspace of user)
DO $$
DECLARE
  sub_record RECORD;
  first_workspace_id UUID;
BEGIN
  FOR sub_record IN SELECT id, user_id FROM public.subscriptions WHERE workspace_id IS NULL
  LOOP
    SELECT workspace_id INTO first_workspace_id 
    FROM public.memberships 
    WHERE user_id = sub_record.user_id 
    LIMIT 1;
    
    IF first_workspace_id IS NOT NULL THEN
      UPDATE public.subscriptions 
      SET workspace_id = first_workspace_id 
      WHERE id = sub_record.id;
    END IF;
  END LOOP;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Failed to update existing subscriptions: %', SQLERRM;
END $$;