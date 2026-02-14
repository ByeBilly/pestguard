'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

function isSchemaError(error: any): boolean {
  if (!error) return false;

  if (error.code && typeof error.code === 'string') {
    const errorClass = error.code.substring(0, 2);
    if (errorClass === '42') return true;
    if (errorClass === '23') return false;
    if (errorClass === '08') return true;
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
    return schemaErrorPatterns.some((pattern) => pattern.test(error.message));
  }

  return false;
}

export async function createRecord(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error('Not authenticated');

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const workspaceId = formData.get('workspaceId') as string;
  const voiceTranscript = formData.get('voiceTranscript') as string;

  try {
    const { data, error } = await supabase
      .from('records')
      .insert({
        workspace_id: workspaceId,
        created_by: user.id,
        title,
        description,
        voice_transcript: voiceTranscript || null,
        status: 'draft',
      })
      .select()
      .single();

    if (error) {
      if (isSchemaError(error)) {
        console.error('Schema error:', error.message);
        throw error;
      } else {
        throw new Error(error.message);
      }
    }

    revalidatePath('/records');
    revalidatePath('/dashboard');
    return { success: true, data };
  } catch (error: any) {
    if (isSchemaError(error)) {
      console.log('Schema-related error:', error.message);
      throw error;
    }
    throw error;
  }
}

export async function uploadRecordPhoto(
  recordId: string,
  file: File
): Promise<{ success: boolean; data?: any; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false, error: 'Not authenticated' };

  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${recordId}-${Date.now()}.${fileExt}`;
    const filePath = `records/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('record-photos')
      .upload(filePath, file);

    if (uploadError) {
      if (isSchemaError(uploadError)) {
        console.error('Schema error:', uploadError.message);
        throw uploadError;
      } else {
        return { success: false, error: uploadError.message };
      }
    }

    const { data, error: dbError } = await supabase
      .from('record_photos')
      .insert({
        record_id: recordId,
        storage_path: filePath,
        file_name: file.name,
        file_size: file.size,
        mime_type: file.type,
        uploaded_by: user.id,
      })
      .select()
      .single();

    if (dbError) {
      if (isSchemaError(dbError)) {
        console.error('Schema error:', dbError.message);
        throw dbError;
      } else {
        return { success: false, error: dbError.message };
      }
    }

    revalidatePath('/records');
    return { success: true, data };
  } catch (error: any) {
    if (isSchemaError(error)) {
      console.log('Schema-related error:', error.message);
      throw error;
    }
    return { success: false, error: error.message };
  }
}