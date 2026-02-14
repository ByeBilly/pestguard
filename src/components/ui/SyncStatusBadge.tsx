'use client';

import React from 'react';
import { useSyncStatus } from '@/hooks/useSyncStatus';

interface SyncStatusBadgeProps {
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function SyncStatusBadge({ showLabel = true, size = 'md' }: SyncStatusBadgeProps) {
  const { queueCount, syncState, isOnline } = useSyncStatus();

  const getSyncIcon = () => {
    switch (syncState) {
      case 'syncing':
        return (
          <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        );
      case 'synced':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'offline':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l18 18" />
          </svg>
        );
      default:
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
          </svg>
        );
    }
  };

  const getStatusColor = () => {
    switch (syncState) {
      case 'syncing':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'synced':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'offline':
        return 'bg-orange-100 text-orange-700 border-orange-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getStatusText = () => {
    if (syncState === 'syncing') return 'Syncing...';
    if (syncState === 'offline') return 'Offline';
    if (queueCount > 0) return `${queueCount} pending`;
    return 'Synced';
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs gap-1',
    md: 'px-3 py-1.5 text-sm gap-2',
    lg: 'px-4 py-2 text-base gap-2',
  };

  return (
    <div className="flex items-center gap-3">
      {/* Sync Status Badge */}
      <div className={`flex items-center ${sizeClasses[size]} rounded-full border ${getStatusColor()} font-medium transition-all duration-200`}>
        {getSyncIcon()}
        {showLabel && <span>{getStatusText()}</span>}
      </div>

      {/* Connection Badge */}
      <div className={`flex items-center ${sizeClasses[size]} rounded-full border ${
        isOnline 
          ? 'bg-green-100 text-green-700 border-green-300' :'bg-red-100 text-red-700 border-red-300'
      } font-medium`}>
        <div className={`w-2 h-2 rounded-full ${
          isOnline ? 'bg-green-500' : 'bg-red-500'
        }`} />
        {showLabel && <span>{isOnline ? 'Online' : 'Offline'}</span>}
      </div>

      {/* Queue Count Badge (only show if > 0) */}
      {queueCount > 0 && (
        <div className={`flex items-center ${sizeClasses[size]} rounded-full border bg-purple-100 text-purple-700 border-purple-300 font-medium`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {showLabel && <span>{queueCount} in queue</span>}
        </div>
      )}
    </div>
  );
}