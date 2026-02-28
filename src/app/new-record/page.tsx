'use client';
import { useEffect, useState } from 'react';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import Icon from '@/components/ui/AppIcon';
import VoiceCapture from './components/VoiceCapture';
import PhotoUpload from './components/PhotoUpload';
import ManualEntry from './components/ManualEntry';
import ComplianceChecklist from './components/ComplianceChecklist';
import ActionButtons from './components/ActionButtons';

interface RecordData {
  customer_name: string;
  site_address: string;
  technician_name: string;
  date_time: string;
  gps_lat: number | null;
  gps_lng: number | null;
  gps_accuracy_m: number | null;
  pest_species: string[];
  treatment_chemical: string;
  chemical_concentration: string;
  batch_number: string;
  application_method: string;
  ppe_used: string;
  risk_assessment_notes: string;
  follow_up_required: boolean;
}

interface PhotoData {
  id: string;
  url: string;
  file: File;
  storagePath?: string;
}

export default function NewRecord() {
  const [recordData, setRecordData] = useState<RecordData | null>(null);
  const [transcript, setTranscript] = useState<string>('');
  const [photos, setPhotos] = useState<PhotoData[]>([]);
  const [gpsCoordinates, setGpsCoordinates] = useState<{
    lat: number | null;
    lng: number | null;
    accuracy: number | null;
  }>({ lat: null, lng: null, accuracy: null });
  const [formData, setFormData] = useState<RecordData>({
    customer_name: '',
    site_address: '',
    technician_name: '',
    date_time: '',
    gps_lat: null,
    gps_lng: null,
    gps_accuracy_m: null,
    pest_species: [],
    treatment_chemical: '',
    chemical_concentration: '',
    batch_number: '',
    application_method: '',
    ppe_used: '',
    risk_assessment_notes: '',
    follow_up_required: false,
  });
  const [complianceReady, setComplianceReady] = useState<boolean>(false);

  const handleTranscriptionComplete = (data: RecordData, transcriptText: string) => {
    setRecordData(data);
    setTranscript(transcriptText);
    setFormData(data);
  };

  const handlePhotosChange = (newPhotos: PhotoData[]) => {
    setPhotos(newPhotos);
  };

  const handleGpsCapture = (lat: number, lng: number, accuracy: number) => {
    setGpsCoordinates({ lat, lng, accuracy });
    setFormData(prev => ({
      ...prev,
      gps_lat: lat,
      gps_lng: lng,
      gps_accuracy_m: accuracy,
    }));
  };

  const handleFormDataChange = (data: RecordData) => {
    setFormData(data);
  };

  const handleComplianceChange = (ready: boolean) => {
    setComplianceReady(ready);
  };

  useEffect(() => {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => e.isIntersecting && e.target.classList.add('active')),
      { threshold: 0.1 }
    );
    reveals.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30">
      {/* Tool Header - Streamlined for industrial use */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
            <Icon name="ShieldCheckIcon" size={20} variant="solid" className="text-white" />
          </div>
          <span className="text-sm font-black uppercase tracking-[0.3em] hidden sm:block">Pestguard <span className="text-primary">Compliance</span></span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Terminal Connected</span>
          </div>
          <button 
            onClick={() => window.history.back()}
            className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-white"
          >
            <Icon name="XMarkIcon" size={24} />
          </button>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-4 md:px-8">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
            <div>
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-2">Live Field Operation</p>
              <h1 className="text-5xl md:text-6xl font-black uppercase tracking-tighter text-white">
                Treatment <span className="text-slate-500">Log</span>
              </h1>
            </div>
            <div className="flex flex-col items-end">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Session ID</p>
              <p className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1 rounded border border-slate-800">PG-2026-XF92</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-10">
              <VoiceCapture onTranscriptionComplete={handleTranscriptionComplete} />
              <PhotoUpload 
                photos={photos}
                onPhotosChange={handlePhotosChange}
                onGpsCapture={handleGpsCapture}
              />
              <ManualEntry 
                recordData={recordData} 
                transcript={transcript}
                gpsCoordinates={gpsCoordinates}
                onFormDataChange={handleFormDataChange}
              />
              <ActionButtons 
                formData={formData}
                photos={photos}
                complianceReady={complianceReady}
                transcript={transcript}
              />
            </div>
            <div className="lg:col-span-4">
              <ComplianceChecklist onComplianceChange={handleComplianceChange} />
            </div>
          </div>
        </div>
      </main>

      {/* Industrial Footer - Minimalist Status Bar */}
      <footer className="fixed bottom-0 left-0 right-0 h-6 bg-primary px-4 flex items-center justify-between z-50">
        <p className="text-[8px] font-black text-white uppercase tracking-widest">System Status: Nominal</p>
        <p className="text-[8px] font-black text-white uppercase tracking-widest">Cloud Sync: Enabled</p>
      </footer>
    </div>
  );
}