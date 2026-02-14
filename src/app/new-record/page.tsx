'use client';
import { useEffect, useState } from 'react';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import PageHeader from './components/PageHeader';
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
    <>
      <Header />
      <main className="pt-20 min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
          <PageHeader />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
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
            <div className="lg:col-span-1">
              <ComplianceChecklist onComplianceChange={handleComplianceChange} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}