'use client';

import { useState } from 'react';
import { validateTechnicianName, ValidationResult } from '@/lib/utils/validation';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';
import SettingsToast from '@/components/ui/SettingsToast';

interface TechnicianDetailsProps {
  settings: any;
  onSave: (data: any) => Promise<void>;
  saving: boolean;
}

export default function TechnicianDetails({ settings, onSave, saving }: TechnicianDetailsProps) {
  const [formData, setFormData] = useState({
    technician_name: settings.technician_name || '',
    technician_certification: settings.technician_certification || '',
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [validation, setValidation] = useState<{ technician_name: ValidationResult }>({
    technician_name: { isValid: true },
  });
  const [showToast, setShowToast] = useState(false);
  const [previousSettings, setPreviousSettings] = useState<any>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Validate on change if field has been touched
    if (touched[name] && name === 'technician_name') {
      const result = validateTechnicianName(value);
      setValidation((prev) => ({ ...prev, technician_name: result }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    
    if (name === 'technician_name') {
      const result = validateTechnicianName(value);
      setValidation((prev) => ({ ...prev, technician_name: result }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark technician_name as touched
    setTouched({ technician_name: true });

    // Validate technician name
    const technicianNameValid = validateTechnicianName(formData.technician_name);
    setValidation({ technician_name: technicianNameValid });

    if (!technicianNameValid.isValid) {
      return;
    }

    // Store previous settings for undo
    setPreviousSettings({
      technician_name: settings.technician_name,
      technician_certification: settings.technician_certification,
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

  const showValidation = touched['technician_name'];
  const validationResult = validation.technician_name;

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
        <h2 className="text-xl font-semibold text-foreground mb-4">Technician Details</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Technician Name */}
          <div>
            <label htmlFor="technician_name" className="block text-sm font-medium text-foreground mb-2">
              Technician Name
            </label>
            <div className="relative">
              <input
                type="text"
                id="technician_name"
                name="technician_name"
                value={formData.technician_name}
                onChange={handleInputChange}
                onBlur={handleBlur}
                className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
                  showValidation
                    ? validationResult.isValid
                      ? 'border-green-500' :'border-red-500' :'border-gray-300'
                }`}
                placeholder="John Smith"
              />
              {showValidation && (
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  {validationResult.isValid ? (
                    <CheckCircleIcon className="h-5 w-5 text-green-500" />
                  ) : (
                    <XCircleIcon className="h-5 w-5 text-red-500" />
                  )}
                </div>
              )}
            </div>
            {showValidation && !validationResult.isValid && validationResult.error && (
              <p className="mt-1 text-sm text-red-600">{validationResult.error}</p>
            )}
          </div>

          {/* Technician Certification */}
          <div>
            <label htmlFor="technician_certification" className="block text-sm font-medium text-foreground mb-2">
              Certification & Licenses
            </label>
            <textarea
              id="technician_certification"
              name="technician_certification"
              value={formData.technician_certification}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="License Number: PC12345&#10;Certification: Certified Pest Control Technician&#10;Expiry Date: 31/12/2025"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Include license numbers, certifications, and expiry dates
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : 'Save Technician Details'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}