export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastAction {
  label: string;
  onClick: () => void;
  variant?: 'danger' | 'primary' | 'secondary';
}

export interface ToastOptions {
  id?: string;
  title?: string;
  description?: string;
  type?: ToastType;
  duration?: number;
  action?: ToastAction;
  secondaryAction?: ToastAction;
  dismissible?: boolean;
}

export interface ToastItem extends ToastOptions {
  id: string;
  createdAt: number;
}

export interface SnackbarOptions {
  id?: string;
  message: string;
  type?: ToastType;
  actionText?: string;
  onAction?: () => void;
  duration?: number;
  dismissible?: boolean;
}

export interface SnackbarItem extends SnackbarOptions {
  id: string;
}

export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

export interface ConfirmModalOptions {
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'primary';
  icon?: 'trash' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel?: () => void;
}

export interface ToastContextType {
  toasts: ToastItem[];
  snackbar: SnackbarItem | null;
  confirmModalOptions: ConfirmModalOptions | null;
  showToast: (options: ToastOptions | string, type?: ToastType) => string;
  success: (title: string, description?: string) => string;
  error: (title: string, description?: string) => string;
  warning: (title: string, description?: string) => string;
  info: (title: string, description?: string) => string;
  confirm: (options: ConfirmOptions) => string;
  confirmModal: (options: ConfirmModalOptions) => void;
  closeConfirmModal: () => void;
  toast: {
    success: (title: string, description?: string) => string;
    error: (title: string, description?: string) => string;
    warning: (title: string, description?: string) => string;
    info: (title: string, description?: string) => string;
    confirm: (options: ConfirmOptions) => string;
    confirmModal: (options: ConfirmModalOptions) => void;
    show: (options: ToastOptions | string, type?: ToastType) => string;
    dismiss: (id: string) => void;
  };
  removeToast: (id: string) => void;
  showSnackbar: (
    message: string,
    actionText?: string,
    onAction?: () => void,
    duration?: number
  ) => string;
  removeSnackbar: () => void;
}
