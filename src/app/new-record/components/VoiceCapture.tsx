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
      <div className="bg-card p-12 rounded-[2rem] shadow-industrial border border-border text-center reveal">
        <div className="w-48 h-48 mx-auto rounded-full bg-muted flex items-center justify-center mb-8 border-4 border-slate-800 shadow-inner-tactile">
          <Icon name="MicrophoneIcon" size={64} className="text-muted-foreground opacity-20" />
        </div>
        <h2 className="text-3xl font-black uppercase tracking-tighter text-foreground mb-2">Voice Capture</h2>
        <p className="text-slate-400 font-mono text-xs uppercase tracking-widest">System Initializing...</p>
      </div>
    );
  }

  return (
    <div className="bg-card p-10 md:p-14 rounded-[2.5rem] shadow-industrial-lg border border-slate-800 text-center reveal relative overflow-hidden">
      {/* Industrial Background Accent */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
      
      <button
        onClick={handleRecordToggle}
        disabled={isProcessing}
        className={`relative w-48 h-48 md:w-56 md:h-56 mx-auto rounded-full flex items-center justify-center mb-10 transition-all duration-300 active:scale-95 border-8 shadow-industrial ${
          isProcessing
            ? 'bg-slate-800 border-slate-700 cursor-not-allowed'
            : isRecording
            ? 'bg-red-600 border-red-500 animate-pulse-glow shadow-[0_0_50px_rgba(239,68,68,0.4)]' 
            : 'bg-primary border-orange-400 hover:scale-105 active:shadow-inner-tactile'
        }`}
        style={{ touchAction: 'manipulation' }} // Prevent zooming on fast taps
      >
        <div className={`absolute inset-0 rounded-full border-4 border-white/20 ${isRecording ? 'animate-inner-glow' : ''}`}></div>
        <Icon
          name={isRecording ? 'StopIcon' : 'MicrophoneIcon'}
          size={isRecording ? 72 : 86}
          variant="solid"
          className="text-white drop-shadow-md"
        />
        
        {/* Visual Cue for Gloves */}
        {!isRecording && !isProcessing && (
          <div className="absolute -bottom-2 px-4 py-1 bg-white text-primary text-[10px] font-black rounded-full shadow-md uppercase tracking-widest whitespace-nowrap">
            Glove Optimized
          </div>
        )}
      </button>
      
      <div className="space-y-4 relative z-10">
        <h2 className={`text-4xl font-black uppercase tracking-tighter transition-colors ${isRecording ? 'text-red-500' : 'text-foreground'}`}>
          {isProcessing
            ? 'Analyzing...'
            : isRecording
            ? formatTime(recordingTime)
            : 'Ready to Record'}
        </h2>
        
        <p className="text-sm font-medium text-slate-400 max-w-xs mx-auto leading-relaxed">
          {isProcessing
            ? 'Compiling treatment data and geolocation verify...'
            : isRecording
            ? 'Describe site conditions, chemicals, and findings.' 
            : 'Massive button for easy access on-site. Tap to begin voice logging.'}
        </p>
      </div>
      
      {error && (
        <div className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
          <p className="text-xs font-bold text-red-500 uppercase tracking-tight">{error}</p>
        </div>
      )}
      
      {isRecording && (
        <div className="flex justify-center items-center gap-1.5 mt-8 h-12">
          {[...Array(5)].map((_, i) => (
            <div 
              key={i}
              className="w-1.5 bg-red-500 rounded-full animate-pulse"
              style={{ 
                height: `${[40, 70, 100, 70, 40][i]}%`,
                animationDelay: `${i * 0.1}s`,
                opacity: 0.8
              }}
            ></div>
          ))}
        </div>
      )}
      
      {isProcessing && (
        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent shadow-md"></div>
          <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Processing Signal</span>
        </div>
      )}
    </div>
  );
}