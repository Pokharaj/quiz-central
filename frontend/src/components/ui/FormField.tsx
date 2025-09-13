import React from 'react';
import { cn } from '../../utils/cn';
import { Typography } from './Typography';

interface FormFieldProps {
  label?: string;
  error?: string;
  success?: string;
  required?: boolean;
  helpText?: string;
  className?: string;
  children: React.ReactNode;
  id?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  success,
  required = false,
  helpText,
  className,
  children,
  id
}) => {
  const fieldId = id || `field-${Math.random().toString(36).substr(2, 9)}`;
  const helpId = `${fieldId}-help`;
  const errorId = `${fieldId}-error`;

  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <label htmlFor={fieldId} className="block">
          <Typography variant="label" weight="medium" color="primary">
            {label}
            {required && (
              <span className="text-danger-400 ml-1" aria-label="required">
                *
              </span>
            )}
          </Typography>
        </label>
      )}

      <div className="relative">
        {React.Children.map(children, (child) =>
          React.isValidElement(child)
            ? React.cloneElement(child as React.ReactElement<any>, {
                id: fieldId,
                'aria-describedby': cn(
                  helpText && helpId,
                  error && errorId
                ),
                'aria-invalid': error ? 'true' : 'false',
                className: cn(
                  'w-full px-4 py-3 rounded-lg border transition-all duration-200',
                  'bg-dark-900 text-gray-100 placeholder-gray-500',
                  'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-950',
                  'disabled:opacity-50 disabled:cursor-not-allowed',
                  error
                    ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500'
                    : success
                    ? 'border-success-500 focus:border-success-500 focus:ring-success-500'
                    : 'border-dark-600 focus:border-primary-500 focus:ring-primary-500',
                  (child.props as any).className
                )
              })
            : child
        )}

        {/* Success icon */}
        {success && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-success-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}

        {/* Error icon */}
        {error && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-danger-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        )}
      </div>

      {helpText && (
        <Typography
          variant="caption"
          color="muted"
          id={helpId}
          className="block"
        >
          {helpText}
        </Typography>
      )}

      {success && (
        <Typography
          variant="caption"
          color="success"
          className="flex items-center gap-2"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          {success}
        </Typography>
      )}

      {error && (
        <Typography
          variant="caption"
          color="danger"
          id={errorId}
          className="flex items-center gap-2"
          role="alert"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </Typography>
      )}
    </div>
  );
};

// Input component variations
export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input {...props} />
);

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  rows?: number;
}> = ({ rows = 3, ...props }) => (
  <textarea rows={rows} {...props} />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
  <select {...props} />
);

// Checkbox component
export const Checkbox: React.FC<{
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}> = ({ 
  checked = false, 
  onChange, 
  label, 
  description, 
  disabled = false,
  className 
}) => {
  const id = `checkbox-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className={cn('flex items-start gap-3', className)}>
      <div className="flex items-center h-5">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange?.(e.target.checked)}
          disabled={disabled}
          className={cn(
            'w-4 h-4 rounded border border-dark-600 bg-dark-900',
            'text-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-dark-950',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'transition-colors duration-200'
          )}
        />
      </div>
      
      {(label || description) && (
        <div className="flex-1">
          {label && (
            <label htmlFor={id} className="block cursor-pointer">
              <Typography variant="body-sm" weight="medium" color="primary">
                {label}
              </Typography>
            </label>
          )}
          {description && (
            <Typography variant="caption" color="muted" className="mt-1">
              {description}
            </Typography>
          )}
        </div>
      )}
    </div>
  );
};

// Radio group component
export const RadioGroup: React.FC<{
  options: Array<{ value: string; label: string; description?: string }>;
  value?: string;
  onChange?: (value: string) => void;
  name: string;
  disabled?: boolean;
  className?: string;
}> = ({ options, value, onChange, name, disabled = false, className }) => {
  return (
    <div className={cn('space-y-3', className)}>
      {options.map((option) => {
        const id = `${name}-${option.value}`;
        
        return (
          <div key={option.value} className="flex items-start gap-3">
            <div className="flex items-center h-5">
              <input
                id={id}
                type="radio"
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={(e) => onChange?.(e.target.value)}
                disabled={disabled}
                className={cn(
                  'w-4 h-4 border border-dark-600 bg-dark-900',
                  'text-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-dark-950',
                  'disabled:opacity-50 disabled:cursor-not-allowed',
                  'transition-colors duration-200'
                )}
              />
            </div>
            
            <div className="flex-1">
              <label htmlFor={id} className="block cursor-pointer">
                <Typography variant="body-sm" weight="medium" color="primary">
                  {option.label}
                </Typography>
              </label>
              {option.description && (
                <Typography variant="caption" color="muted" className="mt-1">
                  {option.description}
                </Typography>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};