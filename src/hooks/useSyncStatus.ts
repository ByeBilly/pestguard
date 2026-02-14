'use client';

import { useState, useEffect, useCallback } from 'react';
import { offlineQueue } from '@/lib/services/offlineQueue';

export type SyncState = 'idle' | 'syncing' | 'synced' | 'offline';

interface UseSyncStatusReturn {
  queueCount: number;
  syncState: SyncState;
  isOnline: boolean;
  syncNow: () => Promise<{ success: number; failed: number }>;
  lastSyncResult: { success: number; failed: number } | null;
}

export function useSyncStatus(): UseSyncStatusReturn {
  const [queueCount, setQueueCount] = useState(0);
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [lastSyncResult, setLastSyncResult] = useState<{ success: number; failed: number } | null>(null);

  const updateQueueCount = useCallback(async () => {
    try {
      const count = await offlineQueue.getQueueCount();
      setQueueCount(count);
      
      // Update sync state based on queue and connection
      if (count === 0) {
        setSyncState('synced');
      } else if (!isOnline) {
        setSyncState('offline');
      } else {
        setSyncState('idle');
      }
    } catch (error) {
      console.error('Failed to get queue count:', error);
    }
  }, [isOnline]);

  const syncNow = useCallback(async () => {
    if (!isOnline || queueCount === 0) {
      return { success: 0, failed: 0 };
    }

    setSyncState('syncing');
    try {
      const result = await offlineQueue.syncAll();
      setLastSyncResult(result);
      await updateQueueCount();
      return result;
    } catch (error) {
      console.error('Sync failed:', error);
      setSyncState('idle');
      return { success: 0, failed: 0 };
    }
  }, [isOnline, queueCount, updateQueueCount]);

  // Auto-sync when coming online
  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      offlineQueue.setOnlineStatus(true);
      await updateQueueCount();
      
      // Auto-sync if there are queued records
      const count = await offlineQueue.getQueueCount();
      if (count > 0) {
        await syncNow();
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      offlineQueue.setOnlineStatus(false);
      setSyncState('offline');
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, [syncNow, updateQueueCount]);

  // Listen to queue changes
  useEffect(() => {
    updateQueueCount();
    const unsubscribe = offlineQueue.onSyncChange(updateQueueCount);
    return unsubscribe;
  }, [updateQueueCount]);

  return {
    queueCount,
    syncState,
    isOnline,
    syncNow,
    lastSyncResult,
  };
}