import React, { useState, useRef, useEffect } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { CheckIcon } from '@heroicons/react/24/solid';
import { cn } from '../../utils/cn';

const selectTriggerVariants = cva(
  'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'border-slate-700 bg-slate-900 text-slate-100 focus:ring-slate-400',
        destructive: 'border-red-500 bg-slate-900 text-slate-100 focus:ring-red-400',
        success: 'border-green-500 bg-slate-900 text-slate-100 focus:ring-green-400',
        warning: 'border-yellow-500 bg-slate-900 text-slate-100 focus:ring-yellow-400',
      },
      size: {
        default: 'h-10 px-3 py-2',
        sm: 'h-9 px-3 text-sm',
        lg: 'h-11 px-4 py-2 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  description?: string;
}

export interface SelectProps extends VariantProps<typeof selectTriggerVariants> {
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

const Select = React.forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      options,
      value,
      onChange,
      placeholder = 'Select option...',
      label,
      error,
      helperText,
      fullWidth = false,
      searchable = false,
      clearable = false,
      disabled = false,
      required = false,
      variant,
      size,
      className,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const selectedOption = options.find(option => option.value === value);
    const selectVariant = error ? 'destructive' : variant;

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setIsOpen(false);
          setSearchTerm('');
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
      if (isOpen && searchable && searchInputRef.current) {
        searchInputRef.current.focus();
      }
    }, [isOpen, searchable]);

    const filteredOptions = searchable
      ? options.filter(option =>
          option.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : options;

    const handleSelect = (optionValue: string) => {
      onChange?.(optionValue);
      setIsOpen(false);
      setSearchTerm('');
    };

    const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation();
      onChange?.('');
      setIsOpen(false);
    };

    const handleToggle = () => {
      if (!disabled) {
        setIsOpen(!isOpen);
      }
    };

    return (
      <div className={cn('relative', fullWidth && 'w-full', className)} ref={containerRef}>
        {label && (
          <label className="block text-sm font-medium text-slate-200 mb-2">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}

        <div
          ref={ref}
          className={cn(
            selectTriggerVariants({ variant: selectVariant, size }),
            'cursor-pointer select-none',
            disabled && 'cursor-not-allowed',
            isOpen && 'ring-2 ring-ring ring-offset-2'
          )}
          onClick={handleToggle}
          {...props}
        >
          <span className={cn(
            'truncate',
            !selectedOption && 'text-slate-500'
          )}>
            {selectedOption?.label || placeholder}
          </span>

          <div className="flex items-center space-x-1">
            {clearable && selectedOption && !disabled && (
              <button
                onClick={handleClear}
                className="text-slate-400 hover:text-slate-200 transition-colors"
                type="button"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
            <ChevronDownIcon
              className={cn(
                'h-4 w-4 text-slate-400 transition-transform duration-200',
                isOpen && 'transform rotate-180'
              )}
            />
          </div>
        </div>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-slate-800 border border-slate-600 rounded-lg shadow-lg max-h-60 overflow-hidden">
            {searchable && (
              <div className="p-2 border-b border-slate-700">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search options..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-md text-slate-100 text-sm focus:outline-none focus:border-slate-400"
                />
              </div>
            )}

            <div className="max-h-48 overflow-y-auto">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-2 text-slate-500 text-sm">No options found</div>
              ) : (
                filteredOptions.map(option => (
                  <div
                    key={option.value}
                    className={cn(
                      'flex items-center justify-between px-3 py-2 cursor-pointer transition-colors text-sm',
                      'hover:bg-slate-700',
                      option.disabled && 'opacity-50 cursor-not-allowed',
                      option.value === value && 'bg-slate-700/50'
                    )}
                    onClick={() => !option.disabled && handleSelect(option.value)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-slate-100">{option.label}</div>
                      {option.description && (
                        <div className="text-slate-400 text-xs">{option.description}</div>
                      )}
                    </div>
                    {option.value === value && (
                      <CheckIcon className="h-4 w-4 text-blue-500 flex-shrink-0" />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {(error || helperText) && (
          <p className={cn(
            'mt-2 text-sm',
            error ? 'text-red-500' : 'text-slate-400'
          )}>
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);
Select.displayName = 'Select';

export { Select, selectTriggerVariants };