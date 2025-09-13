import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge Tailwind CSS classes with proper precedence
 * Uses clsx for conditional classes and tailwind-merge to handle conflicts
 * 
 * Example usage:
 * cn('px-2 py-1', 'px-4', condition && 'bg-blue-500')
 * // Result: 'py-1 px-4 bg-blue-500' (px-4 overwrites px-2)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Variant utility for creating consistent component variations
 * Helpful for building design system components
 */
export function createVariants<T extends Record<string, ClassValue>>(variants: T) {
  return (variant: keyof T, additionalClasses?: ClassValue) => {
    return cn(variants[variant], additionalClasses);
  };
}

/**
 * Responsive utility for applying classes at different breakpoints
 */
export function responsive(classes: {
  base?: ClassValue;
  sm?: ClassValue;
  md?: ClassValue;
  lg?: ClassValue;
  xl?: ClassValue;
  '2xl'?: ClassValue;
}) {
  return cn(
    classes.base,
    classes.sm && `sm:${classes.sm}`,
    classes.md && `md:${classes.md}`,
    classes.lg && `lg:${classes.lg}`,
    classes.xl && `xl:${classes.xl}`,
    classes['2xl'] && `2xl:${classes['2xl']}`
  );
}

/**
 * Focus ring utility for consistent focus states
 */
export function focusRing(color: 'primary' | 'success' | 'warning' | 'danger' = 'primary') {
  const colorMap = {
    primary: 'focus:ring-primary-500/50',
    success: 'focus:ring-success-500/50',
    warning: 'focus:ring-warning-500/50',
    danger: 'focus:ring-danger-500/50'
  };
  
  return cn(
    'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-950 transition-shadow',
    colorMap[color]
  );
}
