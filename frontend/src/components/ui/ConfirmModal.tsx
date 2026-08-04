import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Trash2, HelpCircle, X } from 'lucide-react';
import { ConfirmModalOptions } from '../../types/toast';

interface ConfirmModalProps {
  options: ConfirmModalOptions | null;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ options, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && options) {
        if (options.onCancel) options.onCancel();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [options, onClose]);

  if (!options) return null;

  const {
    title,
    description,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'danger',
    icon = 'trash',
    onConfirm,
    onCancel,
  } = options;

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
    onClose();
  };

  return (
    <AnimatePresence mode="wait">
      {options && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleCancel}
            className="fixed inset-0 bg-primary-dark/50 backdrop-blur-sm"
          />

          {/* Modal Dialog Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative bg-white border border-secondary-dark rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 z-10 pointer-events-auto"
            role="dialog"
            aria-modal="true"
          >
            {/* Close Button */}
            <button
              onClick={handleCancel}
              className="absolute top-5 right-5 p-1.5 rounded-full text-text-light/60 hover:text-primary-dark hover:bg-secondary-dark/60 transition-colors focus:outline-none"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-4">
              {/* Icon Badge */}
              <div
                className={`p-3.5 rounded-2xl flex items-center justify-center ${
                  variant === 'danger'
                    ? 'bg-mutedRed/10 text-mutedRed border border-mutedRed/20'
                    : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                }`}
              >
                {icon === 'trash' ? (
                  <Trash2 className="w-7 h-7 stroke-[1.8]" />
                ) : icon === 'warning' ? (
                  <AlertTriangle className="w-7 h-7 stroke-[1.8]" />
                ) : (
                  <HelpCircle className="w-7 h-7 stroke-[1.8]" />
                )}
              </div>

              {/* Title & Description */}
              <div className="space-y-2">
                <h3 className="text-xl font-serif text-primary-dark leading-snug font-medium">
                  {title}
                </h3>
                {description && (
                  <p className="text-xs sm:text-sm text-text-light font-light leading-relaxed">
                    {description}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 w-full pt-2">
              <button
                type="button"
                onClick={handleCancel}
                className="w-full py-3 px-4 rounded-xl border border-accent/40 bg-secondary-dark/30 hover:bg-secondary-dark text-xs sm:text-sm font-semibold text-primary-dark transition-all focus:outline-none text-center"
              >
                {cancelText}
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                className={`w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold text-white transition-all shadow-sm focus:outline-none text-center ${
                  variant === 'danger'
                    ? 'bg-mutedRed hover:bg-red-700 active:scale-[0.98]'
                    : 'bg-primary hover:bg-primary-light active:scale-[0.98]'
                }`}
              >
                {confirmText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
