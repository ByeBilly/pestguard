'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import CompanyProfile from './components/CompanyProfile';
import TechnicianDetails from './components/TechnicianDetails';
import DocumentPreferences from './components/DocumentPreferences';
import CustomFields from './components/CustomFields';

interface CompanySettings {
  id: string;
  workspace_id: string;
  company_name: string | null;
  company_logo_url: string | null;
  company_address: string | null;
  email_address: string | null;
  phone_number: string | null;
  abn: string | null;
  technician_name: string | null;
  technician_certification: string | null;
  document_layout_preference: string;
  document_branding_enabled: boolean;
  custom_fields: Record<string, string>;
}

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const supabase = createClient();
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchSettings();
    }
  }, [user]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get user's workspace
      const { data: memberships, error: membershipError } = await supabase
        .from('memberships')
        .select('workspace_id')
        .eq('user_id', user?.id)
        .limit(1)
        .single();

      if (membershipError) throw membershipError;

      if (!memberships?.workspace_id) {
        throw new Error('No workspace found');
      }

      // Get company settings for workspace
      const { data: existingSettings, error: settingsError } = await supabase
        .from('company_settings')
        .select('*')
        .eq('workspace_id', memberships.workspace_id)
        .single();

      if (settingsError && settingsError.code !== 'PGRST116') {
        throw settingsError;
      }

      if (existingSettings) {
        setSettings(existingSettings);
      } else {
        // Create default settings
        const { data: newSettings, error: createError } = await supabase
          .from('company_settings')
          .insert({
            workspace_id: memberships.workspace_id,
            custom_fields: {},
          })
          .select()
          .single();

        if (createError) throw createError;
        setSettings(newSettings);
      }
    } catch (err: any) {
      console.error('Error fetching settings:', err);
      setError(err.message || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (updatedSettings: Partial<CompanySettings>) => {
    try {
      setSaving(true);
      setError(null);
      setSuccessMessage(null);

      if (!settings?.id) {
        throw new Error('Settings not initialized');
      }

      const { error: updateError } = await supabase
        .from('company_settings')
        .update(updatedSettings)
        .eq('id', settings.id);

      if (updateError) throw updateError;

      setSettings({ ...settings, ...updatedSettings } as CompanySettings);
      setSuccessMessage('Settings saved successfully');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error saving settings:', err);
      setError(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-white to-primary/10 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (error && !settings) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-white to-primary/10 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">{error}</p>
          <button
            onClick={fetchSettings}
            className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-white to-primary/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Company Settings</h1>
          <p className="text-muted-foreground mt-2">
            Configure your company profile and preferences for compliance reports
          </p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
            {successMessage}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
            {error}
          </div>
        )}

        {/* Settings Sections */}
        {settings && (
          <div className="space-y-6">
            <CompanyProfile settings={settings} onSave={handleSave} saving={saving} />
            <TechnicianDetails settings={settings} onSave={handleSave} saving={saving} />
            <DocumentPreferences settings={settings} onSave={handleSave} saving={saving} />
            <CustomFields settings={settings} onSave={handleSave} saving={saving} />
          </div>
        )}
      </div>
    </div>
  );
}