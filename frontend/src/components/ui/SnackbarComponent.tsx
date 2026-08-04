import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { SnackbarItem } from '../../types/toast';

interface SnackbarProps {
  snackbar: SnackbarItem;
  onDismiss: () => void;
}

export const SnackbarComponent: React.FC<SnackbarProps> = ({ snackbar, onDismiss }) => {
  const { message, actionText, onAction, duration = 5000, dismissible = true } = snackbar;

  useEffect(() => {
    if (!duration || duration === Infinity) return;
    const timer = setTimeout(() => {
      onDismiss();
    }, duration);

    return () => clearTimeout(timer);
  }, [snackbar, duration, onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 30, scale: 0.95, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
      className="w-full max-w-md bg-primary-dark/95 backdrop-blur-md text-secondary shadow-2xl rounded-full px-5 py-3.5 flex items-center justify-between border border-accent/20 space-x-4 pointer-events-auto"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center space-x-3 min-w-0">
        <span className="p-1.5 rounded-full bg-accent/20 text-accent-light flex-shrink-0">
          <Sparkles className="w-4 h-4" />
        </span>
        <p className="text-xs sm:text-sm font-medium text-secondary truncate font-sans">
          {message}
        </p>
      </div>

      <div className="flex items-center space-x-2 flex-shrink-0">
        {actionText && onAction && (
          <button
            onClick={() => {
              onAction();
              onDismiss();
            }}
            className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-accent-light hover:text-white bg-primary-light/70 hover:bg-primary-light transition-all border border-accent/30 focus:outline-none focus:ring-1 focus:ring-accent"
          >
            {actionText}
          </button>
        )}

        {dismissible && (
          <button
            onClick={onDismiss}
            className="p-1 rounded-full text-secondary/60 hover:text-white hover:bg-primary-light/50 transition-colors focus:outline-none"
            aria-label="Close snackbar"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
};
