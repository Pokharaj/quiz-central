import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../utils/cn';
import { 
  ChevronLeftIcon, 
  ChevronRightIcon, 
  ChevronDownIcon,
  XMarkIcon,
  HomeIcon
} from '@heroicons/react/24/outline';

// Sidebar Component
export interface SidebarItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  children?: SidebarItem[];
  badge?: string | number;
}

interface SidebarProps {
  items: SidebarItem[];
  collapsed?: boolean;
  onCollapseChange?: (collapsed: boolean) => void;
  className?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

export const Sidebar: React.FC<SidebarProps> = ({
  items,
  collapsed = false,
  onCollapseChange,
  className,
  header,
  footer
}) => {
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const renderItem = (item: SidebarItem, level: number = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.id);

    return (
      <div key={item.id}>
        <div
          className={cn(
            'flex items-center w-full px-3 py-2.5 text-sm transition-all duration-200 rounded-lg group',
            'hover:bg-primary-500/10 hover:text-primary-300',
            item.active && 'bg-primary-500/20 text-primary-300 border-r-2 border-primary-500',
            item.disabled && 'opacity-50 cursor-not-allowed',
            collapsed && 'justify-center',
            level > 0 && 'ml-4'
          )}
          style={{ paddingLeft: collapsed ? undefined : `${12 + level * 16}px` }}
        >
          <button
            onClick={() => {
              if (item.disabled) return;
              if (hasChildren) {
                toggleExpanded(item.id);
              } else if (item.onClick) {
                item.onClick();
              }
            }}
            className={cn(
              'flex items-center w-full text-left',
              !collapsed && 'space-x-3'
            )}
            disabled={item.disabled}
          >
            {item.icon && (
              <div className="flex-shrink-0 w-5 h-5">
                {item.icon}
              </div>
            )}
            
            {!collapsed && (
              <>
                <span className="flex-1 truncate">{item.label}</span>
                
                {item.badge && (
                  <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-primary-500/20 text-primary-300 rounded-full">
                    {item.badge}
                  </span>
                )}
                
                {hasChildren && (
                  <ChevronDownIcon 
                    className={cn(
                      'w-4 h-4 text-gray-400 transition-transform duration-200',
                      isExpanded && 'transform rotate-180'
                    )}
                  />
                )}
              </>
            )}
          </button>
        </div>
        
        {!collapsed && hasChildren && isExpanded && (
          <div className="space-y-1">
            {item.children!.map(child => renderItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={cn(
      'flex flex-col h-full bg-dark-800 border-r border-dark-700 transition-all duration-300',
      collapsed ? 'w-16' : 'w-64',
      className
    )}>
      {/* Header */}
      {header && (
        <div className={cn(
          'p-4 border-b border-dark-700',
          collapsed && 'p-2'
        )}>
          {header}
        </div>
      )}
      
      {/* Collapse Toggle */}
      <div className="p-2 border-b border-dark-700">
        <button
          onClick={() => onCollapseChange?.(!collapsed)}
          className="w-full p-2 rounded-lg hover:bg-dark-700 transition-colors"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRightIcon className="w-4 h-4 mx-auto text-gray-400" />
          ) : (
            <ChevronLeftIcon className="w-4 h-4 mx-auto text-gray-400" />
          )}
        </button>
      </div>
      
      {/* Navigation Items */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {items.map(item => renderItem(item))}
      </nav>
      
      {/* Footer */}
      {footer && (
        <div className={cn(
          'p-4 border-t border-dark-700',
          collapsed && 'p-2'
        )}>
          {footer}
        </div>
      )}
    </div>
  );
};

// Breadcrumbs Component
export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  current?: boolean;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  showHome?: boolean;
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  separator = <ChevronRightIcon className="w-4 h-4 text-gray-500" />,
  showHome = true,
  className
}) => {
  const allItems: BreadcrumbItem[] = showHome 
    ? [{ label: 'Home', icon: <HomeIcon className="w-4 h-4" />, href: '/', current: false }, ...items]
    : items;

  return (
    <nav className={cn('flex items-center space-x-2 text-sm', className)} aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2">
        {allItems.map((item, index) => (
          <li key={index} className="flex items-center">
            {index > 0 && (
              <div className="mx-2">
                {separator}
              </div>
            )}
            
            <div className={cn(
              'flex items-center space-x-1 transition-colors',
              item.current 
                ? 'text-gray-100 font-medium' 
                : 'text-gray-400 hover:text-gray-200'
            )}>
              {item.icon}
              
              {item.href ? (
                <a 
                  href={item.href}
                  className={cn(
                    'hover:underline',
                    item.current && 'cursor-default hover:no-underline'
                  )}
                  aria-current={item.current ? 'page' : undefined}
                >
                  {item.label}
                </a>
              ) : (
                <button
                  onClick={item.onClick}
                  className={cn(
                    item.current ? 'cursor-default' : 'hover:underline'
                  )}
                  aria-current={item.current ? 'page' : undefined}
                >
                  {item.label}
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>
    </nav>
  );
};

// Tabs Component
export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  badge?: string | number;
  content?: React.ReactNode;
}

interface TabsProps {
  items: TabItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  contentClassName?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  activeTab,
  onTabChange,
  variant = 'default',
  size = 'md',
  className,
  contentClassName
}) => {
  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  const getTabClasses = (item: TabItem, isActive: boolean) => {
    const baseClasses = cn(
      'inline-flex items-center justify-center font-medium transition-all duration-200',
      'focus:outline-none focus:ring-2 focus:ring-primary-500/20',
      sizeClasses[size],
      item.disabled && 'opacity-50 cursor-not-allowed'
    );

    switch (variant) {
      case 'pills':
        return cn(
          baseClasses,
          'rounded-lg',
          isActive
            ? 'bg-primary-500 text-white shadow-lg'
            : 'text-gray-400 hover:text-gray-200 hover:bg-dark-700'
        );
      
      case 'underline':
        return cn(
          baseClasses,
          'border-b-2 -mb-px',
          isActive
            ? 'border-primary-500 text-primary-300'
            : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-600'
        );
      
      default:
        return cn(
          baseClasses,
          'border border-dark-600 -mb-px',
          isActive
            ? 'bg-dark-800 border-dark-600 border-b-dark-800 text-gray-100'
            : 'bg-dark-900 text-gray-400 hover:text-gray-200 hover:bg-dark-800'
        );
    }
  };

  const activeTabContent = items.find(item => item.id === activeTab)?.content;

  return (
    <div className={cn('w-full', className)}>
      {/* Tab Headers */}
      <div className={cn(
        'flex',
        variant === 'default' && 'border-b border-dark-700'
      )}>
        {items.map(item => (
          <button
            key={item.id}
            onClick={() => !item.disabled && onTabChange(item.id)}
            disabled={item.disabled}
            className={getTabClasses(item, item.id === activeTab)}
          >
            <div className="flex items-center space-x-2">
              {item.icon}
              <span>{item.label}</span>
              {item.badge && (
                <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-primary-500/20 text-primary-300 rounded-full">
                  {item.badge}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
      
      {/* Tab Content */}
      {activeTabContent && (
        <div className={cn('mt-6', contentClassName)}>
          {activeTabContent}
        </div>
      )}
    </div>
  );
};

// Pagination Component
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  showFirstLast?: boolean;
  showPrevNext?: boolean;
  siblingCount?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  showFirstLast = true,
  showPrevNext = true,
  siblingCount = 1,
  className,
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-3 py-2 text-sm',
    lg: 'px-4 py-2.5 text-base'
  };

  const generatePageNumbers = () => {
    const delta = siblingCount;
    const range = [];
    const rangeWithDots = [];

    for (
      let i = Math.max(2, currentPage - delta);
      i <= Math.min(totalPages - 1, currentPage + delta);
      i++
    ) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  const pages = totalPages <= 1 ? [1] : generatePageNumbers();

  const buttonClass = (isActive = false, isDisabled = false) => cn(
    'inline-flex items-center justify-center font-medium rounded-lg border transition-all duration-200',
    'focus:outline-none focus:ring-2 focus:ring-primary-500/20',
    sizeClasses[size],
    isActive
      ? 'bg-primary-500 border-primary-500 text-white shadow-lg'
      : 'bg-dark-800 border-dark-600 text-gray-300 hover:bg-dark-700 hover:border-dark-500',
    isDisabled && 'opacity-50 cursor-not-allowed hover:bg-dark-800 hover:border-dark-600'
  );

  return (
    <nav className={cn('flex items-center justify-center space-x-1', className)} aria-label="Pagination">
      {/* First Page */}
      {showFirstLast && (
        <button
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className={buttonClass(false, currentPage === 1)}
          aria-label="Go to first page"
        >
          <ChevronLeftIcon className="w-4 h-4" />
          <ChevronLeftIcon className="w-4 h-4 -ml-1" />
        </button>
      )}

      {/* Previous Page */}
      {showPrevNext && (
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={buttonClass(false, currentPage === 1)}
          aria-label="Go to previous page"
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </button>
      )}

      {/* Page Numbers */}
      {pages.map((page, index) => (
        <React.Fragment key={index}>
          {page === '...' ? (
            <span className="px-2 py-2 text-gray-500">...</span>
          ) : (
            <button
              onClick={() => onPageChange(page as number)}
              className={buttonClass(page === currentPage)}
              aria-label={`Go to page ${page}`}
              aria-current={page === currentPage ? 'page' : undefined}
            >
              {page}
            </button>
          )}
        </React.Fragment>
      ))}

      {/* Next Page */}
      {showPrevNext && (
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={buttonClass(false, currentPage === totalPages)}
          aria-label="Go to next page"
        >
          <ChevronRightIcon className="w-4 h-4" />
        </button>
      )}

      {/* Last Page */}
      {showFirstLast && (
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className={buttonClass(false, currentPage === totalPages)}
          aria-label="Go to last page"
        >
          <ChevronRightIcon className="w-4 h-4" />
          <ChevronRightIcon className="w-4 h-4 -ml-1" />
        </button>
      )}
    </nav>
  );
};

// Mobile Navigation Component
interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  items: SidebarItem[];
  header?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  isOpen,
  onClose,
  items,
  header,
  footer,
  className
}) => {
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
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
  }, [isOpen, onClose]);

  const renderItem = (item: SidebarItem) => (
    <button
      key={item.id}
      onClick={() => {
        if (!item.disabled) {
          item.onClick?.();
          onClose();
        }
      }}
      disabled={item.disabled}
      className={cn(
        'flex items-center w-full px-4 py-3 text-left transition-colors',
        'hover:bg-primary-500/10 hover:text-primary-300',
        item.active && 'bg-primary-500/20 text-primary-300',
        item.disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      {item.icon && (
        <div className="flex-shrink-0 w-5 h-5 mr-3">
          {item.icon}
        </div>
      )}
      
      <span className="flex-1">{item.label}</span>
      
      {item.badge && (
        <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-primary-500/20 text-primary-300 rounded-full">
          {item.badge}
        </span>
      )}
    </button>
  );

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Navigation */}
      <div
        ref={navRef}
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-dark-800 shadow-xl transform transition-transform',
          'flex flex-col',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          className
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-dark-700">
          {header || <div className="font-semibold text-gray-100">Menu</div>}
          
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-dark-700 transition-colors"
            aria-label="Close navigation"
          >
            <XMarkIcon className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto">
          <div className="py-4 space-y-1">
            {items.map(renderItem)}
          </div>
        </nav>
        
        {/* Footer */}
        {footer && (
          <div className="p-4 border-t border-dark-700">
            {footer}
          </div>
        )}
      </div>
    </>
  );
};

// Layout Container Component
interface LayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  sidebarWidth?: string;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  sidebar,
  header,
  footer,
  className,
  sidebarWidth = '16rem'
}) => {
  return (
    <div className={cn('min-h-screen bg-dark-950 text-gray-100', className)}>
      {header && (
        <header className="sticky top-0 z-30 bg-dark-800 border-b border-dark-700">
          {header}
        </header>
      )}
      
      <div className="flex">
        {sidebar && (
          <aside className="flex-shrink-0" style={{ width: sidebarWidth }}>
            {sidebar}
          </aside>
        )}
        
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>
      
      {footer && (
        <footer className="bg-dark-800 border-t border-dark-700">
          {footer}
        </footer>
      )}
    </div>
  );
};