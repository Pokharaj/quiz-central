import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { cn } from '../../utils/cn';
import { createPortal } from 'react-dom';
import { 
  XMarkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ExclamationCircleIcon,
  FaceFrownIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { Button } from './Button';

// Modal Component
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  children: React.ReactNode;
  className?: string;
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  size = 'md',
  children,
  className,
  showCloseButton = true,
  closeOnOverlayClick = true,
  closeOnEscape = true
}) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closeOnEscape) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, closeOnEscape, onClose]);

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-7xl mx-4'
  };

  if (!isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black/50 transition-opacity"
          onClick={closeOnOverlayClick ? onClose : undefined}
          aria-hidden="true"
        />
        
        {/* Modal */}
        <div
          ref={modalRef}
          className={cn(
            'relative bg-dark-800 rounded-lg shadow-dark-xl transform transition-all',
            'w-full',
            sizeClasses[size],
            className
          )}
        >
          {/* Header */}
          {(title || showCloseButton) && (
            <div className="flex items-center justify-between p-6 border-b border-dark-700">
              <h3 className="text-lg font-semibold text-gray-100">
                {title}
              </h3>
              {showCloseButton && (
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-200 transition-colors"
                  aria-label="Close modal"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              )}
            </div>
          )}
          
          {/* Content */}
          <div className="p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

// Modal subcomponents
export const ModalHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className
}) => (
  <div className={cn('pb-4 border-b border-dark-700', className)}>
    {children}
  </div>
);

export const ModalFooter: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className
}) => (
  <div className={cn('pt-4 border-t border-dark-700 flex justify-end space-x-3', className)}>
    {children}
  </div>
);

// Alert Component
interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'danger';
  title?: string;
  children: React.ReactNode;
  onClose?: () => void;
  className?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}

export const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  children,
  onClose,
  className,
  icon,
  actions
}) => {
  const variantClasses = {
    info: 'bg-primary-500/10 border-primary-500/30 text-primary-100',
    success: 'bg-success-500/10 border-success-500/30 text-success-100',
    warning: 'bg-warning-500/10 border-warning-500/30 text-warning-100',
    danger: 'bg-danger-500/10 border-danger-500/30 text-danger-100'
  };

  const iconClasses = {
    info: 'text-primary-500',
    success: 'text-success-500',
    warning: 'text-warning-500',
    danger: 'text-danger-500'
  };

  const defaultIcons = {
    info: <InformationCircleIcon className="w-5 h-5" />,
    success: <CheckCircleIcon className="w-5 h-5" />,
    warning: <ExclamationTriangleIcon className="w-5 h-5" />,
    danger: <ExclamationCircleIcon className="w-5 h-5" />
  };

  return (
    <div className={cn(
      'rounded-lg border p-4',
      variantClasses[variant],
      className
    )}>
      <div className="flex">
        <div className={cn('flex-shrink-0', iconClasses[variant])}>
          {icon || defaultIcons[variant]}
        </div>
        
        <div className="ml-3 flex-1">
          {title && (
            <h4 className="font-medium mb-1">{title}</h4>
          )}
          <div className="text-sm opacity-90">
            {children}
          </div>
          
          {actions && (
            <div className="mt-3">
              {actions}
            </div>
          )}
        </div>
        
        {onClose && (
          <div className="ml-auto pl-3">
            <button
              onClick={onClose}
              className={cn(
                'inline-flex rounded-md p-1.5 hover:bg-black/10 transition-colors',
                iconClasses[variant]
              )}
              aria-label="Close alert"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Toast System
interface Toast {
  id: string;
  variant: 'info' | 'success' | 'warning' | 'danger';
  title?: string;
  message: string;
  duration?: number;
  onClose?: () => void;
}

interface ToastContextType {
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

interface ToastProviderProps {
  children: React.ReactNode;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export const ToastProvider: React.FC<ToastProviderProps> = ({
  children,
  position = 'top-right'
}) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast = { ...toast, id };
    
    setToasts(prev => [...prev, newToast]);

    // Auto-remove toast after duration
    if (toast.duration !== 0) {
      setTimeout(() => {
        removeToast(id);
      }, toast.duration || 5000);
    }
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4'
  };

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      
      {/* Toast Container */}
      {createPortal(
        <div className={cn('fixed z-50 space-y-3', positionClasses[position])}>
          {toasts.map(toast => (
            <ToastItem
              key={toast.id}
              toast={toast}
              onClose={() => removeToast(toast.id)}
            />
          ))}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
};

interface ToastItemProps {
  toast: Toast;
  onClose: () => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger animation
    setTimeout(() => setIsVisible(true), 10);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 150);
  };

  const variantClasses = {
    info: 'bg-primary-500 border-primary-400',
    success: 'bg-success-500 border-success-400',
    warning: 'bg-warning-500 border-warning-400',
    danger: 'bg-danger-500 border-danger-400'
  };

  const defaultIcons = {
    info: <InformationCircleIcon className="w-5 h-5 text-white" />,
    success: <CheckCircleIcon className="w-5 h-5 text-white" />,
    warning: <ExclamationTriangleIcon className="w-5 h-5 text-white" />,
    danger: <ExclamationCircleIcon className="w-5 h-5 text-white" />
  };

  return (
    <div className={cn(
      'max-w-sm w-full rounded-lg border shadow-lg transform transition-all duration-150',
      'bg-dark-800 border-dark-700',
      isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
    )}>
      <div className="p-4">
        <div className="flex">
          <div className={cn('flex-shrink-0 p-1 rounded-md', variantClasses[toast.variant])}>
            {defaultIcons[toast.variant]}
          </div>
          
          <div className="ml-3 flex-1">
            {toast.title && (
              <h4 className="font-medium text-gray-100">{toast.title}</h4>
            )}
            <p className={cn('text-sm', toast.title ? 'mt-1 text-gray-400' : 'text-gray-100')}>
              {toast.message}
            </p>
          </div>
          
          <button
            onClick={handleClose}
            className="ml-4 text-gray-400 hover:text-gray-200 transition-colors"
            aria-label="Close toast"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Loading Components
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  color?: 'primary' | 'white' | 'gray';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  className,
  color = 'primary'
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  };

  const colorClasses = {
    primary: 'text-primary-500',
    white: 'text-white',
    gray: 'text-gray-400'
  };

  return (
    <svg
      className={cn(
        'animate-spin',
        sizeClasses[size],
        colorClasses[color],
        className
      )}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
};

interface LoadingOverlayProps {
  isLoading: boolean;
  children: React.ReactNode;
  text?: string;
  className?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isLoading,
  children,
  text = 'Loading...',
  className
}) => {
  return (
    <div className={cn('relative', className)}>
      {children}
      
      {isLoading && (
        <div className="absolute inset-0 bg-dark-900/75 backdrop-blur-sm flex items-center justify-center rounded-lg">
          <div className="text-center">
            <LoadingSpinner size="lg" />
            <p className="mt-3 text-gray-300 font-medium">{text}</p>
          </div>
        </div>
      )}
    </div>
  );
};

interface SkeletonProps {
  variant?: 'text' | 'rectangular' | 'circular';
  width?: string | number;
  height?: string | number;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  width,
  height,
  className
}) => {
  const baseClasses = 'bg-dark-700 animate-pulse';
  
  const variantClasses = {
    text: 'rounded h-4',
    rectangular: 'rounded',
    circular: 'rounded-full'
  };

  const style: React.CSSProperties = {};
  if (width) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height) style.height = typeof height === 'number' ? `${height}px` : height;

  return (
    <div
      className={cn(baseClasses, variantClasses[variant], className)}
      style={style}
    />
  );
};

// Empty State Component
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  variant?: 'default' | 'search' | 'error';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className,
  variant = 'default'
}) => {
  const defaultIcons = {
    default: <FaceFrownIcon className="w-12 h-12 text-gray-500" />,
    search: <MagnifyingGlassIcon className="w-12 h-12 text-gray-500" />,
    error: <ExclamationCircleIcon className="w-12 h-12 text-danger-500" />
  };

  return (
    <div className={cn('text-center py-12', className)}>
      <div className="flex justify-center mb-4">
        {icon || defaultIcons[variant]}
      </div>
      
      <h3 className="text-lg font-medium text-gray-100 mb-2">
        {title}
      </h3>
      
      {description && (
        <p className="text-gray-400 mb-6 max-w-md mx-auto">
          {description}
        </p>
      )}
      
      {action && (
        <div>
          {action}
        </div>
      )}
    </div>
  );
};

