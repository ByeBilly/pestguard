'use client';
import { useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface ComplianceChecklistProps {
  onComplianceChange: (ready: boolean) => void;
}

export default function ComplianceChecklist({ onComplianceChange }: ComplianceChecklistProps) {
  const [checklist, setChecklist] = useState({
    customerInfo: false,
    siteDetails: false,
    chemicalInfo: false,
    safetyProtocol: false,
    photoEvidence: false,
    gpsLocation: false,
  });

  const handleCheckboxChange = (key: keyof typeof checklist) => {
    const updatedChecklist = { ...checklist, [key]: !checklist[key] };
    setChecklist(updatedChecklist);
    
    // Check if all items are checked
    const allChecked = Object.values(updatedChecklist).every(value => value === true);
    onComplianceChange(allChecked);
  };

  const items = [
    { id: 'customerInfo', label: 'Customer Information Complete', key: 'customerInfo' as const },
    { id: 'siteDetails', label: 'Site Address Verified', key: 'siteDetails' as const },
    { id: 'chemicalInfo', label: 'Chemical & Batch Details Recorded', key: 'chemicalInfo' as const },
    { id: 'safetyProtocol', label: 'Safety Protocol Followed (PPE)', key: 'safetyProtocol' as const },
    { id: 'photoEvidence', label: 'Photo Evidence Captured', key: 'photoEvidence' as const },
    { id: 'gpsLocation', label: 'GPS Location Recorded', key: 'gpsLocation' as const },
  ];

  const completedCount = Object.values(checklist).filter(Boolean).length;
  const totalCount = items.length;
  const progress = (completedCount / totalCount) * 100;

  return (
    <div className="bg-card p-10 rounded-[2.5rem] shadow-industrial-lg border border-slate-800 sticky top-24 reveal overflow-hidden">
      {/* Background Texture/Accent */}
      <div className="absolute top-0 right-0 p-4 opacity-5">
        <Icon name="ShieldCheckIcon" size={120} variant="solid" />
      </div>

      <h2 className="text-3xl font-black uppercase tracking-tighter text-foreground mb-2">Protocol</h2>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-8">Compliance Verification</p>

      <div className="mb-10 space-y-3">
        <div className="flex justify-between items-end">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Verification Status</span>
          <span className="text-lg font-black text-primary tracking-tighter">
            {completedCount}/{totalCount}
          </span>
        </div>
        <div className="w-full bg-slate-900 border border-slate-800 rounded-full h-4 p-1 shadow-inner-tactile overflow-hidden">
          <div
            className="bg-primary h-full rounded-full transition-all duration-500 ease-out shadow-[0_0_15px_rgba(249,115,22,0.4)]"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      <div className="space-y-3">
        {items?.map((item) => (
          <label
            key={item?.id}
            className={`flex items-center gap-4 cursor-pointer group p-5 rounded-2xl border transition-all shadow-industrial ${
              checklist[item.key]
                ? 'bg-primary/5 border-primary/20 shadow-inner-tactile' 
                : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
              checklist[item.key] 
                ? 'bg-primary border-primary' 
                : 'bg-slate-800 border-slate-700 group-hover:border-slate-500'
            }`}>
              {checklist[item.key] && (
                <Icon name="CheckIcon" size={14} variant="solid" className="text-white" />
              )}
            </div>
            <input
              type="checkbox"
              checked={checklist[item.key]}
              onChange={() => handleCheckboxChange(item.key)}
              className="hidden"
            />
            <span className={`text-xs font-black uppercase tracking-tight transition-all ${
              checklist[item.key] ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
            }`}>
              {item?.label}
            </span>
          </label>
        ))}
      </div>

      {progress === 100 && (
        <div className="mt-10 p-5 bg-green-500/10 border border-green-500/20 rounded-2xl shadow-inner-tactile animate-in zoom-in slide-in-from-bottom-5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center shadow-lg">
               <Icon name="CheckIcon" size={16} variant="solid" className="text-white" />
            </div>
            <p className="text-[11px] font-black text-green-500 uppercase tracking-widest">
              Standard Met
            </p>
          </div>
        </div>
      )}
    </div>
  );
}