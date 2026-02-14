'use client';

import React, { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { createClient } from '@/lib/supabase/client';

interface ProGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface EntitlementData {
  plan: string;
  subscription_status: string | null;
  current_period_end: string | null;
}

export default function ProGateModal({
  isOpen,
  onClose,
  onSuccess,
}: ProGateModalProps) {
  const [isWaiting, setIsWaiting] = useState(false);
  const [pollingAttempts, setPollingAttempts] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const MAX_POLLING_ATTEMPTS = 24; // 2 minutes (24 * 5 seconds)
  const POLLING_INTERVAL = 5000; // 5 seconds

  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;

    if (isWaiting && pollingAttempts < MAX_POLLING_ATTEMPTS) {
      intervalId = setInterval(() => {
        checkEntitlement();
      }, POLLING_INTERVAL);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isWaiting, pollingAttempts]);

  const checkEntitlement = async () => {
    try {
      const response = await fetch('/api/me/entitlement');
      if (!response.ok) {
        throw new Error('Failed to check entitlement');
      }

      const data: EntitlementData = await response.json();

      if (
        data.plan === 'pro' &&
        data.subscription_status &&
        ['active', 'trialing'].includes(data.subscription_status)
      ) {
        // Pro activated!
        await logAuditEvent('pro_activated', {
          plan: data.plan,
          subscription_status: data.subscription_status,
        });

        setIsWaiting(false);
        setPollingAttempts(0);
        if (onSuccess) onSuccess();
        onClose();
      } else {
        setPollingAttempts((prev) => prev + 1);
      }
    } catch (err) {
      console.error('Entitlement check error:', err);
      setError('Failed to verify Pro status. Please try again.');
      setIsWaiting(false);
    }
  };

  const logAuditEvent = async (eventType: string, eventData: any) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('audit_logs').insert({
        user_id: user.id,
        event_type: eventType,
        event_data: eventData,
      });
    } catch (err) {
      console.error('Audit log error:', err);
    }
  };

  const handleOpenUpgradeLink = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError('Please sign in to upgrade');
        return;
      }

      // Log the event
      await logAuditEvent('opened_upgrade_link', {
        timestamp: new Date().toISOString(),
      });

      // Build the upgrade URL with parameters
      const currentUrl = window.location.href;
      const upgradeUrl = new URL('https://inurpc.com/pestguard');
      upgradeUrl.searchParams.set('uid', user.id);
      upgradeUrl.searchParams.set('email', encodeURIComponent(user.email || ''));
      upgradeUrl.searchParams.set('return', encodeURIComponent(currentUrl));

      // Open in new tab
      window.open(upgradeUrl.toString(), '_blank');

      // Start waiting/polling mode
      setIsWaiting(true);
      setPollingAttempts(0);
      setError(null);
    } catch (err) {
      console.error('Error opening upgrade link:', err);
      setError('Failed to open upgrade page. Please try again.');
    }
  };

  const handleManualCheck = () => {
    setPollingAttempts(0);
    checkEntitlement();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="relative w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
          aria-label="Close"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>

        {!isWaiting ? (
          <>
            {/* Initial state */}
            <h2 className="mb-4 text-2xl font-bold text-gray-900">
              Upgrade to PestGuard Pro
            </h2>
            <p className="mb-6 text-gray-600">
              Pro activation is completed on our website. You'll be redirected
              to complete your payment securely.
            </p>

            {error && (
              <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button
                onClick={handleOpenUpgradeLink}
                className="w-full rounded-md bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Open inurpc.com/pestguard
              </button>
              <button
                onClick={onClose}
                className="w-full rounded-md border border-gray-300 px-4 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Not now
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Waiting/polling state */}
            <h2 className="mb-4 text-2xl font-bold text-gray-900">
              Waiting for activation...
            </h2>
            <p className="mb-6 text-gray-600">
              Complete your payment on the opened tab. We'll automatically
              detect when your Pro subscription is activated.
            </p>

            {/* Progress indicator */}
            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between text-sm text-gray-600">
                <span>Checking status...</span>
                <span>
                  {pollingAttempts}/{MAX_POLLING_ATTEMPTS}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full bg-blue-600 transition-all duration-300"
                  style={{
                    width: `${(pollingAttempts / MAX_POLLING_ATTEMPTS) * 100}%`,
                  }}
                />
              </div>
            </div>

            {error && (
              <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button
                onClick={handleManualCheck}
                className="w-full rounded-md bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700"
              >
                I've completed payment
              </button>
              <button
                onClick={() => {
                  setIsWaiting(false);
                  setPollingAttempts(0);
                  onClose();
                }}
                className="w-full rounded-md border border-gray-300 px-4 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>

            {pollingAttempts >= MAX_POLLING_ATTEMPTS && (
              <p className="mt-4 text-center text-sm text-gray-500">
                Polling timeout reached. Please refresh the page or contact
                support if payment was completed.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}