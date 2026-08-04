import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import {
  ToastContextType,
  ToastItem,
  ToastOptions,
  ToastType,
  SnackbarItem,
  ConfirmOptions,
  ConfirmModalOptions,
} from '../types/toast';
import { ToastContainer } from '../components/ui/ToastContainer';

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [snackbar, setSnackbar] = useState<SnackbarItem | null>(null);
  const [confirmModalOptions, setConfirmModalOptions] = useState<ConfirmModalOptions | null>(null);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const removeSnackbar = useCallback(() => {
    setSnackbar(null);
  }, []);

  const closeConfirmModal = useCallback(() => {
    setConfirmModalOptions(null);
  }, []);

  const confirmModal = useCallback((options: ConfirmModalOptions) => {
    setConfirmModalOptions(options);
  }, []);

  const showToast = useCallback(
    (options: ToastOptions | string, typeOverride?: ToastType): string => {
      const id = 'toast_' + Math.random().toString(36).substring(2, 9);
      let newToast: ToastItem;

      if (typeof options === 'string') {
        newToast = {
          id,
          title: options,
          type: typeOverride || 'info',
          duration: 4000,
          createdAt: Date.now(),
        };
      } else {
        newToast = {
          id,
          duration: 4000,
          ...options,
          type: options.type || typeOverride || 'info',
          createdAt: Date.now(),
        };
      }

      setToasts((prev) => {
        const list = [...prev, newToast];
        return list.length > 4 ? list.slice(list.length - 4) : list;
      });

      return id;
    },
    []
  );

  const success = useCallback(
    (title: string, description?: string) => {
      return showToast({ title, description, type: 'success' });
    },
    [showToast]
  );

  const error = useCallback(
    (title: string, description?: string) => {
      return showToast({ title, description, type: 'error' });
    },
    [showToast]
  );

  const warning = useCallback(
    (title: string, description?: string) => {
      return showToast({ title, description, type: 'warning' });
    },
    [showToast]
  );

  const info = useCallback(
    (title: string, description?: string) => {
      return showToast({ title, description, type: 'info' });
    },
    [showToast]
  );

  const confirm = useCallback(
    ({
      title,
      description,
      confirmText = 'Delete',
      cancelText = 'Cancel',
      onConfirm,
      onCancel,
    }: ConfirmOptions): string => {
      return showToast({
        title,
        description,
        type: 'warning',
        duration: 10000,
        action: {
          label: confirmText,
          variant: 'danger',
          onClick: onConfirm,
        },
        secondaryAction: {
          label: cancelText,
          variant: 'secondary',
          onClick: () => {
            if (onCancel) onCancel();
          },
        },
      });
    },
    [showToast]
  );

  const showSnackbar = useCallback(
    (
      message: string,
      actionText?: string,
      onAction?: () => void,
      duration: number = 5000
    ): string => {
      const id = 'snack_' + Math.random().toString(36).substring(2, 9);
      setSnackbar({
        id,
        message,
        actionText,
        onAction,
        duration,
      });
      return id;
    },
    []
  );

  const toastObj = useMemo(
    () => ({
      success,
      error,
      warning,
      info,
      confirm,
      confirmModal,
      show: showToast,
      dismiss: removeToast,
    }),
    [success, error, warning, info, confirm, confirmModal, showToast, removeToast]
  );

  return (
    <ToastContext.Provider
      value={{
        toasts,
        snackbar,
        confirmModalOptions,
        showToast,
        success,
        error,
        warning,
        info,
        confirm,
        confirmModal,
        closeConfirmModal,
        toast: toastObj,
        removeToast,
        showSnackbar,
        removeSnackbar,
      }}
    >
      {children}
      <ToastContainer
        toasts={toasts}
        snackbar={snackbar}
        confirmModalOptions={confirmModalOptions}
        onDismissToast={removeToast}
        onDismissSnackbar={removeSnackbar}
        onCloseConfirmModal={closeConfirmModal}
      />
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
