import React from 'react';
import { cn } from '../../../utils/cn';
import styles from './Card.module.css';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outlined' | 'ghost';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  hover?: boolean;
  interactive?: boolean;
  implementation?: 'css' | 'tailwind';
  children: React.ReactNode;
}

// CSS Module Implementation
export const CardCSS: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  hover = false,
  interactive = false,
  className,
  children,
  ...props
}) => {
  const cardClasses = cn(
    styles.card,
    styles[`card--${variant}`],
    styles[`card--padding-${padding}`],
    {
      [styles['card--hover']]: hover,
      [styles['card--interactive']]: interactive
    },
    className
  );

  return (
    <div className={cardClasses} {...props}>
      {children}
    </div>
  );
};

// Tailwind Implementation
export const CardTailwind: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  hover = false,
  interactive = false,
  className,
  children,
  ...props
}) => {
  const baseClasses = 'rounded-xl transition-all duration-300';

  const variantClasses = {
    default: 'bg-dark-800 border border-dark-700 shadow-card',
    elevated: 'bg-dark-800 border border-dark-700 shadow-card-hover',
    outlined: 'bg-transparent border-2 border-dark-600',
    ghost: 'bg-dark-850/50 backdrop-blur-sm'
  };

  const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10'
  };

  const cardClasses = cn(
    baseClasses,
    variantClasses[variant],
    paddingClasses[padding],
    {
      'hover:shadow-card-hover hover:-translate-y-1 hover:border-primary-500/30': hover,
      'cursor-pointer hover:bg-dark-750 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-dark-950': interactive
    },
    className
  );

  if (interactive) {
    return (
      <button className={cardClasses} {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
        {children}
      </button>
    );
  }

  return (
    <div className={cardClasses} {...props}>
      {children}
    </div>
  );
};

// Sub-components for better composition
export const CardHeader: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className,
  children
}) => (
  <div className={cn('flex flex-col space-y-1.5 pb-6', className)}>
    {children}
  </div>
);

export const CardTitle: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className,
  children
}) => (
  <h3 className={cn('text-lg font-semibold leading-none tracking-tight text-gray-100', className)}>
    {children}
  </h3>
);

export const CardDescription: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className,
  children
}) => (
  <p className={cn('text-sm text-gray-400 leading-relaxed', className)}>
    {children}
  </p>
);

export const CardContent: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className,
  children
}) => (
  <div className={cn('pt-0', className)}>
    {children}
  </div>
);

export const CardFooter: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className,
  children
}) => (
  <div className={cn('flex items-center pt-6', className)}>
    {children}
  </div>
);

// Default export (Tailwind implementation)
const Card: React.FC<CardProps> = (props) => {
  const { implementation = 'tailwind', ...restProps } = props;
  
  if (implementation === 'css') {
    return <CardCSS {...restProps} />;
  }
  
  return <CardTailwind {...restProps} />;
};

export default Card;
