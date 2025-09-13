import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm',
        primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm',
        destructive: 'bg-red-600 text-white hover:bg-red-700 shadow-sm',
        outline: 'border border-slate-600 bg-transparent hover:bg-slate-700 hover:text-slate-100 text-slate-300',
        secondary: 'bg-slate-700 text-slate-100 hover:bg-slate-600 shadow-sm',
        ghost: 'text-slate-300 hover:bg-slate-700 hover:text-slate-100',
        link: 'text-blue-500 underline-offset-4 hover:underline',
        success: 'bg-green-600 text-white hover:bg-green-700 shadow-sm',
        warning: 'bg-yellow-600 text-white hover:bg-yellow-700 shadow-sm',
        danger: 'bg-red-600 text-white hover:bg-red-700 shadow-sm',
      },
      size: {
        default: 'h-10 px-4 py-2',
        xs: 'h-7 rounded-md px-2 text-xs',
        sm: 'h-9 rounded-md px-3',
        md: 'h-10 px-4 py-2',
        lg: 'h-11 rounded-md px-8',
        xl: 'h-12 rounded-md px-10 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  as?: React.ElementType;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

type PolymorphicButtonProps = ButtonProps & Record<string, any>;

const Button = React.forwardRef<HTMLButtonElement, PolymorphicButtonProps>(
  ({
    className,
    variant,
    size,
    asChild = false,
    as,
    loading = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    disabled,
    children,
    ...props
  }, ref) => {
    const Comp = asChild ? Slot : (as || 'button');
    
    // Role-aware variant mapping
    const getRoleVariant = (variant?: ButtonProps['variant']): ButtonProps['variant'] => {
      // For now, return the variant as-is since we've updated the variants
      // to use modern design tokens
      return variant || 'default';
    };

    const LoadingSpinner = () => (
      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
    );

    return (
      <Comp
        className={cn(
          buttonVariants({ 
            variant: getRoleVariant(variant), 
            size,
            className: cn(
              fullWidth && 'w-full',
              loading && 'cursor-wait',
              className
            )
          })
        )}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        <div className="flex items-center justify-center gap-2">
          {loading ? <LoadingSpinner /> : leftIcon}
          <span className={cn(loading && leftIcon && 'ml-2')}>{children}</span>
          {!loading && rightIcon}
        </div>
      </Comp>
    );
  }
);
Button.displayName = 'Button';

// Icon button variant using Button component
interface IconButtonProps extends Omit<ButtonProps, 'children' | 'leftIcon' | 'rightIcon'> {
  icon: React.ReactNode;
  'aria-label': string;
}

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon, size = 'icon', variant = 'ghost', ...props }, ref) => {
    return (
      <Button
        ref={ref}
        variant={variant}
        size={size}
        {...props}
      >
        {icon}
      </Button>
    );
  }
);
IconButton.displayName = 'IconButton';

export { Button, IconButton, buttonVariants };
