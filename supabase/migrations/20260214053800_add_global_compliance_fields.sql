-- =====================================================
-- Add Global Regulatory Compliance Fields
-- =====================================================
-- This migration adds comprehensive compliance fields required for
-- international pest control regulations (EPA, EU, APVMA, etc.)

-- CERTIFICATE & INTEGRITY FIELDS
ALTER TABLE public.records
ADD COLUMN IF NOT EXISTS certificate_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS integrity_hash TEXT,
ADD COLUMN IF NOT EXISTS digital_signature TEXT;

-- ENVIRONMENTAL DATA (required by many jurisdictions)
ALTER TABLE public.records
ADD COLUMN IF NOT EXISTS weather_temperature DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS weather_wind_speed DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS weather_humidity DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS weather_conditions TEXT;

-- APPLICATION DETAILS (EPA, EU, APVMA requirements)
ALTER TABLE public.records
ADD COLUMN IF NOT EXISTS area_treated_sqm DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS equipment_used TEXT,
ADD COLUMN IF NOT EXISTS dilution_rate TEXT,
ADD COLUMN IF NOT EXISTS total_chemical_used_ml DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS re_entry_interval_hours INTEGER,
ADD COLUMN IF NOT EXISTS signal_strength INTEGER;

-- AI VERIFICATION & GROUNDING (JSON storage for complex data)
ALTER TABLE public.records
ADD COLUMN IF NOT EXISTS regulatory_grounding_results JSONB,
ADD COLUMN IF NOT EXISTS maps_grounding_results JSONB,
ADD COLUMN IF NOT EXISTS pest_verification_results JSONB,
ADD COLUMN IF NOT EXISTS verification_confidence_score INTEGER CHECK (verification_confidence_score >= 0 AND verification_confidence_score <= 100),
ADD COLUMN IF NOT EXISTS regional_compliance_flags JSONB,
ADD COLUMN IF NOT EXISTS missing_fields_by_region JSONB;

-- WITNESS & AUDIT FIELDS
ALTER TABLE public.records
ADD COLUMN IF NOT EXISTS witness_name TEXT,
ADD COLUMN IF NOT EXISTS witness_signature TEXT,
ADD COLUMN IF NOT EXISTS site_contact_name TEXT,
ADD COLUMN IF NOT EXISTS site_contact_phone TEXT;

-- REGIONAL DETECTION FIELDS
ALTER TABLE public.records
ADD COLUMN IF NOT EXISTS detected_region TEXT,
ADD COLUMN IF NOT EXISTS detected_regulations TEXT[],
ADD COLUMN IF NOT EXISTS language_used TEXT;

-- Create indexes for frequently queried compliance fields
CREATE INDEX IF NOT EXISTS idx_records_certificate_id ON public.records(certificate_id);
CREATE INDEX IF NOT EXISTS idx_records_detected_region ON public.records(detected_region);
CREATE INDEX IF NOT EXISTS idx_records_verification_confidence ON public.records(verification_confidence_score);
CREATE INDEX IF NOT EXISTS idx_records_regional_compliance ON public.records USING GIN (regional_compliance_flags);
CREATE INDEX IF NOT EXISTS idx_records_regulatory_grounding ON public.records USING GIN (regulatory_grounding_results);

-- Add comment for documentation
COMMENT ON COLUMN public.records.certificate_id IS 'Unique compliance certificate number for finalized records';
COMMENT ON COLUMN public.records.integrity_hash IS 'Cryptographic hash for record immutability verification';
COMMENT ON COLUMN public.records.digital_signature IS 'Technician digital signature data';
COMMENT ON COLUMN public.records.regulatory_grounding_results IS 'JSON: Google Search results for regional pesticide laws';
COMMENT ON COLUMN public.records.maps_grounding_results IS 'JSON: Google Maps site verification data';
COMMENT ON COLUMN public.records.pest_verification_results IS 'JSON: AI visual verification vs voice notes';
COMMENT ON COLUMN public.records.verification_confidence_score IS 'AI confidence score (0-100) for pest identification';
COMMENT ON COLUMN public.records.regional_compliance_flags IS 'JSON: Jurisdiction-specific requirements met';
COMMENT ON COLUMN public.records.missing_fields_by_region IS 'JSON: Required fields missing for detected region';
COMMENT ON COLUMN public.records.detected_region IS 'Country/state detected from GPS coordinates';
COMMENT ON COLUMN public.records.detected_regulations IS 'Array of applicable regulation codes (EPA, EU, APVMA, etc.)';
COMMENT ON COLUMN public.records.language_used IS 'Language used for voice capture (for multilingual support)';