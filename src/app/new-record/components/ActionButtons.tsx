'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { recordService } from '@/lib/services/recordService';
import { createClient } from '@/lib/supabase/client';

interface RecordData {
  customer_name: string;
  site_address: string;
  technician_name: string;
  date_time: string;
  gps_lat: number | null;
  gps_lng: number | null;
  gps_accuracy_m: number | null;
  pest_species: string[];
  treatment_chemical: string;
  chemical_concentration: string;
  batch_number: string;
  application_method: string;
  ppe_used: string;
  risk_assessment_notes: string;
  follow_up_required: boolean;
}

interface PhotoData {
  id: string;
  url: string;
  file: File;
  storagePath?: string;
}

interface ActionButtonsProps {
  formData: RecordData;
  photos: PhotoData[];
  complianceReady: boolean;
  transcript: string;
}

function isSchemaError(error: any): boolean {
  if (!error) return false;
  
  if (error.code && typeof error.code === 'string') {
    const errorClass = error.code.substring(0, 2);
    if (errorClass === '42' || errorClass === '08') {
      return true;
    }
    if (errorClass === '23') {
      return false;
    }
  }
  
  if (error.message) {
    const schemaErrorPatterns = [
      /relation.*does not exist/i,
      /column.*does not exist/i,
      /function.*does not exist/i,
      /syntax error/i,
      /invalid.*syntax/i,
      /type.*does not exist/i,
      /undefined.*column/i,
      /undefined.*table/i,
      /undefined.*function/i,
    ];
    
    return schemaErrorPatterns.some(pattern => pattern.test(error.message));
  }
  
  return false;
}

export default function ActionButtons({ formData, photos, complianceReady, transcript }: ActionButtonsProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const handleFinalizeRecord = async () => {
    setError(null);
    setIsSubmitting(true);

    try {
      // Validate compliance ready
      if (!complianceReady) {
        setError('Please complete all compliance checklist items before finalizing');
        setIsSubmitting(false);
        return;
      }

      // Get user's workspace
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('You must be logged in to finalize a record');
        setIsSubmitting(false);
        return;
      }

      // Get user's first workspace membership
      const { data: memberships, error: membershipError } = await supabase
        .from('memberships')
        .select('workspace_id')
        .eq('user_id', user.id)
        .limit(1)
        .single();

      if (membershipError) {
        if (isSchemaError(membershipError)) {
          console.error('Schema error:', membershipError.message);
          throw membershipError;
        } else {
          setError('Could not find workspace. Please contact support.');
          setIsSubmitting(false);
          return;
        }
      }

      if (!memberships?.workspace_id) {
        setError('No workspace found. Please contact support.');
        setIsSubmitting(false);
        return;
      }

      // Prepare treatment record data
      const treatmentData = {
        customerName: formData.customer_name,
        siteAddress: formData.site_address,
        technicianName: formData.technician_name,
        dateTime: formData.date_time || new Date().toISOString(),
        gpsLat: formData.gps_lat,
        gpsLng: formData.gps_lng,
        gpsAccuracyM: formData.gps_accuracy_m,
        pestSpecies: formData.pest_species,
        treatmentChemical: formData.treatment_chemical,
        chemicalConcentration: formData.chemical_concentration,
        batchNumber: formData.batch_number,
        applicationMethod: formData.application_method,
        ppeUsed: formData.ppe_used,
        riskAssessmentNotes: formData.risk_assessment_notes,
        followUpRequired: formData.follow_up_required,
        complianceReady: complianceReady,
        voiceTranscript: transcript,
      };

      // Submit record
      const result = await recordService.finalizeRecord(
        treatmentData,
        photos,
        memberships.workspace_id
      );

      if (result.success) {
        // Redirect to records page on success
        router.push('/records');
      } else {
        setError(result.error || 'Failed to finalize record');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-8 bg-slate-900 border border-slate-800 rounded-[2rem] shadow-industrial space-y-6 reveal">
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
          <p className="text-xs font-bold text-red-500 uppercase tracking-tight">{error}</p>
        </div>
      )}
      <div className="flex flex-col gap-4">
        <button 
          className="w-full bg-slate-800 text-slate-300 px-8 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-700 transition-all border border-slate-700"
          disabled={isSubmitting}
        >
          Save Draft
        </button>
        <button
          onClick={handleFinalizeRecord}
          disabled={isSubmitting || !complianceReady}
          className="w-full bg-primary text-white px-8 py-6 rounded-2xl font-black uppercase tracking-[0.2em] text-sm text-center hover:bg-orange-600 transition-all active:scale-95 shadow-lg disabled:opacity-30 disabled:cursor-not-allowed border-b-4 border-orange-700 active:border-b-0"
        >
          {isSubmitting ? 'Syncing...' : 'Finalize Record'}
        </button>
      </div>
      {!complianceReady && (
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest text-center">
          Checklist verification required for sync
        </p>
      )}
    </div>
  );
}