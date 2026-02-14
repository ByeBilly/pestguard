'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Icon from '@/components/ui/AppIcon';
import ProGateModal from '@/components/common/ProGateModal';
import { LockClosedIcon } from '@heroicons/react/24/outline';

interface EntitlementData {
  plan: string;
  subscription_status: string | null;
}

export default function QuickActions() {
  const [showProModal, setShowProModal] = useState(false);
  const [entitlement, setEntitlement] = useState<EntitlementData | null>(null);

  useEffect(() => {
    fetchEntitlement();
  }, []);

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

  const actions = [
    {
      id: 'action_new',
      label: 'New Record',
      href: '/new-record',
      icon: 'PlusCircleIcon',
      color: 'bg-primary text-primary-foreground',
      requiresPro: false,
    },
    {
      id: 'action_records',
      label: 'View All Records',
      href: '/records',
      icon: 'DocumentDuplicateIcon',
      color: 'bg-secondary text-secondary-foreground',
      requiresPro: false,
    },
    {
      id: 'action_reports',
      label: 'Download Reports',
      href: '/records',
      icon: 'ArrowDownTrayIcon',
      color: 'bg-accent text-accent-foreground',
      requiresPro: true,
    },
  ];

  const handleActionClick = (e: React.MouseEvent, requiresPro: boolean) => {
    if (requiresPro && !isPro) {
      e.preventDefault();
      setShowProModal(true);
    }
  };

  return (
    <>
      <div className="reveal">
        <h2 className="text-2xl font-bold text-foreground mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {actions.map((action) => (
            <Link
              key={action.id}
              href={action.href}
              onClick={(e) => handleActionClick(e, action.requiresPro)}
              className={`${action.color} p-6 rounded-2xl flex items-center gap-4 hover:scale-105 transition-transform shadow-lg relative`}
            >
              {action.requiresPro && !isPro && (
                <div className="absolute right-3 top-3">
                  <LockClosedIcon className="h-5 w-5 opacity-70" />
                </div>
              )}
              <Icon name={action.icon} size={32} />
              <span className="font-bold text-lg">{action.label}</span>
            </Link>
          ))}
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
  );
}