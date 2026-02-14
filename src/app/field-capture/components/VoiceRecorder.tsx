'use client';
import { useState, useEffect, useRef } from 'react';
import Icon from '@/components/ui/AppIcon';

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

interface VoiceRecorderProps {
  isRecording: boolean;
  recordingTime: number;
  onRecordingChange: (isRecording: boolean) => void;
  onRecordingTimeChange: (time: number) => void;
  onTranscriptionComplete: (data: RecordData, transcript: string) => void;
}

export default function VoiceRecorder({
  isRecording,
  recordingTime,
  onRecordingChange,
  onRecordingTimeChange,
  onTranscriptionComplete,
}: VoiceRecorderProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const lastAudioBlobRef = useRef<Blob | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      setError(null);
      setRecordingError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm',
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        lastAudioBlobRef.current = audioBlob;
        await sendAudioToAPI(audioBlob);

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      onRecordingChange(true);
      onRecordingTimeChange(0);

      // Start timer
      timerRef.current = setInterval(() => {
        onRecordingTimeChange(recordingTime + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Error starting recording:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setRecordingError('Microphone permission denied. Please allow microphone access in your browser settings and try again.');
      } else if (err.name === 'NotFoundError') {
        setRecordingError('No microphone found on this device. Please ensure your device has a working microphone.');
      } else {
        setRecordingError('Failed to access microphone. Please check your device settings and try again.');
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      onRecordingChange(false);

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const sendAudioToAPI = async (audioBlob: Blob) => {
    setIsProcessing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const response = await fetch('/api/records/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        
        if (response.status === 400) {
          throw new Error('Invalid audio format. Please ensure your recording is clear and try again.');
        } else if (response.status === 401 || response.status === 403) {
          throw new Error('Authentication failed. Please check your API credentials.');
        } else if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment and try again.');
        } else if (response.status >= 500) {
          throw new Error('Gemini API service error. Please try again in a few moments.');
        } else {
          throw new Error(errorData.error || 'Failed to transcribe audio. Please try again.');
        }
      }

      const result = await response.json();

      // Pass data to parent component
      onTranscriptionComplete(result.extracted_record_json, result.transcript);
    } catch (err: any) {
      console.error('Error processing audio:', err);
      
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        setError('Network error: Unable to connect to transcription service. Please check your internet connection and try again.');
      } else {
        setError(err.message || 'Failed to process audio. Please try again.');
      }
    } finally {
      setIsProcessing(false);
      onRecordingTimeChange(0);
    }
  };

  const handleRetry = async () => {
    setError(null);
    if (lastAudioBlobRef.current) {
      await sendAudioToAPI(lastAudioBlobRef.current);
    }
  };

  const handleRecordToggle = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full">
      {/* Large Circular Record Button */}
      <div className="flex flex-col items-center">
        <button
          onMouseDown={!isRecording && !isProcessing ? startRecording : undefined}
          onMouseUp={isRecording ? stopRecording : undefined}
          onTouchStart={!isRecording && !isProcessing ? startRecording : undefined}
          onTouchEnd={isRecording ? stopRecording : undefined}
          disabled={isProcessing}
          className={`w-48 h-48 rounded-full flex flex-col items-center justify-center gap-3 font-bold text-white transition-all border-4 shadow-2xl ${
            isRecording
              ? 'bg-red-600 border-red-400 animate-pulse shadow-red-500/50'
              : isProcessing
              ? 'bg-gray-600 border-gray-400 cursor-not-allowed' :'bg-blue-600 border-blue-400 hover:bg-blue-700 active:scale-95 shadow-blue-500/50'
          }`}
        >
          {isProcessing ? (
            <>
              <Icon name="ArrowPathIcon" size={48} className="animate-spin" />
              <span className="text-sm">PROCESSING...</span>
            </>
          ) : isRecording ? (
            <>
              <div className="w-16 h-16 bg-white rounded-lg" />
              <span className="text-lg">RELEASE TO STOP</span>
            </>
          ) : (
            <>
              <div className="w-16 h-16 bg-white rounded-full" />
              <span className="text-lg">HOLD TO RECORD</span>
            </>
          )}
        </button>

        {/* Error Display */}
        {(error || recordingError) && (
          <div className="mt-4 bg-red-900/30 border-2 border-red-500 rounded-xl p-4 max-w-sm">
            <div className="flex items-start gap-3">
              <Icon name="ExclamationTriangleIcon" size={24} className="text-red-400 flex-shrink-0" variant="solid" />
              <div className="flex-1">
                <p className="text-sm text-red-400 font-semibold mb-2">{error || recordingError}</p>
                {error && (
                  <button
                    onClick={handleRetry}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-all"
                  >
                    Retry Transcription
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
