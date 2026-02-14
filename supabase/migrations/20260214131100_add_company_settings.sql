-- =====================================================
-- Company Settings Migration
-- Tables: company_settings
-- Storage: company-logos bucket
-- Features: Company profile, technician details, document preferences, custom fields
-- =====================================================

-- 1. CREATE COMPANY SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.company_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE UNIQUE,
    company_name TEXT,
    company_logo_url TEXT,
    company_address TEXT,
    email_address TEXT,
    phone_number TEXT,
    abn TEXT,
    technician_name TEXT,
    technician_certification TEXT,
    document_layout_preference TEXT DEFAULT 'standard',
    document_branding_enabled BOOLEAN DEFAULT true,
    custom_fields JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. CREATE INDEXES
CREATE INDEX IF NOT EXISTS idx_company_settings_workspace_id ON public.company_settings(workspace_id);
CREATE INDEX IF NOT EXISTS idx_company_settings_custom_fields ON public.company_settings USING GIN(custom_fields);

-- 3. ENABLE RLS
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;

-- 4. RLS POLICIES
DROP POLICY IF EXISTS "workspace_members_view_company_settings" ON public.company_settings;
CREATE POLICY "workspace_members_view_company_settings"
ON public.company_settings
FOR SELECT
TO authenticated
USING (public.is_workspace_member(workspace_id));

DROP POLICY IF EXISTS "workspace_admins_manage_company_settings" ON public.company_settings;
CREATE POLICY "workspace_admins_manage_company_settings"
ON public.company_settings
FOR ALL
TO authenticated
USING (public.is_workspace_admin(workspace_id))
WITH CHECK (public.is_workspace_admin(workspace_id));

-- 5. TRIGGER FOR UPDATED_AT
DROP TRIGGER IF EXISTS handle_company_settings_updated_at ON public.company_settings;
CREATE TRIGGER handle_company_settings_updated_at
    BEFORE UPDATE ON public.company_settings
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 6. STORAGE BUCKET FOR COMPANY LOGOS
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'company-logos',
    'company-logos',
    true,
    2097152,
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml']::text[]
)
ON CONFLICT (id) DO NOTHING;

-- 7. STORAGE RLS POLICIES
DROP POLICY IF EXISTS "workspace_members_view_company_logos" ON storage.objects;
CREATE POLICY "workspace_members_view_company_logos"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'company-logos');

DROP POLICY IF EXISTS "workspace_admins_upload_company_logos" ON storage.objects;
CREATE POLICY "workspace_admins_upload_company_logos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'company-logos');

DROP POLICY IF EXISTS "workspace_admins_update_company_logos" ON storage.objects;
CREATE POLICY "workspace_admins_update_company_logos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'company-logos')
WITH CHECK (bucket_id = 'company-logos');

DROP POLICY IF EXISTS "workspace_admins_delete_company_logos" ON storage.objects;
CREATE POLICY "workspace_admins_delete_company_logos"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'company-logos');