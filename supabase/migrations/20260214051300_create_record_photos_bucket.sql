-- =====================================================
-- Supabase Storage Migration: Record Photos Bucket
-- Creates storage bucket for treatment record photos
-- =====================================================

-- Create storage bucket for record photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'record-photos',
    'record-photos',
    true,
    5242880, -- 5MB limit
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic']
)
ON CONFLICT (id) DO NOTHING;

-- Note: RLS is already enabled on storage.objects by default
-- No need to explicitly enable it

-- Policy: Allow authenticated users to upload photos
DROP POLICY IF EXISTS "authenticated_users_upload_record_photos" ON storage.objects;
CREATE POLICY "authenticated_users_upload_record_photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'record-photos'
    AND auth.uid() IS NOT NULL
);

-- Policy: Allow public read access to record photos
DROP POLICY IF EXISTS "public_read_record_photos" ON storage.objects;
CREATE POLICY "public_read_record_photos"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'record-photos');

-- Policy: Allow users to delete their own uploaded photos
DROP POLICY IF EXISTS "users_delete_own_record_photos" ON storage.objects;
CREATE POLICY "users_delete_own_record_photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'record-photos'
    AND auth.uid() = owner
);