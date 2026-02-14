-- =====================================================
-- Supabase Database Migration: Records Management System
-- Tables: users, workspaces, memberships, records, record_photos, record_events, subscriptions
-- Features: RLS policies, indexes, triggers, mock data
-- =====================================================

-- 1. TYPES (ENUMs)
DROP TYPE IF EXISTS public.membership_role CASCADE;
CREATE TYPE public.membership_role AS ENUM ('owner', 'admin', 'member', 'viewer');

DROP TYPE IF EXISTS public.record_status CASCADE;
CREATE TYPE public.record_status AS ENUM ('draft', 'pending', 'approved', 'rejected', 'archived');

DROP TYPE IF EXISTS public.event_type CASCADE;
CREATE TYPE public.event_type AS ENUM ('created', 'updated', 'deleted', 'status_changed', 'photo_added', 'photo_removed', 'shared', 'exported');

DROP TYPE IF EXISTS public.subscription_status CASCADE;
CREATE TYPE public.subscription_status AS ENUM ('active', 'cancelled', 'expired', 'trial');

-- 2. CORE TABLES

-- User Profiles Table
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Workspaces Table
CREATE TABLE IF NOT EXISTS public.workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    owner_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Workspace Memberships Table (Junction table for users and workspaces)
CREATE TABLE IF NOT EXISTS public.memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    role public.membership_role DEFAULT 'member'::public.membership_role,
    joined_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(workspace_id, user_id)
);

-- Records Table
CREATE TABLE IF NOT EXISTS public.records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    status public.record_status DEFAULT 'draft'::public.record_status,
    voice_transcript TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Record Photos Table
CREATE TABLE IF NOT EXISTS public.record_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    record_id UUID REFERENCES public.records(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER,
    mime_type TEXT,
    uploaded_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    uploaded_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Record Events Table (Audit Log)
CREATE TABLE IF NOT EXISTS public.record_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    record_id UUID REFERENCES public.records(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    event_type public.event_type NOT NULL,
    event_data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Subscriptions Table
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    plan_name TEXT NOT NULL,
    status public.subscription_status DEFAULT 'trial'::public.subscription_status,
    started_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. INDEXES

CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_workspaces_owner_id ON public.workspaces(owner_id);
CREATE INDEX IF NOT EXISTS idx_memberships_workspace_id ON public.memberships(workspace_id);
CREATE INDEX IF NOT EXISTS idx_memberships_user_id ON public.memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_records_workspace_id ON public.records(workspace_id);
CREATE INDEX IF NOT EXISTS idx_records_created_at ON public.records(created_at);
CREATE INDEX IF NOT EXISTS idx_records_created_by ON public.records(created_by);
CREATE INDEX IF NOT EXISTS idx_records_status ON public.records(status);
CREATE INDEX IF NOT EXISTS idx_record_photos_record_id ON public.record_photos(record_id);
CREATE INDEX IF NOT EXISTS idx_record_events_record_id ON public.record_events(record_id);
CREATE INDEX IF NOT EXISTS idx_record_events_created_at ON public.record_events(created_at);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON public.subscriptions(user_id);

-- 4. FUNCTIONS (BEFORE RLS POLICIES)

-- Trigger function to create user profile when auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO public.user_profiles (id, email, full_name, avatar_url, phone)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
        COALESCE(NEW.raw_user_meta_data->>'phone', '')
    );
    RETURN NEW;
END;
$$;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

-- Function to check workspace membership
CREATE OR REPLACE FUNCTION public.is_workspace_member(workspace_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.memberships
        WHERE workspace_id = workspace_uuid
        AND user_id = auth.uid()
    )
$$;

-- Function to check workspace admin/owner
CREATE OR REPLACE FUNCTION public.is_workspace_admin(workspace_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.memberships
        WHERE workspace_id = workspace_uuid
        AND user_id = auth.uid()
        AND role IN ('owner', 'admin')
    )
$$;

-- 5. ENABLE RLS

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.record_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.record_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- 6. RLS POLICIES

-- User Profiles Policies
DROP POLICY IF EXISTS "users_manage_own_user_profiles" ON public.user_profiles;
CREATE POLICY "users_manage_own_user_profiles"
ON public.user_profiles
FOR ALL
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "users_view_all_profiles" ON public.user_profiles;
CREATE POLICY "users_view_all_profiles"
ON public.user_profiles
FOR SELECT
TO authenticated
USING (true);

-- Workspaces Policies
DROP POLICY IF EXISTS "users_view_workspace_if_member" ON public.workspaces;
CREATE POLICY "users_view_workspace_if_member"
ON public.workspaces
FOR SELECT
TO authenticated
USING (public.is_workspace_member(id));

DROP POLICY IF EXISTS "users_create_workspaces" ON public.workspaces;
CREATE POLICY "users_create_workspaces"
ON public.workspaces
FOR INSERT
TO authenticated
WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "workspace_admins_update" ON public.workspaces;
CREATE POLICY "workspace_admins_update"
ON public.workspaces
FOR UPDATE
TO authenticated
USING (public.is_workspace_admin(id))
WITH CHECK (public.is_workspace_admin(id));

DROP POLICY IF EXISTS "workspace_owners_delete" ON public.workspaces;
CREATE POLICY "workspace_owners_delete"
ON public.workspaces
FOR DELETE
TO authenticated
USING (owner_id = auth.uid());

-- Memberships Policies
DROP POLICY IF EXISTS "users_view_memberships_if_member" ON public.memberships;
CREATE POLICY "users_view_memberships_if_member"
ON public.memberships
FOR SELECT
TO authenticated
USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "workspace_admins_manage_memberships" ON public.memberships;
CREATE POLICY "workspace_admins_manage_memberships"
ON public.memberships
FOR ALL
TO authenticated
USING (public.is_workspace_admin(workspace_id))
WITH CHECK (public.is_workspace_admin(workspace_id));

-- Records Policies
DROP POLICY IF EXISTS "users_view_workspace_records" ON public.records;
CREATE POLICY "users_view_workspace_records"
ON public.records
FOR SELECT
TO authenticated
USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "users_create_workspace_records" ON public.records;
CREATE POLICY "users_create_workspace_records"
ON public.records
FOR INSERT
TO authenticated
WITH CHECK (public.is_workspace_member(workspace_id) AND created_by = auth.uid());

DROP POLICY IF EXISTS "users_update_own_records" ON public.records;
CREATE POLICY "users_update_own_records"
ON public.records
FOR UPDATE
TO authenticated
USING (created_by = auth.uid() OR public.is_workspace_admin(workspace_id))
WITH CHECK (created_by = auth.uid() OR public.is_workspace_admin(workspace_id));

DROP POLICY IF EXISTS "users_delete_own_records" ON public.records;
CREATE POLICY "users_delete_own_records"
ON public.records
FOR DELETE
TO authenticated
USING (created_by = auth.uid() OR public.is_workspace_admin(workspace_id));

-- Record Photos Policies
DROP POLICY IF EXISTS "users_view_workspace_record_photos" ON public.record_photos;
CREATE POLICY "users_view_workspace_record_photos"
ON public.record_photos
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.records r
        WHERE r.id = record_id
        AND public.is_workspace_member(r.workspace_id)
    )
);

