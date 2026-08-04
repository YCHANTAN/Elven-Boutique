import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { ToastItem, SnackbarItem, ConfirmModalOptions } from '../../types/toast';
import { ToastComponent } from './ToastComponent';
import { SnackbarComponent } from './SnackbarComponent';
import { ConfirmModal } from './ConfirmModal';

interface ToastContainerProps {
  toasts: ToastItem[];
  snackbar: SnackbarItem | null;
  confirmModalOptions: ConfirmModalOptions | null;
  onDismissToast: (id: string) => void;
  onDismissSnackbar: () => void;
  onCloseConfirmModal: () => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  snackbar,
  confirmModalOptions,
  onDismissToast,
  onDismissSnackbar,
  onCloseConfirmModal,
}) => {
  return (
    <>
      {/* Top-Right Toasts Container */}
      <div
        className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[9999] flex flex-col space-y-3 pointer-events-none max-w-sm w-full px-4 sm:px-0"
        aria-live="polite"
        aria-atomic="true"
      >
        <AnimatePresence mode="sync">
          {toasts.map((toast) => (
            <ToastComponent key={toast.id} toast={toast} onDismiss={onDismissToast} />
          ))}
        </AnimatePresence>
      </div>

      {/* Bottom-Center Snackbar Container */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] pointer-events-none max-w-md w-[calc(100%-2rem)] flex justify-center">
        <AnimatePresence mode="wait">
          {snackbar && (
            <SnackbarComponent
              key={snackbar.id}
              snackbar={snackbar}
              onDismiss={onDismissSnackbar}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Centered Confirmation Dialog Modal */}
      <ConfirmModal options={confirmModalOptions} onClose={onCloseConfirmModal} />
    </>
  );
};
