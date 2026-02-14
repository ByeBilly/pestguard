-- =====================================================
-- Add Treatment Record Fields to Records Table
-- =====================================================

-- Add treatment-specific columns to records table
ALTER TABLE public.records
ADD COLUMN IF NOT EXISTS customer_name TEXT,
ADD COLUMN IF NOT EXISTS site_address TEXT,
ADD COLUMN IF NOT EXISTS technician_name TEXT,
ADD COLUMN IF NOT EXISTS date_time TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS gps_lat DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS gps_lng DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS gps_accuracy_m DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS pest_species TEXT[],
ADD COLUMN IF NOT EXISTS treatment_chemical TEXT,
ADD COLUMN IF NOT EXISTS chemical_concentration TEXT,
ADD COLUMN IF NOT EXISTS batch_number TEXT,
ADD COLUMN IF NOT EXISTS application_method TEXT,
ADD COLUMN IF NOT EXISTS ppe_used TEXT,
ADD COLUMN IF NOT EXISTS risk_assessment_notes TEXT,
ADD COLUMN IF NOT EXISTS follow_up_required BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS compliance_ready BOOLEAN DEFAULT false;

-- Add index for compliance_ready field for faster queries
CREATE INDEX IF NOT EXISTS idx_records_compliance_ready ON public.records(compliance_ready);

-- Add event type for record finalization
DROP TYPE IF EXISTS public.event_type CASCADE;
CREATE TYPE public.event_type AS ENUM (
  'created',
  'updated',
  'deleted',
  'status_changed',
  'photo_added',
  'photo_removed',
  'shared',
  'exported',
  'record_finalized'
);

-- Recreate policies that depend on event_type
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