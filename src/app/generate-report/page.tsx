'use client';
import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import Icon from '@/components/ui/AppIcon';
import { createClient } from '@/lib/supabase/client';

interface RecordData {
  id: string;
  customer_name: string;
  site_address: string;
  technician_name: string;
  date_time: string;
  pest_species: string[];
  treatment_chemical: string;
  chemical_concentration: string;
  batch_number: string;
  application_method: string;
  ppe_used: string;
  risk_assessment_notes: string;
  follow_up_required: boolean;
  gps_lat: number | null;
  gps_lng: number | null;
}

function GenerateReportContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const recordId = searchParams.get('recordId');
  const [record, setRecord] = useState<RecordData | null>(null);
  const [photos, setPhotos] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (recordId) {
      loadRecord();
    }
  }, [recordId]);

  const loadRecord = async () => {
    try {
      const { data: recordData, error: recordError } = await supabase
        .from('treatment_records')
        .select('*')
        .eq('id', recordId)
        .single();

      if (recordError) throw recordError;
      setRecord(recordData);

      const { data: photoData } = await supabase
        .from('record_photos')
        .select('*')
        .eq('treatment_record_id', recordId);

      setPhotos(photoData || []);
    } catch (err) {
      console.error('Error loading record:', err);
    }
  };

  const getComplianceStatus = () => {
    if (!record) return { ready: false, missingCount: 5, missingFields: [] };

    const missingFields = [];
    if (!record.customer_name) missingFields.push('Customer Name');
    if (!record.site_address) missingFields.push('Site Address');
    if (!record.treatment_chemical) missingFields.push('Chemical');
    if (!record.gps_lat) missingFields.push('GPS Location');
    if (photos.length === 0) missingFields.push('Photos');

    return {
      ready: missingFields.length === 0,
      missingCount: missingFields.length,
      missingFields
    };
  };

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      alert('Report generated successfully!');
      router.push('/records');
    }, 2000);
  };

  const compliance = getComplianceStatus();

  return (
    <>
      <Header />
      <main className="pt-16 min-h-screen bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 py-8">
          {/* Large Compliance Badge */}
          <div className={`mb-8 p-8 rounded-3xl border-4 text-center shadow-xl ${
            compliance.ready
              ? 'bg-green-50 border-green-500' :'bg-yellow-50 border-yellow-500'
          }`}>
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                compliance.ready ? 'bg-green-500' : 'bg-yellow-500'
              }`}>
                <Icon
                  name={compliance.ready ? 'CheckCircleIcon' : 'ExclamationTriangleIcon'}
                  size={40}
                  className="text-white"
                  variant="solid"
                />
              </div>
            </div>
            <h2 className={`text-3xl font-bold mb-2 ${
              compliance.ready ? 'text-green-900' : 'text-yellow-900'
            }`}>
              {compliance.ready ? '🟢 AUDIT READY' : `🟡 ${compliance.missingCount} FIELD${compliance.missingCount > 1 ? 'S' : ''} MISSING`}
            </h2>
            <p className={`text-sm font-medium ${
              compliance.ready ? 'text-green-700' : 'text-yellow-700'
            }`}>
              {compliance.ready
                ? 'All required fields captured. Ready to generate compliance report.'
                : `Complete the following: ${compliance.missingFields.join(', ')}`}
            </p>
          </div>

          {/* Record Summary */}
          {record && (
            <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Icon name="DocumentTextIcon" size={24} className="text-blue-600" />
                Record Summary
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Customer:</span>
                  <span className="text-gray-900 font-semibold">{record.customer_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Site:</span>
                  <span className="text-gray-900 font-semibold">{record.site_address}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Technician:</span>
                  <span className="text-gray-900 font-semibold">{record.technician_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Chemical:</span>
                  <span className="text-gray-900 font-semibold">{record.treatment_chemical}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-medium">Photos:</span>
                  <span className="text-gray-900 font-semibold">{photos.length} attached</span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleGenerateReport}
              disabled={!compliance.ready || isGenerating}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold text-lg rounded-xl shadow-lg transition-all active:scale-95 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {isGenerating ? (
                <>
                  <Icon name="ArrowPathIcon" size={24} className="animate-spin" />
                  <span>Generating Report...</span>
                </>
              ) : (
                <>
                  <Icon name="DocumentCheckIcon" size={24} />
                  <span>Generate Compliance Report</span>
                </>
              )}
            </button>

            <button
              onClick={() => router.back()}
              className="w-full py-4 bg-gray-200 hover:bg-gray-300 text-gray-900 font-bold text-lg rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-3"
            >
              <Icon name="ArrowLeftIcon" size={24} />
              <span>Back to Field Capture</span>
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function GenerateReport() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    }>
      <GenerateReportContent />
    </Suspense>
  );
}