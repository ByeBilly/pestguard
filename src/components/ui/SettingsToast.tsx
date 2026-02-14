'use client';
import { useEffect, useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface SettingsToastProps {
  message: string;
  onDismiss: () => void;
  onUndo: () => void;
}

export default function SettingsToast({
  message,
  onDismiss,
  onUndo,
}: SettingsToastProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    // Slide in animation
    setTimeout(() => setIsVisible(true), 100);

    // Auto-dismiss after 9 seconds
    const dismissTimer = setTimeout(() => {
      handleDismiss();
    }, 9000);

    // Progress bar animation (9000ms total)
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev - (100 / 90); // 9000ms / 100ms intervals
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

  const handleUndo = () => {
    onUndo();
    handleDismiss();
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
                  {message}
                </h3>
                <p className="text-xs text-gray-600 mt-0.5">
                  Your changes have been saved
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

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleUndo}
              className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors active:scale-95"
            >
              <Icon name="ArrowUturnLeftIcon" size={16} />
              Undo Changes
            </button>
            <button
              onClick={handleDismiss}
              className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium text-sm hover:bg-gray-200 transition-colors active:scale-95"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}