'use client';

import { createClient } from '@/lib/supabase/client';

interface QueuedRecord {
  id: string;
  recordData: any;
  photos: any[];
  workspaceId: string;
  timestamp: number;
}

class OfflineQueueService {
  private dbName = 'pestguard-offline';
  private storeName = 'pending-records';
  private db: IDBDatabase | null = null;
  private syncListeners: Set<() => void> = new Set();
  private isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  async init(): Promise<void> {
    if (typeof window === 'undefined') return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'id' });
        }
      };
    });
  }

  async addToQueue(recordData: any, photos: any[], workspaceId: string): Promise<string> {
    await this.init();
    if (!this.db) throw new Error('Database not initialized');

    const queuedRecord: QueuedRecord = {
      id: `offline-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      recordData,
      photos,
      workspaceId,
      timestamp: Date.now(),
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.add(queuedRecord);

      request.onsuccess = () => {
        this.notifyListeners();
        resolve(queuedRecord.id);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getQueueCount(): Promise<number> {
    await this.init();
    if (!this.db) return 0;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.count();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllQueued(): Promise<QueuedRecord[]> {
    await this.init();
    if (!this.db) return [];

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async removeFromQueue(id: string): Promise<void> {
    await this.init();
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(id);

      request.onsuccess = () => {
        this.notifyListeners();
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  async syncAll(): Promise<{ success: number; failed: number }> {
    const queued = await this.getAllQueued();
    let success = 0;
    let failed = 0;

    for (const record of queued) {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          failed++;
          continue;
        }

        // Create record
        const { data: newRecord, error: recordError } = await supabase
          .from('records')
          .insert({
            workspace_id: record.workspaceId,
            created_by: user.id,
            title: `Treatment Record - ${record.recordData.customerName}`,
            description: `Treatment at ${record.recordData.siteAddress}`,
            status: 'approved',
            voice_transcript: record.recordData.voiceTranscript || null,
            customer_name: record.recordData.customerName,
            site_address: record.recordData.siteAddress,
            technician_name: record.recordData.technicianName,
            date_time: record.recordData.dateTime || new Date().toISOString(),
            gps_lat: record.recordData.gpsLat,
            gps_lng: record.recordData.gpsLng,
            gps_accuracy_m: record.recordData.gpsAccuracyM,
            pest_species: record.recordData.pestSpecies,
            treatment_chemical: record.recordData.treatmentChemical,
            chemical_concentration: record.recordData.chemicalConcentration,
            batch_number: record.recordData.batchNumber,
            application_method: record.recordData.applicationMethod,
            ppe_used: record.recordData.ppeUsed,
            risk_assessment_notes: record.recordData.riskAssessmentNotes,
            follow_up_required: record.recordData.followUpRequired,
            compliance_ready: record.recordData.complianceReady,
          })
          .select()
          .single();

        if (recordError) throw recordError;

        // Link photos if any
        if (record.photos.length > 0 && newRecord) {
          const photoUpdates = record.photos
            .filter((photo: any) => photo.storagePath)
            .map((photo: any) => ({
              record_id: newRecord.id,
              storage_path: photo.storagePath,
              file_name: photo.storagePath.split('/').pop() || 'photo.jpg',
              uploaded_by: user.id,
            }));

          if (photoUpdates.length > 0) {
            await supabase.from('record_photos').insert(photoUpdates);
          }
        }

        await this.removeFromQueue(record.id);
        success++;
      } catch (error) {
        console.error('Failed to sync record:', error);
        failed++;
      }
    }

    this.notifyListeners();
    return { success, failed };
  }

  onSyncChange(callback: () => void): () => void {
    this.syncListeners.add(callback);
    return () => this.syncListeners.delete(callback);
  }

  private notifyListeners(): void {
    this.syncListeners.forEach(callback => callback());
  }

  getOnlineStatus(): boolean {
    return this.isOnline;
  }

  setOnlineStatus(status: boolean): void {
    this.isOnline = status;
    this.notifyListeners();
  }
}

export const offlineQueue = new OfflineQueueService();