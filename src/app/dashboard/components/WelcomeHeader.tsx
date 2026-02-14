'use client';

import { useState, useEffect } from 'react';
import { LockClosedIcon } from '@heroicons/react/24/outline';
import ProGateModal from '@/components/common/ProGateModal';

interface EntitlementData {
  plan: string;
  subscription_status: string | null;
  current_period_end: string | null;
}

export default function WelcomeHeader() {
  const [entitlement, setEntitlement] = useState<EntitlementData | null>(null);
  const [showProModal, setShowProModal] = useState(false);
  const [loading, setLoading] = useState(true);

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
    } finally {
      setLoading(false);
    }
  };

  const isPro =
    entitlement?.plan === 'pro' &&
    entitlement?.subscription_status &&
    ['active', 'trialing'].includes(entitlement.subscription_status);

  return (
    <>
      <div className="reveal flex items-start justify-between">
        <div>
          <h1 className="mb-2 text-4xl font-bold text-foreground">
            Welcome back, <span className="text-primary">Mike</span>
          </h1>
          <div className="flex items-center gap-3">
            <p className="text-muted-foreground">
              ABC Pest Control · Last login: Today at 9:42 AM
            </p>
            {!loading && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                  isPro
                    ? 'bg-green-100 text-green-800' :'bg-gray-100 text-gray-800'
                }`}
              >
                {isPro ? (
                  'PRO Plan'
                ) : (
                  <>
                    <LockClosedIcon className="h-3 w-3" />
                    Free Plan
                  </>
                )}
              </span>
            )}
          </div>
        </div>

        {!loading && !isPro && (
          <button
            onClick={() => setShowProModal(true)}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Upgrade to Pro
          </button>
        )}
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