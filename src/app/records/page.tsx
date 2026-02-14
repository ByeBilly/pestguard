'use client';
import { useEffect, useState } from 'react';
 import Header from'@/components/common/Header';
 import Footer from'@/components/common/Footer';
 import PageHeader from'./components/PageHeader';
 import SearchFilters from'./components/SearchFilters';
 import RecordsTable from'./components/RecordsTable';
 import BulkActions from'./components/BulkActions';
import SyncStatusBadge from '@/components/ui/SyncStatusBadge';
import SyncToast from '@/components/ui/SyncToast';
import { useSyncStatus } from '@/hooks/useSyncStatus';

export default function Records() {
  const { lastSyncResult } = useSyncStatus();
  const [showSyncToast, setShowSyncToast] = useState(false);
  const [syncedCount, setSyncedCount] = useState(0);

  // Show toast when sync completes
  useEffect(() => {
    if (lastSyncResult && lastSyncResult?.success > 0) {
      setSyncedCount(lastSyncResult?.success);
      setShowSyncToast(true);
    }
  }, [lastSyncResult]);

  useEffect(() => {
    const reveals = document.querySelectorAll('.reveal')
    if (!reveals?.length) return

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => e.isIntersecting && e.target.classList.add('active')),
      { threshold: 0.1 }
    )
    reveals?.forEach((el) => observer?.observe(el))

    return () => observer?.disconnect();
  }, [])

  return (
    <>
      <Header />
      <main className="pt-20 min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-6 py-12 space-y-8">
          {/* Sync Status Badge */}
          <div className="flex justify-end">
            <SyncStatusBadge showLabel={true} size="md" />
          </div>

          <PageHeader />
          <SearchFilters />
          <BulkActions />
          <RecordsTable />
        </div>
      </main>
      <Footer />

      {/* Sync Toast */}
      {showSyncToast && (
        <SyncToast
          syncCount={syncedCount}
          onClose={() => setShowSyncToast(false)}
        />
      )}
    </>
  )
}