import React from 'react';
import { cn } from '../../../utils/cn';
import styles from './Button.module.css';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  implementation?: 'css' | 'tailwind';
  children: React.ReactNode;
}

// CSS Module Implementation
export const ButtonCSS: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  disabled,
  className,
  children,
  ...props
}) => {
  const buttonClasses = cn(
    styles.btn,
    styles[`btn--${variant}`],
    styles[`btn--${size}`],
    {
      [styles['btn--loading']]: loading,
      [styles['btn--full-width']]: fullWidth,
      [styles['btn--disabled']]: disabled || loading,
      [styles['btn--with-icon']]: !!icon
    },
    className
  );

  return (
    <button
      className={buttonClasses}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <span className={styles.spinner} />
          <span>Loading...</span>
        </>
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <span className={styles['btn__icon--left']}>{icon}</span>
          )}
          <span className={styles.btn__text}>{children}</span>
          {icon && iconPosition === 'right' && (
            <span className={styles['btn__icon--right']}>{icon}</span>
          )}
        </>
      )}
    </button>
  );
};

// Tailwind Implementation
export const ButtonTailwind: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  disabled,
  className,
  children,
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-950 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95';

  const variantClasses = {
    primary: 'bg-primary-500 text-white border border-transparent hover:bg-primary-600 focus:ring-primary-500 shadow-sm hover:shadow-glow',
    secondary: 'bg-dark-700 text-gray-200 border border-dark-600 hover:bg-dark-600 focus:ring-dark-500',
    success: 'bg-success-500 text-white border border-transparent hover:bg-success-600 focus:ring-success-500',
    warning: 'bg-warning-500 text-white border border-transparent hover:bg-warning-600 focus:ring-warning-500',
    danger: 'bg-danger-500 text-white border border-transparent hover:bg-danger-600 focus:ring-danger-500',
    outline: 'bg-transparent text-gray-300 border border-gray-600 hover:bg-dark-800 hover:border-gray-500 focus:ring-gray-500',
    ghost: 'bg-transparent text-gray-300 border border-transparent hover:bg-dark-800 focus:ring-gray-500'
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2',
    xl: 'px-8 py-4 text-lg gap-3'
  };

  const buttonClasses = cn(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    {
      'w-full': fullWidth,
      'cursor-not-allowed': disabled || loading
    },
    className
  );

  return (
    <button
      className={buttonClasses}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <svg 
            className="animate-spin h-4 w-4" 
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
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Loading...</span>
        </>
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <span className="flex-shrink-0">{icon}</span>
          )}
          <span>{children}</span>
          {icon && iconPosition === 'right' && (
            <span className="flex-shrink-0">{icon}</span>
          )}
        </>
      )}
    </button>
  );
};

// Default export (Tailwind implementation)
const Button: React.FC<ButtonProps> = (props) => {
  const { implementation = 'tailwind', ...restProps } = props;
  
  if (implementation === 'css') {
    return <ButtonCSS {...restProps} />;
  }
  
  return <ButtonTailwind {...restProps} />;
};

export default Button;
