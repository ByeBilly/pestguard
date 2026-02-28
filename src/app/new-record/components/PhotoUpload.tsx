'use client';
import { useState, useEffect, useRef, DragEvent } from 'react';
import Icon from '@/components/ui/AppIcon';
import AppImage from '@/components/ui/AppImage';
import { createClient } from '@/lib/supabase/client';

interface PhotoData {
  id: string;
  url: string;
  file: File;
  storagePath?: string;
}

interface PhotoUploadProps {
  photos: PhotoData[];
  onPhotosChange: (photos: PhotoData[]) => void;
  onGpsCapture: (lat: number, lng: number, accuracy: number) => void;
}

export default function PhotoUpload({ photos, onPhotosChange, onGpsCapture }: PhotoUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [gpsStatus, setGpsStatus] = useState<string>('Not captured');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  // Capture geolocation on component mount
  useEffect(() => {
    if ('geolocation' in navigator) {
      setGpsStatus('Capturing location...');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          onGpsCapture(latitude, longitude, accuracy);
          setGpsStatus(`GPS captured (±${Math.round(accuracy)}m)`);
        },
        (error) => {
          console.error('Geolocation error:', error);
          setGpsStatus('GPS unavailable');
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    } else {
      setGpsStatus('GPS not supported');
    }
  }, [onGpsCapture]);

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files).filter((file) =>
      file.type.startsWith('image/')
    );

    if (files.length > 0) {
      await uploadFiles(files);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      await uploadFiles(files);
    }
  };

  const uploadFiles = async (files: File[]) => {
    setIsUploading(true);
    setUploadProgress(`Uploading ${files.length} photo(s)...`);

    const newPhotos: PhotoData[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${fileName}`;

      try {
        // Upload to Supabase Storage
        const { data, error } = await supabase.storage
          .from('record-photos')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (error) {
          console.error('Upload error:', error);
          setUploadProgress(`Error uploading ${file.name}`);
          continue;
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('record-photos')
          .getPublicUrl(filePath);

        newPhotos.push({
          id: `photo-${Date.now()}-${i}`,
          url: urlData.publicUrl,
          file,
          storagePath: filePath,
        });
      } catch (err) {
        console.error('Upload failed:', err);
      }
    }

    onPhotosChange([...photos, ...newPhotos]);
    setIsUploading(false);
    setUploadProgress('');
  };

  const handleRemovePhoto = async (photoId: string) => {
    const photoToRemove = photos.find((p) => p.id === photoId);
    if (photoToRemove?.storagePath) {
      // Delete from Supabase Storage
      await supabase.storage.from('record-photos').remove([photoToRemove.storagePath]);
    }
    onPhotosChange(photos.filter((p) => p.id !== photoId));
  };

  const handleAddPhotoClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-card p-10 rounded-[2.5rem] shadow-industrial-lg border border-slate-800 reveal overflow-hidden relative">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-foreground mb-1">Documentation</h2>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Visual Evidence & Geolocation</p>
        </div>
        
        <div className={`flex items-center gap-3 px-4 py-2 rounded-full border shadow-inner-tactile transition-colors ${
          gpsStatus.includes('captured') 
            ? 'bg-green-500/10 border-green-500/30' 
            : 'bg-yellow-500/10 border-yellow-500/30'
        }`}>
          <Icon
            name={gpsStatus.includes('captured') ? 'MapPinIcon' : 'ExclamationTriangleIcon'}
            size={18}
            variant="solid"
            className={gpsStatus.includes('captured') ? 'text-green-500' : 'text-yellow-500'}
          />
          <span className={`text-[11px] font-black uppercase tracking-tight ${
            gpsStatus.includes('captured') ? 'text-green-500' : 'text-yellow-500'
          }`}>{gpsStatus}</span>
        </div>
      </div>

      {/* Industrial Drop Zone */}
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`mb-8 border-4 border-dashed rounded-[2rem] p-10 transition-all group relative overflow-hidden ${
          isDragging
            ? 'border-primary bg-primary/10 scale-[0.99]' 
            : 'border-slate-800 bg-slate-900/40 hover:border-primary/40'
        }`}
      >
        <div className="flex flex-col items-center justify-center gap-6 relative z-10">
          <div className="w-20 h-20 rounded-2xl bg-slate-800 flex items-center justify-center shadow-industrial border border-slate-700 transition-transform group-hover:scale-110">
            <Icon name="CameraIcon" size={32} variant="solid" className="text-primary" />
          </div>
          <div className="text-center space-y-2">
            <p className="text-lg font-black uppercase tracking-tighter text-foreground">
              {isUploading ? 'Syncing...' : 'Field Capture'}
            </p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Record Treatment Evidence</p>
          </div>
          
          <button
            onClick={handleAddPhotoClick}
            disabled={isUploading}
            className="w-full md:w-auto px-10 py-5 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-orange-600 transition-all active:scale-95 shadow-lg shadow-primary/20 border-b-4 border-orange-700 active:border-b-0"
          >
            {isUploading ? 'Uploading...' : 'Launch Camera'}
          </button>
          
          {uploadProgress && (
            <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center rounded-[1.5rem] animate-in fade-in zoom-in">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-xs font-black text-primary uppercase tracking-widest leading-loose">{uploadProgress}</p>
            </div>
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Photo Grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-2 bg-slate-900/60 rounded-[1.5rem] border border-slate-800/60">
          {photos.map((photo) => (
            <div key={photo.id} className="relative aspect-square rounded-xl overflow-hidden bg-slate-800 group border border-slate-700 shadow-inner-tactile">
              <AppImage
                src={photo.url}
                alt={`Treatment site photo`}
                className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <button
                onClick={() => handleRemovePhoto(photo.id)}
                className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center bg-red-600 text-white rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 active:scale-90"
              >
                <Icon name="TrashIcon" size={16} variant="solid" />
              </button>
              <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/60 rounded text-[8px] font-black text-white uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                Verified
              </div>
            </div>
          ))}
        </div>
      )}

      {photos.length === 0 && (
        <div className="text-center py-4">
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">No Visual Assets Logged</p>
        </div>
      )}
    </div>
  );
}