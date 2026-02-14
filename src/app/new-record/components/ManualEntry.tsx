'use client';
import React, { useEffect, useState } from 'react';
import { validateRequired, validatePestSpecies, ValidationResult } from '@/lib/utils/validation';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';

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

interface ManualEntryProps {
  recordData: RecordData | null;
  transcript: string;
  gpsCoordinates: {
    lat: number | null;
    lng: number | null;
    accuracy: number | null;
  };
  onFormDataChange: (data: RecordData) => void;
}

interface ValidationState {
  customer_name: ValidationResult;
  site_address: ValidationResult;
  technician_name: ValidationResult;
  pest_species: ValidationResult;
  treatment_chemical: ValidationResult;
  chemical_concentration: ValidationResult;
  batch_number: ValidationResult;
  application_method: ValidationResult;
  ppe_used: ValidationResult;
}

export default function ManualEntry({ recordData, transcript, gpsCoordinates, onFormDataChange }: ManualEntryProps) {
  const [formData, setFormData] = useState({
    customer_name: '',
    site_address: '',
    technician_name: '',
    pest_species: '',
    treatment_chemical: '',
    chemical_concentration: '',
    batch_number: '',
    application_method: '',
    ppe_used: '',
    risk_assessment_notes: '',
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [validation, setValidation] = useState<ValidationState>({
    customer_name: { isValid: true },
    site_address: { isValid: true },
    technician_name: { isValid: true },
    pest_species: { isValid: true },
    treatment_chemical: { isValid: true },
    chemical_concentration: { isValid: true },
    batch_number: { isValid: true },
    application_method: { isValid: true },
    ppe_used: { isValid: true },
  });

  useEffect(() => {
    if (recordData) {
      setFormData({
        customer_name: recordData.customer_name || '',
        site_address: recordData.site_address || '',
        technician_name: recordData.technician_name || '',
        pest_species: recordData.pest_species?.join(', ') || '',
        treatment_chemical: recordData.treatment_chemical || '',
        chemical_concentration: recordData.chemical_concentration || '',
        batch_number: recordData.batch_number || '',
        application_method: recordData.application_method || '',
        ppe_used: recordData.ppe_used || '',
        risk_assessment_notes: recordData.risk_assessment_notes || '',
      });
    }
  }, [recordData]);

  const validateField = (name: string, value: string): ValidationResult => {
    switch (name) {
      case 'customer_name':
        return validateRequired(value, 'Customer name');
      case 'site_address':
        return validateRequired(value, 'Site address');
      case 'technician_name':
        return validateRequired(value, 'Technician name');
      case 'pest_species':
        return validatePestSpecies(value);
      case 'treatment_chemical':
        return validateRequired(value, 'Treatment chemical');
      case 'chemical_concentration':
        return validateRequired(value, 'Chemical concentration');
      case 'batch_number':
        return validateRequired(value, 'Batch number');
      case 'application_method':
        return validateRequired(value, 'Application method');
      case 'ppe_used':
        return validateRequired(value, 'PPE used');
      default:
        return { isValid: true };
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const updatedFormData = { ...formData, [name]: value };
    setFormData(updatedFormData);
    
    // Validate on change if field has been touched
    if (touched[name]) {
      const result = validateField(name, value);
      setValidation((prev) => ({ ...prev, [name]: result }));
    }
    
    // Convert to RecordData format and notify parent
    onFormDataChange({
      customer_name: updatedFormData.customer_name,
      site_address: updatedFormData.site_address,
      technician_name: updatedFormData.technician_name,
      date_time: new Date().toISOString(),
      gps_lat: gpsCoordinates.lat,
      gps_lng: gpsCoordinates.lng,
      gps_accuracy_m: gpsCoordinates.accuracy,
      pest_species: updatedFormData.pest_species.split(',').map(s => s.trim()).filter(Boolean),
      treatment_chemical: updatedFormData.treatment_chemical,
      chemical_concentration: updatedFormData.chemical_concentration,
      batch_number: updatedFormData.batch_number,
      application_method: updatedFormData.application_method,
      ppe_used: updatedFormData.ppe_used,
      risk_assessment_notes: updatedFormData.risk_assessment_notes,
      follow_up_required: false,
    });
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    
    const result = validateField(name, value);
    setValidation((prev) => ({ ...prev, [name]: result }));
  };

  const renderFieldWithValidation = (
    field: { id: string; label: string; type: string; placeholder: string; value: string },
    validationKey: keyof ValidationState
  ) => {
    const showValidation = touched[field.id];
    const validationResult = validation[validationKey];

    return (
      <div key={field.id}>
        <label className="block text-sm font-medium text-foreground mb-2">
          {field.label}
        </label>
        <div className="relative">
          <input
            type={field.type}
            name={field.id}
            value={field.value}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder={field.placeholder}
            className={`w-full px-4 py-3 pr-10 bg-background border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring text-foreground ${
              showValidation
                ? validationResult.isValid
                  ? 'border-green-500' :'border-red-500' :'border-input'
            }`}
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

  const fields = [
    {
      id: 'customer_name',
      label: 'Customer Name',
      type: 'text',
      placeholder: 'John Smith',
      value: formData.customer_name,
    },
    {
      id: 'site_address',
      label: 'Site Address',
      type: 'text',
      placeholder: '123 Oak Street, Springfield',
      value: formData.site_address,
    },
    {
      id: 'technician_name',
      label: 'Technician Name',
      type: 'text',
      placeholder: 'Mike Rodriguez',
      value: formData.technician_name,
    },
    {
      id: 'pest_species',
      label: 'Pest Species',
      type: 'text',
      placeholder: 'Termites, Carpenter Ants',
      value: formData.pest_species,
    },
    {
      id: 'treatment_chemical',
      label: 'Treatment Chemical',
      type: 'text',
      placeholder: 'Termidor SC',
      value: formData.treatment_chemical,
    },
    {
      id: 'chemical_concentration',
      label: 'Concentration',
      type: 'text',
      placeholder: '0.06%',
      value: formData.chemical_concentration,
    },
    {
      id: 'batch_number',
      label: 'Batch Number',
      type: 'text',
      placeholder: 'BN-2026-0412',
      value: formData.batch_number,
    },
    {
      id: 'application_method',
      label: 'Application Method',
      type: 'text',
      placeholder: 'Soil Treatment',
      value: formData.application_method,
    },
    {
      id: 'ppe_used',
      label: 'PPE Used',
      type: 'text',
      placeholder: 'Gloves, Mask, Safety Goggles',
      value: formData.ppe_used,
    },
  ];

  return (
    <div className="bg-card p-8 rounded-3xl shadow-lg reveal">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-foreground">
          Manual Entry {recordData && '(Auto-filled from Voice)'}
        </h2>
        {recordData && (
          <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full">
            Voice Data Loaded
          </span>
        )}
      </div>
      
      {transcript && (
        <div className="mb-6 p-4 bg-muted/50 rounded-xl">
          <p className="text-xs font-medium text-muted-foreground mb-2">Transcript:</p>
          <p className="text-sm text-foreground italic">"{transcript}"</p>
        </div>
      )}

      {/* GPS Coordinates Display */}
      {gpsCoordinates.lat && gpsCoordinates.lng && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
          <p className="text-xs font-medium text-green-700 dark:text-green-400 mb-2">GPS Location Captured:</p>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Latitude:</span>
              <span className="ml-2 font-mono text-foreground">{gpsCoordinates.lat.toFixed(6)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Longitude:</span>
              <span className="ml-2 font-mono text-foreground">{gpsCoordinates.lng.toFixed(6)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Accuracy:</span>
              <span className="ml-2 font-mono text-foreground">±{Math.round(gpsCoordinates.accuracy || 0)}m</span>
            </div>
          </div>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields?.map((field) => renderFieldWithValidation(field, field.id as keyof ValidationState))}
      </div>
      <div className="mt-6">
        <label className="block text-sm font-medium text-foreground mb-2">
          Risk Assessment Notes
        </label>
        <textarea
          name="risk_assessment_notes"
          value={formData.risk_assessment_notes}
          onChange={handleInputChange}
          rows={4}
          placeholder="Describe any safety concerns, environmental factors, or special considerations..."
          className="w-full px-4 py-3 bg-background border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
        ></textarea>
      </div>
    </div>
  );
}