DROP POLICY IF EXISTS "users_upload_record_photos" ON public.record_photos;
CREATE POLICY "users_upload_record_photos"
ON public.record_photos
FOR INSERT
TO authenticated
WITH CHECK (
    uploaded_by = auth.uid()
    AND EXISTS (
        SELECT 1 FROM public.records r
        WHERE r.id = record_id
        AND public.is_workspace_member(r.workspace_id)
    )
);

DROP POLICY IF EXISTS "users_delete_own_photos" ON public.record_photos;
CREATE POLICY "users_delete_own_photos"
ON public.record_photos
FOR DELETE
TO authenticated
USING (
    uploaded_by = auth.uid()
    OR EXISTS (
        SELECT 1 FROM public.records r
        WHERE r.id = record_id
        AND public.is_workspace_admin(r.workspace_id)
    )
);

-- Record Events Policies (Audit Log - Read Only for members)
DROP POLICY IF EXISTS "users_view_workspace_record_events" ON public.record_events;
CREATE POLICY "users_view_workspace_record_events"
ON public.record_events
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.records r
        WHERE r.id = record_id
        AND public.is_workspace_member(r.workspace_id)
    )
);

DROP POLICY IF EXISTS "system_create_record_events" ON public.record_events;
CREATE POLICY "system_create_record_events"
ON public.record_events
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Subscriptions Policies
DROP POLICY IF EXISTS "users_manage_own_subscriptions" ON public.subscriptions;
CREATE POLICY "users_manage_own_subscriptions"
ON public.subscriptions
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- 7. TRIGGERS

-- Trigger to create user profile on auth user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Triggers to update updated_at timestamp
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON public.user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS update_workspaces_updated_at ON public.workspaces;
CREATE TRIGGER update_workspaces_updated_at
    BEFORE UPDATE ON public.workspaces
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS update_records_updated_at ON public.records;
CREATE TRIGGER update_records_updated_at
    BEFORE UPDATE ON public.records
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS update_subscriptions_updated_at ON public.subscriptions;
CREATE TRIGGER update_subscriptions_updated_at
    BEFORE UPDATE ON public.subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 8. MOCK DATA

DO $$
DECLARE
    admin_uuid UUID := gen_random_uuid();
    user1_uuid UUID := gen_random_uuid();
    user2_uuid UUID := gen_random_uuid();
    workspace1_uuid UUID := gen_random_uuid();
    workspace2_uuid UUID := gen_random_uuid();
    record1_uuid UUID := gen_random_uuid();
    record2_uuid UUID := gen_random_uuid();
    record3_uuid UUID := gen_random_uuid();
