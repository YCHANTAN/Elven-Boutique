import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { ToastItem, ToastType } from '../../types/toast';

interface ToastProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

const typeStyles: Record<ToastType, { icon: React.ReactNode; border: string; iconBg: string; text: string }> = {
  success: {
    icon: <CheckCircle2 className="w-5 h-5 text-naturalGreen" />,
    border: 'border-naturalGreen/20',
    iconBg: 'bg-naturalGreen/10',
    text: 'text-naturalGreen',
  },
  error: {
    icon: <AlertCircle className="w-5 h-5 text-mutedRed" />,
    border: 'border-mutedRed/20',
    iconBg: 'bg-mutedRed/10',
    text: 'text-mutedRed',
  },
  warning: {
    icon: <AlertTriangle className="w-5 h-5 text-amber-600" />,
    border: 'border-amber-500/20',
    iconBg: 'bg-amber-500/10',
    text: 'text-amber-700',
  },
  info: {
    icon: <Info className="w-5 h-5 text-primary" />,
    border: 'border-primary/20',
    iconBg: 'bg-primary/10',
    text: 'text-primary',
  },
};

export const ToastComponent: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  const { id, title, description, type = 'info', duration = 4000, action, dismissible = true } = toast;
  const [progress, setProgress] = useState(100);
  const style = typeStyles[type];

  useEffect(() => {
    if (!duration || duration === Infinity) return;

    const intervalTime = 50;
    const step = (intervalTime / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev <= step) {
          clearInterval(timer);
          onDismiss(id);
          return 0;
        }
        return prev - step;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [id, duration, onDismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.9, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className={`relative overflow-hidden w-full max-w-sm bg-white/95 backdrop-blur-md border ${style.border} rounded-2xl p-4 shadow-premium group flex flex-col pointer-events-auto`}
    >
      <div className="flex items-start space-x-3">
        {/* Icon */}
        <div className={`p-2 rounded-xl flex-shrink-0 ${style.iconBg}`}>
          {style.icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 pt-0.5">
          {title && (
            <h4 className="text-sm font-semibold text-primary-dark font-sans leading-tight">
              {title}
            </h4>
          )}
          {description && (
            <p className="mt-1 text-xs text-text-light font-light leading-relaxed break-words">
              {description}
            </p>
          )}

          {(action || toast.secondaryAction) && (
            <div className="mt-3 flex items-center space-x-2">
              {action && (
                <button
                  onClick={() => {
                    action.onClick();
                    onDismiss(id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all focus:outline-none shadow-sm ${
                    action.variant === 'danger'
                      ? 'bg-mutedRed text-white hover:bg-red-700'
                      : action.variant === 'secondary'
                      ? 'bg-secondary-dark text-text-light hover:bg-secondary-dark/80'
                      : style.text + ' bg-white border border-current hover:bg-secondary-dark/30'
                  }`}
                >
                  {action.label}
                </button>
              )}
              {toast.secondaryAction && (
                <button
                  onClick={() => {
                    if (toast.secondaryAction?.onClick) toast.secondaryAction.onClick();
                    onDismiss(id);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium text-text-light hover:text-primary-dark hover:bg-secondary-dark/60 transition-colors focus:outline-none"
                >
                  {toast.secondaryAction.label}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Dismiss Button */}
        {dismissible && (
          <button
            onClick={() => onDismiss(id)}
            className="p-1 rounded-lg text-text-light/50 hover:text-primary-dark hover:bg-secondary-dark/60 transition-colors focus:outline-none"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Subtle Progress Bar */}
      {duration && duration !== Infinity && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-secondary-dark/50 overflow-hidden">
          <div
            className={`h-full transition-all duration-75 ease-linear ${
              type === 'success'
                ? 'bg-naturalGreen'
                : type === 'error'
                ? 'bg-mutedRed'
                : type === 'warning'
                ? 'bg-amber-500'
                : 'bg-primary'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </motion.div>
  );
};
