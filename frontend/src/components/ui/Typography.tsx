import React from 'react';
import { cn } from '../../utils/cn';

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'body' | 'body-lg' | 'body-sm' | 'caption' | 'label';
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  color?: 'primary' | 'secondary' | 'muted' | 'success' | 'warning' | 'danger';
  align?: 'left' | 'center' | 'right';
  children: React.ReactNode;
  as?: React.ElementType;
}

export const Typography: React.FC<TypographyProps> = ({
  variant = 'body',
  weight = 'normal',
  color = 'primary',
  align = 'left',
  className,
  children,
  as: Component,
  ...props
}) => {
  const variantStyles = {
    h1: 'text-4xl md:text-5xl lg:text-6xl leading-tight tracking-tight',
    h2: 'text-3xl md:text-4xl lg:text-5xl leading-tight tracking-tight',
    h3: 'text-2xl md:text-3xl lg:text-4xl leading-snug',
    h4: 'text-xl md:text-2xl lg:text-3xl leading-snug',
    'body-lg': 'text-lg leading-relaxed',
    body: 'text-base leading-relaxed',
    'body-sm': 'text-sm leading-relaxed',
    caption: 'text-sm leading-normal',
    label: 'text-sm leading-none'
  };

  const weightClasses = {
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold'
  };

  const colorClasses = {
    primary: 'text-gray-100',
    secondary: 'text-gray-300',
    muted: 'text-gray-400',
    success: 'text-success-400',
    warning: 'text-warning-400',
    danger: 'text-danger-400'
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
  };

  // Default HTML element mapping
  const defaultElements = {
    h1: 'h1',
    h2: 'h2', 
    h3: 'h3',
    h4: 'h4',
    'body-lg': 'p',
    body: 'p',
    'body-sm': 'p',
    caption: 'span',
    label: 'label'
  } as const;

  const ElementToRender = Component || defaultElements[variant] || 'span';

  return (
    <ElementToRender
      className={cn(
        variantStyles[variant],
        weightClasses[weight],
        colorClasses[color],
        alignClasses[align],
        className
      )}
      {...props}
    >
      {children}
    </ElementToRender>
  );
};