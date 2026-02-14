'use client';

import { useState } from 'react';
import SettingsToast from '@/components/ui/SettingsToast';

interface DocumentPreferencesProps {
  settings: any;
  onSave: (data: any) => Promise<void>;
  saving: boolean;
}

export default function DocumentPreferences({ settings, onSave, saving }: DocumentPreferencesProps) {
  const [formData, setFormData] = useState({
    document_layout_preference: settings.document_layout_preference || 'standard',
    document_branding_enabled: settings.document_branding_enabled ?? true,
  });
  const [showToast, setShowToast] = useState(false);
  const [previousSettings, setPreviousSettings] = useState<any>(null);

  const handleLayoutChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, document_layout_preference: e.target.value }));
  };

  const handleBrandingToggle = () => {
    setFormData((prev) => ({ ...prev, document_branding_enabled: !prev.document_branding_enabled }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Store previous settings for undo
    setPreviousSettings({
      document_layout_preference: settings.document_layout_preference,
      document_branding_enabled: settings.document_branding_enabled,
    });

    await onSave(formData);
    setShowToast(true);
  };

  const handleUndo = async () => {
    if (previousSettings) {
      setFormData(previousSettings);
      await onSave(previousSettings);
      setPreviousSettings(null);
    }
  };

  return (
    <>
      {showToast && (
        <SettingsToast
          message="Settings saved successfully"
          onDismiss={() => setShowToast(false)}
          onUndo={handleUndo}
        />
      )}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-foreground mb-4">Document Preferences</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Layout Preference */}
          <div>
            <label htmlFor="document_layout_preference" className="block text-sm font-medium text-foreground mb-2">
              Report Layout
            </label>
            <select
              id="document_layout_preference"
              value={formData.document_layout_preference}
              onChange={handleLayoutChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="standard">Standard - Traditional layout with header and footer</option>
              <option value="compact">Compact - Condensed format for quick reference</option>
              <option value="detailed">Detailed - Comprehensive layout with all fields</option>
              <option value="minimal">Minimal - Clean layout with essential information only</option>
            </select>
            <p className="text-xs text-muted-foreground mt-1">
              Choose how compliance reports and certificates are formatted
            </p>
          </div>

          {/* Branding Toggle */}
          <div>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="block text-sm font-medium text-foreground">Include Company Branding</span>
                <span className="text-xs text-muted-foreground mt-1 block">
                  Add company logo and details to generated reports
                </span>
              </div>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={formData.document_branding_enabled}
                  onChange={handleBrandingToggle}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </div>
            </label>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : 'Save Document Preferences'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}