BEGIN
    -- Create auth users (trigger creates user_profiles automatically)
    INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
        is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
        recovery_token, recovery_sent_at, email_change_token_new, email_change,
        email_change_sent_at, email_change_token_current, email_change_confirm_status,
        reauthentication_token, reauthentication_sent_at, phone, phone_change,
        phone_change_token, phone_change_sent_at
    ) VALUES
        (admin_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'admin@example.com', crypt('password123', gen_salt('bf', 10)), now(), now(), now(),
         jsonb_build_object('full_name', 'Admin User', 'phone', '+1234567890'),
         jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        (user1_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'john@example.com', crypt('password123', gen_salt('bf', 10)), now(), now(), now(),
         jsonb_build_object('full_name', 'John Smith', 'phone', '+1234567891'),
         jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        (user2_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'sarah@example.com', crypt('password123', gen_salt('bf', 10)), now(), now(), now(),
         jsonb_build_object('full_name', 'Sarah Johnson', 'phone', '+1234567892'),
         jsonb_build_object('provider', 'email', 'providers', ARRAY['email']::TEXT[]),
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null)
    ON CONFLICT (id) DO NOTHING;

    -- Create workspaces
    INSERT INTO public.workspaces (id, name, description, owner_id, settings) VALUES
        (workspace1_uuid, 'Acme Corporation', 'Main workspace for Acme Corp records', admin_uuid, jsonb_build_object('theme', 'light', 'notifications', true)),
        (workspace2_uuid, 'Tech Startup Inc', 'Startup workspace for project records', user1_uuid, jsonb_build_object('theme', 'dark', 'notifications', false))
    ON CONFLICT (id) DO NOTHING;

    -- Create memberships
    INSERT INTO public.memberships (workspace_id, user_id, role) VALUES
        (workspace1_uuid, admin_uuid, 'owner'::public.membership_role),
        (workspace1_uuid, user1_uuid, 'admin'::public.membership_role),
        (workspace1_uuid, user2_uuid, 'member'::public.membership_role),
        (workspace2_uuid, user1_uuid, 'owner'::public.membership_role),
        (workspace2_uuid, user2_uuid, 'member'::public.membership_role)
    ON CONFLICT (workspace_id, user_id) DO NOTHING;

    -- Create records
    INSERT INTO public.records (id, workspace_id, created_by, title, description, status, voice_transcript, metadata) VALUES
        (record1_uuid, workspace1_uuid, admin_uuid, 'Q1 Safety Inspection', 'Quarterly safety inspection for warehouse facility', 'approved'::public.record_status, 'All safety equipment checked and verified operational', jsonb_build_object('location', 'Warehouse A', 'inspector', 'Admin User')),
        (record2_uuid, workspace1_uuid, user1_uuid, 'Equipment Maintenance Log', 'Monthly maintenance check for production equipment', 'pending'::public.record_status, 'Equipment running smoothly, minor adjustments needed', jsonb_build_object('location', 'Production Floor', 'equipment_id', 'EQ-001')),
        (record3_uuid, workspace2_uuid, user1_uuid, 'Project Milestone Review', 'Review of project deliverables and timeline', 'draft'::public.record_status, 'Team meeting notes and action items discussed', jsonb_build_object('project', 'Alpha Launch', 'attendees', 3))
    ON CONFLICT (id) DO NOTHING;

    -- Create record photos
    INSERT INTO public.record_photos (record_id, storage_path, file_name, file_size, mime_type, uploaded_by) VALUES
        (record1_uuid, 'records/warehouse-inspection-1.jpg', 'warehouse-inspection-1.jpg', 2048576, 'image/jpeg', admin_uuid),
        (record1_uuid, 'records/warehouse-inspection-2.jpg', 'warehouse-inspection-2.jpg', 1843200, 'image/jpeg', admin_uuid),
        (record2_uuid, 'records/equipment-check.jpg', 'equipment-check.jpg', 1536000, 'image/jpeg', user1_uuid)
    ON CONFLICT (id) DO NOTHING;

    -- Create record events (audit log)
    INSERT INTO public.record_events (record_id, user_id, event_type, event_data) VALUES
        (record1_uuid, admin_uuid, 'created'::public.event_type, jsonb_build_object('action', 'Record created')),
        (record1_uuid, admin_uuid, 'photo_added'::public.event_type, jsonb_build_object('photo_count', 2)),
        (record1_uuid, admin_uuid, 'status_changed'::public.event_type, jsonb_build_object('from', 'draft', 'to', 'approved')),
        (record2_uuid, user1_uuid, 'created'::public.event_type, jsonb_build_object('action', 'Record created')),
        (record2_uuid, user1_uuid, 'photo_added'::public.event_type, jsonb_build_object('photo_count', 1)),
        (record3_uuid, user1_uuid, 'created'::public.event_type, jsonb_build_object('action', 'Record created'))
    ON CONFLICT (id) DO NOTHING;

    -- Create subscriptions
    INSERT INTO public.subscriptions (user_id, plan_name, status, expires_at) VALUES
        (admin_uuid, 'Enterprise', 'active'::public.subscription_status, now() + interval '1 year'),
        (user1_uuid, 'Professional', 'active'::public.subscription_status, now() + interval '6 months'),
        (user2_uuid, 'Basic', 'trial'::public.subscription_status, now() + interval '14 days')
    ON CONFLICT (id) DO NOTHING;

EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Mock data insertion failed: %', SQLERRM;
END $$;