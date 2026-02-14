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
    <div className="bg-card p-8 rounded-3xl shadow-lg reveal">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-foreground">Photo Documentation</h2>
        <div className="flex items-center gap-2">
          <Icon
            name={gpsStatus.includes('captured') ? 'MapPinIcon' : 'ExclamationTriangleIcon'}
            size={16}
            className={gpsStatus.includes('captured') ? 'text-green-500' : 'text-yellow-500'}
          />
          <span className="text-xs text-muted-foreground">{gpsStatus}</span>
        </div>
      </div>

      {/* Drag and Drop Zone */}
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`mb-6 border-2 border-dashed rounded-2xl p-8 transition-all ${
          isDragging
            ? 'border-primary bg-primary/10' :'border-border hover:border-primary/50'
        }`}
      >
        <div className="flex flex-col items-center justify-center gap-4">
          <Icon name="CloudArrowUpIcon" size={48} className="text-muted-foreground" />
          <div className="text-center">
            <p className="text-sm font-medium text-foreground mb-1">
              Drag and drop photos here
            </p>
            <p className="text-xs text-muted-foreground">or click below to browse</p>
          </div>
          <button
            onClick={handleAddPhotoClick}
            disabled={isUploading}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {isUploading ? 'Uploading...' : 'Browse Files'}
          </button>
          {uploadProgress && (
            <p className="text-xs text-primary font-medium">{uploadProgress}</p>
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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {photos.map((photo) => (
            <div key={photo.id} className="relative aspect-square rounded-xl overflow-hidden bg-muted group">
              <AppImage
                src={photo.url}
                alt={`Treatment site photo`}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => handleRemovePhoto(photo.id)}
                className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Icon name="XMarkIcon" size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground text-center mt-4">
        Upload photos of the treatment site, pest evidence, and application areas
      </p>
    </div>
  );
}