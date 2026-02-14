'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { validateCompanyName, validateABN, validatePhoneNumber, validateEmail, ValidationResult } from '@/lib/utils/validation';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';
import SettingsToast from '@/components/ui/SettingsToast';

interface CompanyProfileProps {
  settings: any;
  onSave: (data: any) => Promise<void>;
  saving: boolean;
}

interface ValidationState {
  company_name: ValidationResult;
  email_address: ValidationResult;
  phone_number: ValidationResult;
  abn: ValidationResult;
}

export default function CompanyProfile({ settings, onSave, saving }: CompanyProfileProps) {
  const supabase = createClient();
  const [formData, setFormData] = useState({
    company_name: settings.company_name || '',
    company_address: settings.company_address || '',
    email_address: settings.email_address || '',
    phone_number: settings.phone_number || '',
    abn: settings.abn || '',
  });
  const [uploading, setUploading] = useState(false);
  const [logoUrl, setLogoUrl] = useState(settings.company_logo_url || '');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [validation, setValidation] = useState<ValidationState>({
    company_name: { isValid: true },
    email_address: { isValid: true },
    phone_number: { isValid: true },
    abn: { isValid: true },
  });
  const [showToast, setShowToast] = useState(false);
  const [previousSettings, setPreviousSettings] = useState<any>(null);

  const validateField = (name: string, value: string): ValidationResult => {
    switch (name) {
      case 'company_name':
        return validateCompanyName(value);
      case 'email_address':
        return validateEmail(value);
      case 'phone_number':
        return validatePhoneNumber(value);
      case 'abn':
        return validateABN(value);
      default:
        return { isValid: true };
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Validate on change if field has been touched
    if (touched[name]) {
      const result = validateField(name, value);
      setValidation((prev) => ({ ...prev, [name]: result }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    
    const result = validateField(name, value);
    setValidation((prev) => ({ ...prev, [name]: result }));
  };

  const isFormValid = (): boolean => {
    const companyNameValid = validateCompanyName(formData.company_name);
    const emailValid = validateEmail(formData.email_address);
    const phoneValid = validatePhoneNumber(formData.phone_number);
    const abnValid = validateABN(formData.abn);

    setValidation({
      company_name: companyNameValid,
      email_address: emailValid,
      phone_number: phoneValid,
      abn: abnValid,
    });

    return companyNameValid.isValid && emailValid.isValid && phoneValid.isValid && abnValid.isValid;
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { data, error } = await supabase.storage
        .from('company-logos')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('company-logos')
        .getPublicUrl(filePath);

      setLogoUrl(urlData.publicUrl);
      await onSave({ company_logo_url: urlData.publicUrl });
    } catch (error: any) {
      console.error('Logo upload error:', error);
      alert('Failed to upload logo: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({
      company_name: true,
      email_address: true,
      phone_number: true,
      abn: true,
    });

    // Validate all fields
    if (!isFormValid()) {
      return;
    }

    // Store previous settings for undo
    setPreviousSettings({
      company_name: settings.company_name,
      company_address: settings.company_address,
      email_address: settings.email_address,
      phone_number: settings.phone_number,
      abn: settings.abn,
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

  const renderFieldWithValidation = (
    id: string,
    label: string,
    type: string,
    placeholder: string,
    value: string,
    validationKey: keyof ValidationState
  ) => {
    const showValidation = touched[id];
    const validationResult = validation[validationKey];

    return (
      <div>
        <label htmlFor={id} className="block text-sm font-medium text-foreground mb-2">
          {label}
        </label>
        <div className="relative">
          <input
            type={type}
            id={id}
            name={id}
            value={value}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className={`w-full px-4 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent ${
              showValidation
                ? validationResult.isValid
                  ? 'border-green-500' :'border-red-500' :'border-gray-300'
            }`}
            placeholder={placeholder}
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
    );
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
        <h2 className="text-xl font-semibold text-foreground mb-4">Company Profile</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Company Logo */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Company Logo
            </label>
            <div className="flex items-center gap-4">
              {logoUrl && (
                <img
                  src={logoUrl}
                  alt="Company Logo"
                  className="w-20 h-20 object-contain rounded-lg border border-gray-200"
                />
              )}
              <div>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp,image/svg+xml"
                  onChange={handleLogoUpload}
                  disabled={uploading}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90 disabled:opacity-50"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Max 2MB. Formats: JPG, PNG, WebP, SVG
                </p>
              </div>
            </div>
          </div>

          {/* Company Name */}
          {renderFieldWithValidation(
            'company_name',
            'Company Name',
            'text',
            'Your Company Pty Ltd',
            formData.company_name,
            'company_name'
          )}

          {/* Company Address */}
          <div>
            <label htmlFor="company_address" className="block text-sm font-medium text-foreground mb-2">
              Company Address
            </label>
            <textarea
              id="company_address"
              name="company_address"
              value={formData.company_address}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="123 Main Street, Sydney NSW 2000, Australia"
            />
          </div>

          {/* Email Address */}
          {renderFieldWithValidation(
            'email_address',
            'Email Address',
            'email',
            'contact@company.com',
            formData.email_address,
            'email_address'
          )}

          {/* Phone Number */}
          {renderFieldWithValidation(
            'phone_number',
            'Phone Number',
            'tel',
            '+61 2 1234 5678',
            formData.phone_number,
            'phone_number'
          )}

          {/* ABN */}
          {renderFieldWithValidation(
            'abn',
            'ABN (Australian Business Number)',
            'text',
            '12 345 678 901',
            formData.abn,
            'abn'
          )}

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : 'Save Company Profile'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}