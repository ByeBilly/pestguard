'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import Icon from '@/components/ui/AppIcon';
import InAppCamera from './components/InAppCamera';
import VoiceRecorder from './components/VoiceRecorder';
import { createClient } from '@/lib/supabase/client';
import SuccessToast from '@/components/ui/SuccessToast';

const LiveMap = dynamic(() => import('./components/LiveMap'), { ssr: false });

interface PhotoData {
  id: string;
  url: string;
  file: File;
  storagePath?: string;
}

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

export default function FieldCapture() {
  const [gpsCoordinates, setGpsCoordinates] = useState<{
    lat: number | null;
    lng: number | null;
    accuracy: number | null;
  }>({ lat: null, lng: null, accuracy: null });
  const [photos, setPhotos] = useState<PhotoData[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [transcript, setTranscript] = useState<string>('');
  const [recordData, setRecordData] = useState<RecordData | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [savedRecordId, setSavedRecordId] = useState<string>('');
  const [showMap, setShowMap] = useState(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
  const [windLogged, setWindLogged] = useState(false);
  const [apvmaCaptured, setApvmaCaptured] = useState(false);
  const supabase = createClient();

  // Capture GPS on mount
  useEffect(() => {
    if ('geolocation' in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          setGpsCoordinates({ lat: latitude, lng: longitude, accuracy });
        },
        (error) => {
          console.error('Geolocation error:', error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  // Check compliance status
  const getComplianceStatus = () => {
    const missingFields = [];
    if (!recordData) missingFields.push('Voice Recording');
    if (photos.length === 0) missingFields.push('Photos');
    if (!gpsCoordinates.lat) missingFields.push('GPS');
    if (!windLogged) missingFields.push('Wind');
    if (!apvmaCaptured) missingFields.push('APVMA');
    
    return {
      ready: missingFields.length === 0,
      missingCount: missingFields.length,
      missingFields
    };
  };

  const handlePhotoCapture = async (photoBlob: Blob) => {
    const file = new File([photoBlob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
    const fileExt = 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${fileName}`;

    try {
      const { data, error } = await supabase.storage
        .from('record-photos')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) {
        console.error('Upload error:', error);
        return;
      }

      const { data: urlData } = supabase.storage
        .from('record-photos')
        .getPublicUrl(filePath);

      const newPhoto: PhotoData = {
        id: `photo-${Date.now()}`,
        url: urlData.publicUrl,
        file,
        storagePath: filePath,
      };

      setPhotos(prev => [...prev, newPhoto]);
      setShowCamera(false);
    } catch (err) {
      console.error('Photo upload failed:', err);
    }
  };

  const handleTranscriptionComplete = (data: RecordData, transcriptText: string) => {
    setRecordData(data);
    setTranscript(transcriptText);
    setApvmaCaptured(true);
  };

  const handleSaveRecord = async () => {
    if (!recordData) {
      alert('Please complete voice recording first');
      return;
    }

    setIsSaving(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('Please log in to save records');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user.id)
        .single();

      if (!profile?.workspace_id) {
        alert('Workspace not found');
        return;
      }

      const { data: record, error: recordError } = await supabase
        .from('treatment_records')
        .insert({
          workspace_id: profile.workspace_id,
          created_by: user.id,
          customer_name: recordData.customer_name,
          site_address: recordData.site_address,
          technician_name: recordData.technician_name,
          date_time: recordData.date_time,
          gps_lat: recordData.gps_lat || gpsCoordinates.lat,
          gps_lng: recordData.gps_lng || gpsCoordinates.lng,
          gps_accuracy_m: recordData.gps_accuracy_m || gpsCoordinates.accuracy,
          pest_species: recordData.pest_species,
          treatment_chemical: recordData.treatment_chemical,
          chemical_concentration: recordData.chemical_concentration,
          batch_number: recordData.batch_number,
          application_method: recordData.application_method,
          ppe_used: recordData.ppe_used,
          risk_assessment_notes: recordData.risk_assessment_notes,
          follow_up_required: recordData.follow_up_required,
          voice_transcript: transcript,
          status: 'completed',
        })
        .select()
        .single();

      if (recordError) {
        console.error('Record save error:', recordError);
        alert('Failed to save record. Please try again.');
        return;
      }

      if (photos.length > 0 && record) {
        const photoLinks = photos.map((photo) => ({
          treatment_record_id: record.id,
          storage_path: photo.storagePath,
          photo_url: photo.url,
        }));

        await supabase.from('record_photos').insert(photoLinks);
      }

      setSavedRecordId(record.id);
      setShowSuccessToast(true);
    } catch (err) {
      console.error('Save error:', err);
      alert('An error occurred while saving the record.');
    } finally {
      setIsSaving(false);
    }
  };

  const compliance = getComplianceStatus();

  return (
    <>
      <Header />
      <main className="pt-16 min-h-screen bg-gray-900">
        {/* AI Compliance Disclaimer - Top Banner */}
        <div className="bg-blue-600 px-4 py-3 border-b-4 border-blue-700">
          <div className="max-w-md mx-auto flex items-start gap-2">
            <Icon
              name="InformationCircleIcon"
              size={20}
              className="text-white flex-shrink-0 mt-0.5"
              variant="solid"
            />
            <p className="text-xs text-white leading-relaxed font-semibold">
              AI assistance is provided for data structuring and field support. The licensed technician remains responsible for regulatory compliance and correct pesticide application.
            </p>
          </div>
        </div>

        {/* Top Status Strip */}
        <div className="bg-gray-800 border-b-4 border-gray-700">
          <div className="max-w-md mx-auto px-4 py-4">
            <div className="grid grid-cols-2 gap-3">
              {/* GPS Status */}
              <div className={`p-3 rounded-xl border-2 ${
                gpsCoordinates.lat 
                  ? 'bg-green-900/30 border-green-500' :'bg-red-900/30 border-red-500'
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-3 h-3 rounded-full ${
                    gpsCoordinates.lat ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <span className="text-xs font-bold text-white">GPS</span>
                </div>
                <p className={`text-xs font-semibold ${
                  gpsCoordinates.lat ? 'text-green-400' : 'text-red-400'
                }`}>
                  {gpsCoordinates.lat 
                    ? `Locked (${Math.round(gpsCoordinates.accuracy || 0)}m)` 
                    : 'GPS Lost'}
                </p>
              </div>

              {/* Wind Status */}
              <div className={`p-3 rounded-xl border-2 ${
                windLogged 
                  ? 'bg-green-900/30 border-green-500' :'bg-yellow-900/30 border-yellow-500'
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-3 h-3 rounded-full ${
                    windLogged ? 'bg-green-500' : 'bg-yellow-500'
                  }`} />
                  <span className="text-xs font-bold text-white">WIND</span>
                </div>
                <p className={`text-xs font-semibold ${
                  windLogged ? 'text-green-400' : 'text-yellow-400'
                }`}>
                  {windLogged ? 'Wind Logged' : 'Not Logged'}
                </p>
              </div>

              {/* APVMA Status */}
              <div className={`p-3 rounded-xl border-2 ${
                apvmaCaptured 
                  ? 'bg-green-900/30 border-green-500' :'bg-yellow-900/30 border-yellow-500'
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-3 h-3 rounded-full ${
                    apvmaCaptured ? 'bg-green-500' : 'bg-yellow-500'
                  }`} />
                  <span className="text-xs font-bold text-white">APVMA</span>
                </div>
                <p className={`text-xs font-semibold ${
                  apvmaCaptured ? 'text-green-400' : 'text-yellow-400'
                }`}>
                  {apvmaCaptured ? 'Captured' : 'Not Captured'}
                </p>
              </div>

              {/* Compliance Badge */}
              <div className={`p-3 rounded-xl border-2 ${
                compliance.ready 
                  ? 'bg-green-900/30 border-green-500' 
                  : compliance.missingCount <= 2
                  ? 'bg-yellow-900/30 border-yellow-500' :'bg-red-900/30 border-red-500'
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-3 h-3 rounded-full ${
                    compliance.ready 
                      ? 'bg-green-500' 
                      : compliance.missingCount <= 2 
                      ? 'bg-yellow-500' :'bg-red-500'
                  }`} />
                  <span className="text-xs font-bold text-white">AUDIT</span>
                </div>
                <p className={`text-xs font-semibold ${
                  compliance.ready 
                    ? 'text-green-400' 
                    : compliance.missingCount <= 2 
                    ? 'text-yellow-400' :'text-red-400'
                }`}>
                  {compliance.ready ? 'Ready' : `${compliance.missingCount} Missing`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Center Zone - Primary Action */}
        <div className="max-w-md mx-auto px-4 py-12">
          <div className="flex flex-col items-center justify-center">
            {/* Large Circular Record Button */}
            <div className="relative">
              <VoiceRecorder
                isRecording={isRecording}
                recordingTime={recordingTime}
                onRecordingChange={setIsRecording}
                onRecordingTimeChange={setRecordingTime}
                onTranscriptionComplete={handleTranscriptionComplete}
              />
            </div>

            {/* Recording Status Text */}
            {isRecording && (
              <div className="mt-6 text-center">
                <p className="text-2xl font-bold text-red-500 animate-pulse">
                  RECORDING
                </p>
                <p className="text-lg text-gray-400 mt-2">
                  {Math.floor(recordingTime / 60)}:{String(recordingTime % 60).padStart(2, '0')}
                </p>
              </div>
            )}

            {/* Transcript Preview */}
            {transcript && !isRecording && (
              <div className="mt-6 w-full bg-gray-800 p-4 rounded-xl border-2 border-gray-700">
                <p className="text-xs text-gray-400 mb-1 font-semibold">CAPTURED DATA</p>
                <p className="text-sm text-white line-clamp-3">{transcript}</p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Dock - Three Large Buttons */}
        <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t-4 border-gray-700 pb-safe">
          <div className="max-w-md mx-auto px-4 py-4">
            <div className="grid grid-cols-3 gap-3">
              {/* Capture Photo */}
              <button
                onClick={() => setShowCamera(true)}
                className="aspect-square bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-2xl flex flex-col items-center justify-center gap-2 border-2 border-blue-500 shadow-lg transition-all active:scale-95"
              >
                <Icon name="CameraIcon" size={32} className="text-white" variant="solid" />
                <span className="text-xs font-bold text-white">PHOTO</span>
                {photos.length > 0 && (
                  <span className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                    {photos.length}
                  </span>
                )}
              </button>

              {/* View Map */}
              <button
                onClick={() => setShowMap(true)}
                className="aspect-square bg-green-600 hover:bg-green-700 active:bg-green-800 rounded-2xl flex flex-col items-center justify-center gap-2 border-2 border-green-500 shadow-lg transition-all active:scale-95"
              >
                <Icon name="MapIcon" size={32} className="text-white" variant="solid" />
                <span className="text-xs font-bold text-white">MAP</span>
              </button>

              {/* Generate Report */}
              <button
                onClick={handleSaveRecord}
                disabled={isSaving || !recordData}
                className="aspect-square bg-orange-600 hover:bg-orange-700 active:bg-orange-800 disabled:bg-gray-600 disabled:opacity-50 rounded-2xl flex flex-col items-center justify-center gap-2 border-2 border-orange-500 disabled:border-gray-500 shadow-lg transition-all active:scale-95 disabled:cursor-not-allowed relative"
              >
                <Icon name="DocumentTextIcon" size={32} className="text-white" variant="solid" />
                <span className="text-xs font-bold text-white">REPORT</span>
                {!compliance.ready && (
                  <div className="absolute -top-1 -right-1 bg-yellow-500 text-gray-900 text-xs font-bold rounded-full w-7 h-7 flex items-center justify-center border-2 border-gray-800">
                    {compliance.missingCount}
                  </div>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Settings Icon - Top Right */}
        <button
          onClick={() => setShowSettingsDrawer(true)}
          className="fixed top-20 right-4 bg-gray-700 hover:bg-gray-600 p-3 rounded-full shadow-lg border-2 border-gray-600 transition-all active:scale-95 z-10"
        >
          <Icon name="Cog6ToothIcon" size={24} className="text-white" variant="solid" />
        </button>
      </main>
      <Footer />

      {/* In-App Camera Modal */}
      {showCamera && (
        <InAppCamera
          onCapture={handlePhotoCapture}
          onClose={() => setShowCamera(false)}
        />
      )}

      {/* Map Modal */}
      {showMap && (
        <div className="fixed inset-0 bg-black/90 z-50 flex flex-col">
          <div className="bg-gray-800 p-4 flex items-center justify-between border-b-2 border-gray-700">
            <h2 className="text-lg font-bold text-white">LIVE MAP</h2>
            <button
              onClick={() => setShowMap(false)}
              className="bg-red-600 hover:bg-red-700 p-2 rounded-lg"
            >
              <Icon name="XMarkIcon" size={24} className="text-white" />
            </button>
          </div>
          <div className="flex-1">
            <LiveMap
              lat={gpsCoordinates.lat}
              lng={gpsCoordinates.lng}
              accuracy={gpsCoordinates.accuracy}
            />
          </div>
        </div>
      )}

      {/* Settings Drawer */}
      {showSettingsDrawer && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-end" onClick={() => setShowSettingsDrawer(false)}>
          <div 
            className="bg-white w-full max-w-md mx-auto rounded-t-3xl shadow-2xl max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b-2 border-gray-200 p-4 flex items-center justify-between rounded-t-3xl">
              <h2 className="text-xl font-bold text-gray-900">Settings</h2>
              <button
                onClick={() => setShowSettingsDrawer(false)}
                className="bg-gray-200 hover:bg-gray-300 p-2 rounded-lg"
              >
                <Icon name="XMarkIcon" size={24} className="text-gray-900" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Company Logo */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Company Logo</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Icon name="PhotoIcon" size={32} className="text-gray-400 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">Upload logo</p>
                </div>
              </div>

              {/* ABN */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">ABN</label>
                <input
                  type="text"
                  placeholder="Enter ABN"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900"
                />
              </div>

              {/* Licence */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Licence Number</label>
                <input
                  type="text"
                  placeholder="Enter licence number"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-gray-900"
                />
              </div>

              {/* Custom Fields */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Custom Fields</label>
                <button className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-left text-gray-500 hover:bg-gray-50">
                  + Add Custom Field
                </button>
              </div>

              {/* Branding */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Brand Color</label>
                <input
                  type="color"
                  className="w-full h-12 border-2 border-gray-300 rounded-lg cursor-pointer"
                />
              </div>

              {/* Subscription */}
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                <h3 className="text-sm font-bold text-blue-900 mb-1">Subscription</h3>
                <p className="text-xs text-blue-700 mb-3">Pro Plan - Active</p>
                <button className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                  Manage Subscription →
                </button>
              </div>

              {/* Wind Logging Toggle */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="text-sm font-semibold text-gray-700">Wind Logged</span>
                <button
                  onClick={() => setWindLogged(!windLogged)}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    windLogged ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${
                    windLogged ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {showSuccessToast && (
        <SuccessToast
          recordId={savedRecordId}
          customerName={recordData?.customer_name || 'Customer'}
          certificateUrl={undefined}
          onDismiss={() => setShowSuccessToast(false)}
        />
      )}
    </>
  );
}
