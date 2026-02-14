'use client';

import { useState } from 'react';

interface CustomFieldsProps {
  settings: any;
  onSave: (data: any) => Promise<void>;
  saving: boolean;
}

export default function CustomFields({ settings, onSave, saving }: CustomFieldsProps) {
  const [customFields, setCustomFields] = useState<Record<string, string>>(
    settings.custom_fields || {}
  );
  const [newFieldKey, setNewFieldKey] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');

  const handleAddField = () => {
    if (!newFieldKey.trim()) return;
    setCustomFields((prev) => ({ ...prev, [newFieldKey]: newFieldValue }));
    setNewFieldKey('');
    setNewFieldValue('');
  };

  const handleRemoveField = (key: string) => {
    const updated = { ...customFields };
    delete updated[key];
    setCustomFields(updated);
  };

  const handleFieldValueChange = (key: string, value: string) => {
    setCustomFields((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({ custom_fields: customFields });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-semibold text-foreground mb-4">Custom Fields</h2>
      <p className="text-sm text-muted-foreground mb-4">
        Add custom fields to include additional information in your compliance reports
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Existing Custom Fields */}
        {Object.entries(customFields).length > 0 && (
          <div className="space-y-3">
            {Object.entries(customFields).map(([key, value]) => (
              <div key={key} className="flex items-center gap-3">
                <input
                  type="text"
                  value={key}
                  disabled
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
                <input
                  type="text"
                  value={value}
                  onChange={(e) => handleFieldValueChange(key, e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  placeholder="Field value"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveField(key)}
                  className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add New Field */}
        <div className="border-t border-gray-200 pt-4">
          <h3 className="text-sm font-medium text-foreground mb-3">Add New Field</h3>
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={newFieldKey}
              onChange={(e) => setNewFieldKey(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Field name (e.g., Insurance Number)"
            />
            <input
              type="text"
              value={newFieldValue}
              onChange={(e) => setNewFieldValue(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Field value"
            />
            <button
              type="button"
              onClick={handleAddField}
              disabled={!newFieldKey.trim()}
              className="px-4 py-2 bg-gray-100 text-foreground rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Save Custom Fields'}
          </button>
        </div>
      </form>
    </div>
  );
}