// Confirmation Dialog Component
interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  loading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false
}) => {
  const variantButtonProps = {
    danger: { variant: 'danger' as const },
    warning: { variant: 'warning' as const },
    info: { variant: 'primary' as const }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" showCloseButton={false}>
      <div className="text-center">
        <div className="mb-4">
          {variant === 'danger' && (
            <div className="mx-auto w-12 h-12 bg-danger-500/10 rounded-full flex items-center justify-center">
              <ExclamationCircleIcon className="w-6 h-6 text-danger-500" />
            </div>
          )}
          {variant === 'warning' && (
            <div className="mx-auto w-12 h-12 bg-warning-500/10 rounded-full flex items-center justify-center">
              <ExclamationTriangleIcon className="w-6 h-6 text-warning-500" />
            </div>
          )}
          {variant === 'info' && (
            <div className="mx-auto w-12 h-12 bg-primary-500/10 rounded-full flex items-center justify-center">
              <InformationCircleIcon className="w-6 h-6 text-primary-500" />
            </div>
          )}
        </div>
        
        <h3 className="text-lg font-medium text-gray-100 mb-2">
          {title}
        </h3>
        
        <p className="text-gray-400 mb-6">
          {message}
        </p>
        
        <div className="flex space-x-3 justify-center">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            {cancelText}
          </Button>
          
          <Button
            {...variantButtonProps[variant]}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

// Progress Modal Component
interface ProgressModalProps {
  isOpen: boolean;
  title: string;
  progress: number;
  message?: string;
  onCancel?: () => void;
  cancelText?: string;
}

export const ProgressModal: React.FC<ProgressModalProps> = ({
  isOpen,
  title,
  progress,
  message,
  onCancel,
  cancelText = 'Cancel'
}) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={() => {}} 
      size="sm" 
      showCloseButton={false}
      closeOnOverlayClick={false}
      closeOnEscape={false}
    >
      <div className="text-center">
        <h3 className="text-lg font-medium text-gray-100 mb-6">
          {title}
        </h3>
        
        <div className="mb-4">
          <div className="w-full bg-dark-700 rounded-full h-2">
            <div 
              className="bg-primary-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          <p className="text-sm text-gray-400 mt-2">
            {Math.round(progress)}% complete
          </p>
        </div>
        
        {message && (
          <p className="text-gray-400 mb-6">
            {message}
          </p>
        )}
        
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            {cancelText}
          </Button>
        )}
      </div>
    </Modal>
  );
};