'use client';

import { createClient } from '@/lib/supabase/client';

interface TreatmentRecordData {
  customerName: string;
  siteAddress: string;
  technicianName: string;
  dateTime: string;
  gpsLat: number | null;
  gpsLng: number | null;
  gpsAccuracyM: number | null;
  pestSpecies: string[];
  treatmentChemical: string;
  chemicalConcentration: string;
  batchNumber: string;
  applicationMethod: string;
  ppeUsed: string;
  riskAssessmentNotes: string;
  followUpRequired: boolean;
  complianceReady: boolean;
  voiceTranscript?: string;
}

interface PhotoData {
  id: string;
  storagePath?: string;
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

export const recordService = {
  async finalizeRecord(
    recordData: TreatmentRecordData,
    photos: PhotoData[],
    workspaceId: string
  ): Promise<{ success: boolean; recordId?: string; error?: string }> {
    const supabase = createClient();
    
    try {
      // Verify authentication
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Validate compliance_ready is true
      if (!recordData.complianceReady) {
        return { success: false, error: 'Record must be compliance ready before finalizing' };
      }

      // Validate required fields
      const requiredFields = [
        'customerName',
        'siteAddress',
        'technicianName',
        'pestSpecies',
        'treatmentChemical',
        'chemicalConcentration',
        'batchNumber',
        'applicationMethod',
        'ppeUsed',
        'riskAssessmentNotes'
      ];

      for (const field of requiredFields) {
        if (!recordData[field as keyof TreatmentRecordData]) {
          return { success: false, error: `Missing required field: ${field}` };
        }
      }

      // Create record with treatment data
      const { data: record, error: recordError } = await supabase
        .from('records')
        .insert({
          workspace_id: workspaceId,
          created_by: user.id,
          title: `Treatment Record - ${recordData.customerName}`,
          description: `Treatment at ${recordData.siteAddress}`,
          status: 'approved',
          voice_transcript: recordData.voiceTranscript || null,
          customer_name: recordData.customerName,
          site_address: recordData.siteAddress,
          technician_name: recordData.technicianName,
          date_time: recordData.dateTime || new Date().toISOString(),
          gps_lat: recordData.gpsLat,
          gps_lng: recordData.gpsLng,
          gps_accuracy_m: recordData.gpsAccuracyM,
          pest_species: recordData.pestSpecies,
          treatment_chemical: recordData.treatmentChemical,
          chemical_concentration: recordData.chemicalConcentration,
          batch_number: recordData.batchNumber,
          application_method: recordData.applicationMethod,
          ppe_used: recordData.ppeUsed,
          risk_assessment_notes: recordData.riskAssessmentNotes,
          follow_up_required: recordData.followUpRequired,
          compliance_ready: recordData.complianceReady,
        })
        .select()
        .single();

      if (recordError) {
        if (isSchemaError(recordError)) {
          console.error('Schema error:', recordError.message);
          throw recordError;
        } else {
          console.log('Record creation error:', recordError.message);
          return { success: false, error: recordError.message };
        }
      }

      if (!record) {
        return { success: false, error: 'Failed to create record' };
      }

      // Link photos to the record
      if (photos.length > 0) {
        const photoUpdates = photos
          .filter(photo => photo.storagePath)
          .map(photo => ({
            record_id: record.id,
            storage_path: photo.storagePath!,
            file_name: photo.storagePath!.split('/').pop() || 'photo.jpg',
            uploaded_by: user.id,
          }));

        if (photoUpdates.length > 0) {
          const { error: photoError } = await supabase
            .from('record_photos')
            .insert(photoUpdates);

          if (photoError) {
            if (isSchemaError(photoError)) {
              console.error('Schema error:', photoError.message);
              throw photoError;
            } else {
              console.log('Photo linking error:', photoError.message);
            }
          }
        }
      }

      // Create audit log entry for record finalization
      const { error: auditError } = await supabase
        .from('record_events')
        .insert({
          record_id: record.id,
          user_id: user.id,
          event_type: 'record_finalized',
          event_data: {
            action: 'Record finalized',
            customer_name: recordData.customerName,
            site_address: recordData.siteAddress,
            technician_name: recordData.technicianName,
            photo_count: photos.length,
            compliance_ready: recordData.complianceReady,
          },
        });

      if (auditError) {
        if (isSchemaError(auditError)) {
          console.error('Schema error:', auditError.message);
          throw auditError;
        } else {
          console.log('Audit log error:', auditError.message);
        }
      }

      return { success: true, recordId: record.id };
    } catch (error: any) {
      console.log('Schema-related error:', error.message);
      throw error;
    }
  },
};

export const workspaceService = {
  async getAll() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    try {
      const { data, error } = await supabase
        .from('workspaces')
        .select(
          `
          *,
          owner:user_profiles!workspaces_owner_id_fkey(full_name, email),
          memberships(count)
        `
        )
        .order('created_at', { ascending: false });

      if (error) {
        if (isSchemaError(error)) {
          console.error('Schema error:', error.message);
          throw error;
        } else if (error.code === 'PGRST116') {
          return [];
        } else {
          console.log('Data error:', error.message);
          return [];
        }
      }

      return data || [];
    } catch (error: any) {
      if (isSchemaError(error)) {
        console.log('Schema-related error:', error.message);
        throw error;
      }
      return [];
    }
  },

  async create(name: string, description: string) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    try {
      const { data: workspace, error: workspaceError } = await supabase
        .from('workspaces')
        .insert({
          name,
          description,
          owner_id: user.id,
        })
        .select()
        .single();

      if (workspaceError) {
        if (isSchemaError(workspaceError)) {
          console.error('Schema error:', workspaceError.message);
          throw workspaceError;
        } else {
          console.log('Data error:', workspaceError.message);
          return null;
        }
      }

      const { error: membershipError } = await supabase
        .from('memberships')
        .insert({
          workspace_id: workspace.id,
          user_id: user.id,
          role: 'owner',
        });

      if (membershipError) {
        if (isSchemaError(membershipError)) {
          console.error('Schema error:', membershipError.message);
          throw membershipError;
        } else {
          console.log('Data error:', membershipError.message);
        }
      }

      return workspace;
    } catch (error: any) {
      if (isSchemaError(error)) {
        console.log('Schema-related error:', error.message);
        throw error;
      }
      return null;
    }
  },
};