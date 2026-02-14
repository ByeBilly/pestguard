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

interface VoiceCaptureProps {
  onTranscriptionComplete: (data: RecordData, transcript: string) => void;
}

export default function VoiceCapture({ onTranscriptionComplete }: VoiceCaptureProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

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
        await sendAudioToAPI(audioBlob);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Error starting recording:', err);
      setError('Failed to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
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
        throw new Error('Failed to transcribe audio');
      }

      const result = await response.json();
      
      // Pass data to parent component
      onTranscriptionComplete(result.extracted_record_json, result.transcript);
    } catch (err: any) {
      console.error('Error processing audio:', err);
      setError('Failed to process audio. Please try again.');
    } finally {
      setIsProcessing(false);
      setRecordingTime(0);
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

  if (!isHydrated) {
    return (
      <div className="bg-card p-12 rounded-3xl shadow-lg text-center reveal">
        <div className="w-32 h-32 mx-auto rounded-full bg-muted flex items-center justify-center mb-6">
          <Icon name="MicrophoneIcon" size={48} className="text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Voice Capture</h2>
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="bg-card p-12 rounded-3xl shadow-lg text-center reveal">
      <button
        onClick={handleRecordToggle}
        disabled={isProcessing}
        className={`w-32 h-32 mx-auto rounded-full flex items-center justify-center mb-6 transition-all ${
          isProcessing
            ? 'bg-muted cursor-not-allowed'
            : isRecording
            ? 'bg-error animate-pulse-glow' :'bg-primary hover:bg-primary/90'
        }`}
      >
        <Icon
          name={isRecording ? 'StopIcon' : 'MicrophoneIcon'}
          size={48}
          className="text-white"
        />
      </button>
      
      <h2 className="text-2xl font-bold text-foreground mb-2">
        {isProcessing
          ? 'Processing Audio...'
          : isRecording
          ? `Recording... ${formatTime(recordingTime)}`
          : 'Tap to Start Recording'}
      </h2>
      
      <p className="text-sm text-muted-foreground mb-6">
        {isProcessing
          ? 'Transcribing and extracting treatment details'
          : isRecording
          ? 'Speak clearly and describe the treatment details' :'Describe the pest, location, treatment method, and chemicals used'}
      </p>
      
      {error && (
        <div className="mb-6 p-4 bg-error/10 border border-error/20 rounded-xl">
          <p className="text-sm text-error">{error}</p>
        </div>
      )}
      
      {isRecording && (
        <div className="flex justify-center items-center gap-2">
          <div className="w-2 h-8 bg-error rounded-full animate-pulse"></div>
          <div
            className="w-2 h-12 bg-error rounded-full animate-pulse"
            style={{ animationDelay: '0.1s' }}
          ></div>
          <div
            className="w-2 h-16 bg-error rounded-full animate-pulse"
            style={{ animationDelay: '0.2s' }}
          ></div>
          <div
            className="w-2 h-12 bg-error rounded-full animate-pulse"
            style={{ animationDelay: '0.3s' }}
          ></div>
          <div className="w-2 h-8 bg-error rounded-full animate-pulse"></div>
        </div>
      )}
      
      {isProcessing && (
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      )}
    </div>
  );
}