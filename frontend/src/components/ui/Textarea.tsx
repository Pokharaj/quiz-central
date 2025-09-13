import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../utils/cn';

const textareaVariants = cva(
  'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none',
  {
    variants: {
      variant: {
        default: 'border-slate-700 bg-slate-900 text-slate-100 focus-visible:ring-slate-400',
        destructive: 'border-red-500 bg-slate-900 text-slate-100 focus-visible:ring-red-400',
        success: 'border-green-500 bg-slate-900 text-slate-100 focus-visible:ring-green-400',
        warning: 'border-yellow-500 bg-slate-900 text-slate-100 focus-visible:ring-yellow-400',
      },
      size: {
        default: 'min-h-[80px]',
        sm: 'min-h-[60px] text-sm',
        lg: 'min-h-[120px] text-base',
      },
      resize: {
        none: 'resize-none',
        vertical: 'resize-y',
        horizontal: 'resize-x',
        both: 'resize',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      resize: 'vertical',
    },
  }
);

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    VariantProps<typeof textareaVariants> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  maxLength?: number;
  showCharCount?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      variant,
      size,
      resize,
      label,
      error,
      helperText,
      fullWidth = false,
      maxLength,
      showCharCount = false,
      required,
      value,
      ...props
    },
    ref
  ) => {
    const textareaVariant = error ? 'destructive' : variant;
    const charCount = typeof value === 'string' ? value.length : 0;

    return (
      <div className={cn('space-y-2', fullWidth && 'w-full')}>
        {label && (
          <div className="flex justify-between items-center">
            <label className="block text-sm font-medium text-slate-200">
              {label}
              {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {showCharCount && maxLength && (
              <span className={cn(
                'text-xs',
                charCount > maxLength ? 'text-red-500' : 'text-slate-400'
              )}>
                {charCount}/{maxLength}
              </span>
            )}
          </div>
        )}
        
        <textarea
          className={cn(
            textareaVariants({ variant: textareaVariant, size, resize, className })
          )}
          ref={ref}
          required={required}
          maxLength={maxLength}
          value={value}
          {...props}
        />
        
        {(error || helperText) && (
          <p className={cn(
            'text-sm',
            error ? 'text-red-500' : 'text-slate-400'
          )}>
            {error || helperText}
          </p>
        )}
        
        {!showCharCount && maxLength && (
          <p className="text-xs text-slate-400">
            {charCount}/{maxLength} characters
          </p>
        )}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

export { Textarea, textareaVariants };