import React, { useEffect, useState } from 'react';
import { validateRequired, validatePestSpecies, ValidationResult } from '@/lib/utils/validation';
import Icon from '@/components/ui/AppIcon';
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
    <div className="bg-card p-10 rounded-[2.5rem] shadow-industrial-lg border border-slate-800 reveal">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-foreground mb-1">
            Data Ledger
          </h2>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Verification & Manual Entry</p>
        </div>
        
        {recordData && (
          <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full shadow-inner-tactile">
            <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black text-primary uppercase tracking-widest">
              AI Sync Active
            </span>
          </div>
        )}
      </div>
      
      {transcript && (
        <div className="mb-8 p-6 bg-slate-900/60 border-l-4 border-primary rounded-r-2xl shadow-inner-tactile relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 opacity-5">
            <Icon name="ChatBubbleBottomCenterTextIcon" size={48} variant="solid" />
          </div>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Icon name="MicrophoneIcon" size={12} variant="solid" />
            Raw Signal Transcript
          </p>
          <p className="text-sm text-slate-300 italic leading-relaxed font-medium">"{transcript}"</p>
        </div>
      )}

      {/* GPS Status Row */}
      {gpsCoordinates.lat && gpsCoordinates.lng && (
        <div className="mb-8 p-5 bg-slate-900/40 border border-slate-800 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center border border-green-500/20 shadow-inner-tactile">
              <Icon name="MapPinIcon" size={20} variant="solid" className="text-green-500" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Geolocation Locked</p>
              <p className="text-xs font-mono text-slate-300">Precision: ±{Math.round(gpsCoordinates.accuracy || 0)}m</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="text-center">
              <p className="text-[8px] font-black text-slate-600 uppercase tracking-tighter">LAT</p>
              <p className="text-xs font-mono text-white bg-slate-800 px-2 py-1 rounded border border-slate-700">{gpsCoordinates.lat.toFixed(6)}</p>
            </div>
            <div className="text-center">
              <p className="text-[8px] font-black text-slate-600 uppercase tracking-tighter">LNG</p>
              <p className="text-xs font-mono text-white bg-slate-800 px-2 py-1 rounded border border-slate-700">{gpsCoordinates.lng.toFixed(6)}</p>
            </div>
          </div>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
        {fields?.map((field) => (
          <div key={field.id} className="space-y-3">
            <div className="flex justify-between items-end">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                {field.label}
              </label>
              {touched[field.id] && validation[field.id as keyof ValidationState].isValid && (
                <span className="text-[9px] font-black text-green-500 uppercase tracking-tighter flex items-center gap-1">
                  <Icon name="CheckIcon" size={10} variant="solid" /> Verified
                </span>
              )}
            </div>
            <div className="relative group">
              <input
                type={field.type}
                name={field.id}
                value={field.value}
                onChange={handleInputChange}
                onBlur={handleBlur}
                placeholder={field.placeholder}
                className={`w-full px-6 py-4 bg-slate-900 border-2 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 text-white font-medium transition-all shadow-inner-tactile placeholder:text-slate-600 ${
                  touched[field.id]
                    ? validation[field.id as keyof ValidationState].isValid
                      ? 'border-green-500/20' :'border-red-500/40 bg-red-500/5' :'border-slate-800 hover:border-slate-700'
                }`}
              />
              {touched[field.id] && !validation[field.id as keyof ValidationState].isValid && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                   <Icon name="ExclamationCircleIcon" size={18} variant="solid" className="text-red-500" />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-10 pt-10 border-t border-slate-800/60">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center border border-orange-500/20 shadow-inner-tactile">
              <Icon name="ClipboardDocumentListIcon" size={16} variant="solid" className="text-primary" />
          </div>
          <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
            Risk Assessment Notes
          </label>
        </div>
        <textarea
          name="risk_assessment_notes"
          value={formData.risk_assessment_notes}
          onChange={handleInputChange}
          rows={5}
          placeholder="Log any safety hazards, specialized equipment used, or peculiar site observations..."
          className="w-full px-6 py-5 bg-slate-900 border-2 border-slate-800 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-primary/10 text-white font-medium shadow-inner-tactile transition-all placeholder:text-slate-600 resize-none"
        ></textarea>
        <div className="flex justify-end mt-4">
          <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] flex items-center gap-2">
            <Icon name="LockClosedIcon" size={10} variant="solid" /> Encrypted Vault Record
          </p>
        </div>
      </div>
    </div>
  );
}