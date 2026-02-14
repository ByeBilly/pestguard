'use client';
import { useEffect, useState } from 'react';
import Icon from '@/components/ui/AppIcon';
import { useRouter } from 'next/navigation';

interface SuccessToastProps {
  recordId: string;
  customerName: string;
  certificateUrl?: string;
  onDismiss: () => void;
}

export default function SuccessToast({
  recordId,
  customerName,
  certificateUrl,
  onDismiss,
}: SuccessToastProps) {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    // Slide in animation
    setTimeout(() => setIsVisible(true), 100);

    // Auto-dismiss after 8 seconds
    const dismissTimer = setTimeout(() => {
      handleDismiss();
    }, 8000);

    // Progress bar animation
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev - (100 / 80); // 8000ms / 100ms intervals
        return newProgress > 0 ? newProgress : 0;
      });
    }, 100);

    return () => {
      clearTimeout(dismissTimer);
      clearInterval(progressInterval);
    };
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(onDismiss, 300); // Wait for slide-out animation
  };

  const handleViewDetails = () => {
    handleDismiss();
    router.push(`/records?id=${recordId}`);
  };

  const handleDownloadCertificate = () => {
    if (certificateUrl) {
      window.open(certificateUrl, '_blank');
    }
  };

  const handleCreateNew = () => {
    handleDismiss();
    window.location.reload();
  };

  return (
    <div
      className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md transition-all duration-300 ${
        isVisible ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'
      }`}
    >
      <div className="bg-white rounded-2xl shadow-2xl border-2 border-green-200 overflow-hidden">
        {/* Progress Bar */}
        <div className="h-1 bg-green-100">
          <div
            className="h-full bg-green-500 transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="p-4">
          {/* Header with Success Icon */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Icon
                  name="CheckCircleIcon"
                  size={24}
                  className="text-green-600"
                  variant="solid"
                />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  Record Saved Successfully
                </h3>
                <p className="text-xs text-gray-600 mt-0.5">
                  Treatment record for {customerName}
                </p>
              </div>
            </div>
            <button
              onClick={handleDismiss}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Icon name="XMarkIcon" size={20} />
            </button>
          </div>

          {/* Certificate Preview */}
          {certificateUrl && (
            <div className="mb-3 bg-gray-50 rounded-xl p-3 border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center border border-gray-200 flex-shrink-0">
                  <Icon
                    name="DocumentCheckIcon"
                    size={24}
                    className="text-blue-600"
                    variant="outline"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900">
                    Compliance Certificate
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    Ready for download
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2">
            <button
              onClick={handleViewDetails}
              className="w-full py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors active:scale-95"
            >
              <Icon name="DocumentTextIcon" size={16} />
              View Record Details
            </button>

            <div className="grid grid-cols-2 gap-2">
              {certificateUrl && (
                <button
                  onClick={handleDownloadCertificate}
                  className="py-2 bg-gray-100 text-gray-700 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 hover:bg-gray-200 transition-colors active:scale-95"
                >
                  <Icon name="ArrowDownTrayIcon" size={14} />
                  Download
                </button>
              )}
              <button
                onClick={handleCreateNew}
                className="py-2 bg-gray-100 text-gray-700 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 hover:bg-gray-200 transition-colors active:scale-95"
              >
                <Icon name="PlusCircleIcon" size={14} />
                New Record
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}