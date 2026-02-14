'use client';
import { useState } from 'react';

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
    <div className="bg-card p-8 rounded-3xl shadow-lg sticky top-24 reveal">
      <h2 className="text-2xl font-bold text-foreground mb-6">Compliance Checklist</h2>
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-bold text-foreground">
            {completedCount}/{totalCount}
          </span>
        </div>
        <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
          <div
            className="bg-primary h-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
      <div className="space-y-4">
        {items?.map((item) => (
          <label
            key={item?.id}
            className="flex items-start gap-3 cursor-pointer group hover:bg-muted/50 p-3 rounded-xl transition-colors"
          >
            <input
              type="checkbox"
              checked={checklist[item.key]}
              onChange={() => handleCheckboxChange(item.key)}
              className="mt-1 w-5 h-5 rounded border-input text-primary focus:ring-2 focus:ring-ring cursor-pointer"
            />
            <span className="text-sm text-foreground group-hover:text-primary transition-colors">
              {item?.label}
            </span>
          </label>
        ))}
      </div>
      {progress === 100 && (
        <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
          <p className="text-sm font-medium text-green-700 dark:text-green-400 text-center">
            ✓ All compliance requirements met
          </p>
        </div>
      )}
    </div>
  );
}