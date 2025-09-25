import React, { useState } from 'react';
import { cn } from '../../utils/cn';
import { 
  ChevronUpIcon, 
  ChevronDownIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationCircleIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ArrowTopRightOnSquareIcon
} from '@heroicons/react/24/outline';

// Table Component
export interface TableColumn<T> {
  key: keyof T | string;
  title: string;
  sortable?: boolean;
  render?: (value: any, row: T, index: number) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  loading?: boolean;
  sortable?: boolean;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  sortKey?: string;
  sortDirection?: 'asc' | 'desc';
  onRowClick?: (row: T, index: number) => void;
  selectedRows?: string[];
  rowKey?: keyof T;
  className?: string;
  emptyMessage?: string;
  size?: 'sm' | 'md' | 'lg';
  striped?: boolean;
  bordered?: boolean;
}

export function Table<T extends Record<string, any>>({
  columns,
  data,
  loading = false,
  sortable = true,
  onSort,
  sortKey,
  sortDirection,
  onRowClick,
  selectedRows = [],
  rowKey,
  className,
  emptyMessage = 'No data available',
  size = 'md',
  striped = true,
  bordered = true
}: TableProps<T>) {
  const [internalSort, setInternalSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  const currentSort = React.useMemo(() => {
    return sortKey && sortDirection 
      ? { key: sortKey, direction: sortDirection }
      : internalSort;
  }, [sortKey, sortDirection, internalSort]);

  const handleSort = (columnKey: string) => {
    if (!sortable) return;

    const newDirection = currentSort?.key === columnKey && currentSort.direction === 'asc' ? 'desc' : 'asc';
    
    if (onSort) {
      onSort(columnKey, newDirection);
    } else {
      setInternalSort({ key: columnKey, direction: newDirection });
    }
  };

  const sortedData = React.useMemo(() => {
    if (!currentSort || !sortable) return data;

    return [...data].sort((a, b) => {
      const aValue = a[currentSort.key];
      const bValue = b[currentSort.key];

      if (aValue < bValue) return currentSort.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return currentSort.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, currentSort, sortable]);

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-sm',
    lg: 'text-base'
  };

  const paddingClasses = {
    sm: 'px-3 py-2',
    md: 'px-4 py-3',
    lg: 'px-6 py-4'
  };

  const isRowSelected = (row: T) => {
    return rowKey && selectedRows.includes(String(row[rowKey]));
  };

  if (loading) {
    return (
      <div className={cn('animate-pulse', className)}>
        <div className="bg-dark-800 rounded-lg overflow-hidden">
          <div className="h-12 bg-dark-700" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-dark-800 border-t border-dark-700" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('overflow-hidden', bordered && 'rounded-lg border border-dark-700', className)}>
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-dark-800 border-b border-dark-700">
            <tr>
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  className={cn(
                    'font-medium text-gray-300 tracking-wider',
                    paddingClasses[size],
                    sizeClasses[size],
                    column.align === 'center' && 'text-center',
                    column.align === 'right' && 'text-right',
                    column.sortable !== false && sortable && 'cursor-pointer hover:bg-dark-700 select-none',
                    column.className
                  )}
                  style={{ width: column.width }}
                  onClick={() => column.sortable !== false && handleSort(String(column.key))}
                >
                  <div className="flex items-center space-x-2">
                    <span>{column.title}</span>
                    {column.sortable !== false && sortable && (
                      <div className="flex flex-col">
                        <ChevronUpIcon 
                          className={cn(
                            'w-3 h-3 -mb-1',
                            currentSort?.key === column.key && currentSort.direction === 'asc'
                              ? 'text-primary-400' 
                              : 'text-gray-600'
                          )}
                        />
                        <ChevronDownIcon 
                          className={cn(
                            'w-3 h-3',
                            currentSort?.key === column.key && currentSort.direction === 'desc'
                              ? 'text-primary-400'
                              : 'text-gray-600'
                          )}
                        />
                      </div>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-dark-900 divide-y divide-dark-700">
            {sortedData.length === 0 ? (
              <tr>
                <td 
                  colSpan={columns.length}
                  className={cn('text-center text-gray-500 py-12', sizeClasses[size])}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sortedData.map((row, index) => (
                <tr
                  key={rowKey ? String(row[rowKey]) : index}
                  className={cn(
                    'transition-colors',
                    onRowClick && 'cursor-pointer hover:bg-dark-800',
                    striped && index % 2 === 0 && 'bg-dark-850',
                    isRowSelected(row) && 'bg-primary-500/10 border-primary-500/30'
                  )}
                  onClick={() => onRowClick?.(row, index)}
                >
                  {columns.map((column) => (
                    <td
                      key={String(column.key)}
                      className={cn(
                        'text-gray-100',
                        paddingClasses[size],
                        sizeClasses[size],
                        column.align === 'center' && 'text-center',
                        column.align === 'right' && 'text-right',
                        column.className
                      )}
                    >
                      {column.render 
                        ? column.render(row[column.key as keyof T], row, index)
                        : String(row[column.key as keyof T] || '')
                      }
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// List Component
export interface ListItem {
  id: string;
  title: string;
  description?: string;
  subtitle?: string;
  avatar?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  metadata?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  href?: string;
}

interface ListProps {
  items: ListItem[];
  variant?: 'default' | 'card' | 'minimal';
  size?: 'sm' | 'md' | 'lg';
  divided?: boolean;
  className?: string;
  emptyMessage?: string;
}

export const List: React.FC<ListProps> = ({
  items,
  variant = 'default',
  size = 'md',
  divided = true,
  className,
  emptyMessage = 'No items'
}) => {
  const sizeClasses = {
    sm: 'px-4 py-3',
    md: 'px-6 py-4',
    lg: 'px-8 py-6'
  };

  const avatarSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };

  const containerClass = cn(
    variant === 'card' && 'bg-dark-800 rounded-lg border border-dark-700 overflow-hidden',
    variant === 'default' && 'space-y-0',
    variant === 'minimal' && 'space-y-2',
    className
  );

  const itemClass = (item: ListItem, index: number) => cn(
    'flex items-center space-x-4 transition-colors',
    sizeClasses[size],
    item.onClick && !item.disabled && 'cursor-pointer hover:bg-dark-700',
    item.disabled && 'opacity-50 cursor-not-allowed',
    variant === 'default' && divided && index < items.length - 1 && 'border-b border-dark-700',
    variant === 'card' && divided && index < items.length - 1 && 'border-b border-dark-700',
    variant === 'minimal' && 'bg-dark-800 rounded-lg border border-dark-700'
  );

  if (items.length === 0) {
    return (
      <div className={cn(containerClass, 'py-12 text-center text-gray-500')}>
        {emptyMessage}
      </div>
    );
  }

  const renderItem = (item: ListItem, index: number) => {
    const content = (
      <div className={itemClass(item, index)} onClick={item.disabled ? undefined : item.onClick}>
        {/* Avatar/Icon */}
        {(item.avatar || item.icon) && (
          <div className={cn('flex-shrink-0', avatarSizes[size])}>
            {item.avatar || item.icon}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <h4 className="text-gray-100 font-medium truncate">{item.title}</h4>
            {item.metadata}
          </div>
          
          {item.subtitle && (
            <p className="text-sm text-gray-400 truncate">{item.subtitle}</p>
          )}
          
          {item.description && (
            <p className="text-sm text-gray-500 mt-1">{item.description}</p>
          )}
        </div>

        {/* Actions */}
        {item.actions && (
          <div className="flex-shrink-0">
            {item.actions}
          </div>
        )}

        {/* Link indicator */}
        {item.href && (
          <ArrowTopRightOnSquareIcon className="w-4 h-4 text-gray-400" />
        )}
      </div>
    );

    if (item.href && !item.disabled) {
      return (
        <a key={item.id} href={item.href}>
          {content}
        </a>
      );
    }

    return <div key={item.id}>{content}</div>;
  };

  return (
    <div className={containerClass}>
      {items.map((item, index) => renderItem(item, index))}
    </div>
  );
};

// Timeline Component
export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  timestamp: string | Date;
  type?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  metadata?: React.ReactNode;
}

interface TimelineProps {
  items: TimelineItem[];
  className?: string;
  showConnectors?: boolean;
}

export const Timeline: React.FC<TimelineProps> = ({
  items,
  className,
  showConnectors = true
}) => {
  const getTypeClasses = (type: TimelineItem['type'] = 'default') => {
    switch (type) {
      case 'success':
        return 'bg-success-500 border-success-400';
      case 'warning':
        return 'bg-warning-500 border-warning-400';
      case 'danger':
        return 'bg-danger-500 border-danger-400';
      case 'info':
        return 'bg-primary-500 border-primary-400';
      default:
        return 'bg-dark-600 border-dark-500';
    }
  };

  const getDefaultIcon = (type: TimelineItem['type'] = 'default') => {
    switch (type) {
      case 'success':
        return <CheckCircleIcon className="w-4 h-4 text-white" />;
      case 'warning':
        return <ExclamationCircleIcon className="w-4 h-4 text-white" />;
      case 'danger':
        return <ExclamationCircleIcon className="w-4 h-4 text-white" />;
      default:
        return <ClockIcon className="w-4 h-4 text-white" />;
    }
  };

  const formatTimestamp = (timestamp: string | Date) => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={cn('space-y-8', className)}>
      {items.map((item, index) => (
        <div key={item.id} className="relative">
          {/* Connector line */}
          {showConnectors && index < items.length - 1 && (
            <div className="absolute left-4 top-8 w-px h-8 bg-dark-700" />
          )}

          <div className="flex space-x-4">
            {/* Icon */}
            <div className={cn(
              'flex items-center justify-center w-8 h-8 rounded-full border-2',
              getTypeClasses(item.type)
            )}>
              {item.icon || getDefaultIcon(item.type)}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-gray-100 font-medium">{item.title}</h4>
                <div className="flex items-center space-x-2">
                  {item.metadata}
                  <time className="text-sm text-gray-400">{formatTimestamp(item.timestamp)}</time>
                </div>
              </div>

              {item.description && (
                <p className="text-gray-400 mt-1">{item.description}</p>
              )}

              {item.actions && (
                <div className="mt-3">
                  {item.actions}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// Stats Cards Component
export interface StatCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease';
    label?: string;
  };
  icon?: React.ReactNode;
  description?: string;
  className?: string;
  onClick?: () => void;
  loading?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  icon,
  description,
  className,
  onClick,
  loading = false
}) => {
  if (loading) {
    return (
      <div className={cn('bg-dark-800 rounded-lg p-6 border border-dark-700 animate-pulse', className)}>
        <div className="h-4 bg-dark-700 rounded mb-4" />
        <div className="h-8 bg-dark-700 rounded mb-2" />
        <div className="h-3 bg-dark-700 rounded w-24" />
      </div>
    );
  }

  return (
    <div 
      className={cn(
        'bg-dark-800 rounded-lg p-6 border border-dark-700 transition-all duration-200',
        onClick && 'cursor-pointer hover:border-primary-500 hover:shadow-glow-lg',
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">{title}</p>
          <p className="text-3xl font-bold text-gray-100 mt-2">{value}</p>
          
          {change && (
            <div className="flex items-center mt-2 space-x-1">
              {change.type === 'increase' ? (
                <ArrowTrendingUpIcon className="w-4 h-4 text-success-500" />
              ) : (
                <ArrowTrendingDownIcon className="w-4 h-4 text-danger-500" />
              )}
              <span className={cn(
                'text-sm font-medium',
                change.type === 'increase' ? 'text-success-500' : 'text-danger-500'
              )}>
                {Math.abs(change.value)}%
              </span>
              {change.label && (
                <span className="text-gray-400 text-sm">{change.label}</span>
              )}
            </div>
          )}

          {description && (
            <p className="text-gray-500 text-sm mt-2">{description}</p>
          )}
        </div>

        {icon && (
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-primary-500/10 rounded-lg flex items-center justify-center">
              {icon}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Progress Indicator Components
interface ProgressBarProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'danger';
  showValue?: boolean;
  className?: string;
  label?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  size = 'md',
  variant = 'default',
  showValue = false,
  className,
  label
}) => {
  const percentage = Math.round(Math.min((value / max) * 100, 100));

  const sizeClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  };

  const variantClasses = {
    default: 'bg-primary-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    danger: 'bg-danger-500'
  };

  return (
    <div className={cn('w-full', className)}>
      {(label || showValue) && (
        <div className="flex justify-between items-center mb-2">
          {label && <span className="text-sm font-medium text-gray-300">{label}</span>}
          {showValue && (
            <span className="text-sm text-gray-400">
              {percentage}%
            </span>
          )}
        </div>
      )}
      
      <div className={cn('bg-dark-700 rounded-full overflow-hidden', sizeClasses[size])}>
        <div
          className={cn('h-full rounded-full transition-all duration-300', variantClasses[variant])}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

interface ProgressCircleProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  variant?: 'default' | 'success' | 'warning' | 'danger';
  showValue?: boolean;
  className?: string;
  label?: string;
}

export const ProgressCircle: React.FC<ProgressCircleProps> = ({
  value,
  max = 100,
  size = 120,
  strokeWidth = 8,
  variant = 'default',
  showValue = true,
  className,
  label
}) => {
  const percentage = Math.round(Math.min((value / max) * 100, 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const variantClasses = {
    default: 'stroke-primary-500',
    success: 'stroke-success-500',
    warning: 'stroke-warning-500',
    danger: 'stroke-danger-500'
  };

  return (
    <div className={cn('inline-flex flex-col items-center', className)}>
      <div className="relative">
        <svg
          className="transform -rotate-90"
          width={size}
          height={size}
        >
          {/* Background circle */}
          <circle
            className="stroke-dark-700"
            strokeWidth={strokeWidth}
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          {/* Progress circle */}
          <circle
            className={cn('transition-all duration-300', variantClasses[variant])}
            strokeWidth={strokeWidth}
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
        </svg>
        
        {showValue && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold text-gray-100">
              {percentage}%
            </span>
          </div>
        )}
      </div>
      
      {label && (
        <span className="mt-2 text-sm font-medium text-gray-300 text-center">{label}</span>
      )}
    </div>
  );
};