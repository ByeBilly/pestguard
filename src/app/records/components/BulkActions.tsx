'use client';
import { useState, useEffect } from 'react';
 import Icon from'@/components/ui/AppIcon';
import ProGateModal from '@/components/common/ProGateModal';
import { LockClosedIcon } from '@heroicons/react/24/outline';

interface EntitlementData {
  plan: string;
  subscription_status: string | null;
}

export default function BulkActions() {
  const [isHydrated, setIsHydrated] = useState(false)
  const [selectedCount, setSelectedCount] = useState(3)
  const [showProModal, setShowProModal] = useState(false);
  const [entitlement, setEntitlement] = useState<EntitlementData | null>(null);

  useEffect(() => {
    setIsHydrated(true)
    fetchEntitlement();
  }, [])

  const fetchEntitlement = async () => {
    try {
      const response = await fetch('/api/me/entitlement');
      if (response.ok) {
        const data = await response.json();
        setEntitlement(data);
      }
    } catch (error) {
      console.error('Failed to fetch entitlement:', error);
    }
  };

  const isPro =
    entitlement?.plan === 'pro' &&
    entitlement?.subscription_status &&
    ['active', 'trialing'].includes(entitlement.subscription_status);

  const handleExportClick = () => {
    if (!isPro) {
      setShowProModal(true);
      return;
    }
    // TODO: Implement actual export logic
    console.log('Exporting records...');
  };

  return (
    <>
      <div className="flex items-center justify-between bg-muted p-4 rounded-xl reveal">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-foreground">
            {selectedCount} records selected
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportClick}
            className="px-4 py-2 bg-card text-foreground rounded-lg text-sm font-medium hover:bg-card/80 transition-all flex items-center gap-2"
          >
            {!isPro && <LockClosedIcon className="h-4 w-4" />}
            <Icon name="ArrowDownTrayIcon" size={16} />
            Export CSV {!isPro && '(Pro)'}
          </button>
          <button className="px-4 py-2 bg-card text-foreground rounded-lg text-sm font-medium hover:bg-card/80 transition-all flex items-center gap-2">
            <Icon name="ArchiveBoxIcon" size={16} />
            Archive
          </button>
        </div>
      </div>

      <ProGateModal
        isOpen={showProModal}
        onClose={() => setShowProModal(false)}
        onSuccess={() => {
          fetchEntitlement();
        }}
      />
    </>
  )
}