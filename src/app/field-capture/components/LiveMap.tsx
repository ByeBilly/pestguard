'use client';
import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Icon from '@/components/ui/AppIcon';

interface LiveMapProps {
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
}

export default function LiveMap({ lat, lng, accuracy }: LiveMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize map
    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current, {
        center: [lat || 0, lng || 0],
        zoom: 16,
        zoomControl: true,
      });

      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(mapRef.current);
    }

    // Set 30-second timeout for GPS acquisition
    if (!lat && !error) {
      timeoutRef.current = setTimeout(() => {
        if (!lat) {
          setIsLoading(false);
          setError('GPS timeout: Unable to acquire location after 30 seconds. Please ensure location services are enabled and you have a clear view of the sky.');
        }
      }, 30000);
    }

    // Update marker and accuracy circle
    if (lat && lng && mapRef.current) {
      setIsLoading(false);
      setError(null);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Remove existing marker and circle
      if (markerRef.current) {
        markerRef.current.remove();
      }
      if (circleRef.current) {
        circleRef.current.remove();
      }

      // Create custom icon
      const customIcon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            width: 20px;
            height: 20px;
            background: #15803d;
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          "></div>
        `,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      // Add marker
      markerRef.current = L.marker([lat, lng], { icon: customIcon }).addTo(mapRef.current);

      // Add accuracy halo (circle)
      if (accuracy) {
        circleRef.current = L.circle([lat, lng], {
          radius: accuracy,
          color: '#15803d',
          fillColor: '#15803d',
          fillOpacity: 0.15,
          weight: 2,
        }).addTo(mapRef.current);
      }

      // Center map on location
      mapRef.current.setView([lat, lng], 16);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [lat, lng, accuracy, error]);

  // Check for geolocation support and handle errors
  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setIsLoading(false);
      setError('Geolocation is not supported by your browser. Please use a modern browser with location services.');
    }
  }, []);

  const handleRetry = () => {
    setIsLoading(true);
    setError(null);
    
    // Trigger parent component to restart GPS acquisition
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          // Success handled by parent component's watchPosition
        },
        (err) => {
          setIsLoading(false);
          if (err.code === err.PERMISSION_DENIED) {
            setError('Location permission denied. Please enable location access in your browser settings and try again.');
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            setError('Location unavailable. Please check your device\'s location services and ensure you have a clear view of the sky.');
          } else if (err.code === err.TIMEOUT) {
            setError('GPS timeout: Unable to acquire location. Please ensure location services are enabled and try again.');
          } else {
            setError('Failed to get location. Please check your device settings and try again.');
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 30000,
          maximumAge: 0,
        }
      );
    }
  };

  return (
    <div className="relative">
      <div ref={containerRef} className="w-full h-64" />
      {isLoading && !error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/90">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mb-3"></div>
          <p className="text-sm text-foreground font-medium">Acquiring GPS signal...</p>
          <p className="text-xs text-muted-foreground mt-1">This may take up to 30 seconds</p>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/90 p-4">
          <Icon name="ExclamationTriangleIcon" size={40} className="text-yellow-500 mb-3" />
          <p className="text-xs text-foreground text-center mb-4 leading-relaxed max-w-xs">{error}</p>
          <button
            onClick={handleRetry}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <Icon name="ArrowPathIcon" size={16} />
            <span>Retry GPS</span>
          </button>
        </div>
      )}
    </div>
  );
}
