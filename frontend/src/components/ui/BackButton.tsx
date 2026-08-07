import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
  /** Optional target path to navigate to. If omitted, uses history back or defaults to home '/' */
  to?: string;
  /** Accessible label & tooltip title */
  label?: string;
  /** Additional CSS class names */
  className?: string;
  /** Optional custom click handler */
  onClick?: () => void;
}

export const BackButton: React.FC<BackButtonProps> = ({
  to,
  label = 'Back',
  className = '',
  onClick,
}) => {
  const navigate = useNavigate();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onClick) {
      onClick();
      return;
    }

    if (to) {
      navigate(to);
    } else {
      if (window.history.length > 2) {
        navigate(-1);
      } else {
        navigate('/');
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={label}
      aria-label={label}
      className={`inline-flex items-center justify-center w-9 h-9 rounded-full bg-white hover:bg-secondary-dark text-primary-dark border border-secondary-dark shadow-xs hover:shadow-soft transition-all duration-200 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${className}`}
    >
      <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5 shrink-0" />
    </button>
  );
};

export default BackButton;
