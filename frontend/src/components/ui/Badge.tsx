import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../utils/cn';

const badgeVariants = cva(
  'inline-flex items-center font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'bg-slate-700 text-slate-300 border border-slate-600 hover:bg-slate-600',
        primary: 'bg-blue-500/20 text-blue-400 border border-blue-500/30 hover:bg-blue-500/30',
        secondary: 'bg-slate-500/20 text-slate-400 border border-slate-500/30 hover:bg-slate-500/30',
        success: 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30',
        warning: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/30',
        destructive: 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30',
        danger: 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30',
        info: 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/30',
        outline: 'border border-input hover:bg-accent hover:text-accent-foreground',
      },
      size: {
        xs: 'px-1.5 py-0.5 text-2xs h-4',
        sm: 'px-2 py-0.5 text-xs h-5',
        default: 'px-2.5 py-1 text-xs h-6',
        md: 'px-3 py-1.5 text-sm h-7',
        lg: 'px-3.5 py-2 text-sm h-8',
        xl: 'px-4 py-2 text-base h-9',
      },
      rounded: {
        default: 'rounded-md',
        full: 'rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      rounded: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    Omit<VariantProps<typeof badgeVariants>, 'rounded'> {
  rounded?: boolean | 'default' | 'full';
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant, size, rounded, ...props }, ref) => {
    const roundedVariant = typeof rounded === 'boolean' 
      ? (rounded ? 'full' : 'default')
      : rounded;
      
    return (
      <div
        ref={ref}
        className={cn(badgeVariants({ variant, size, rounded: roundedVariant }), className)}
        {...props}
      />
    );
  }
);
Badge.displayName = 'Badge';

// Status badge with dot indicator
const StatusBadge = React.forwardRef<HTMLDivElement, {
  status: 'active' | 'inactive' | 'pending' | 'complete' | 'error';
  size?: BadgeProps['size'];
  showDot?: boolean;
  className?: string;
}>(({ status, size = 'default', showDot = true, className, ...props }, ref) => {
  const statusConfig = {
    active: { variant: 'success' as const, label: 'Active' },
    inactive: { variant: 'default' as const, label: 'Inactive' },
    pending: { variant: 'warning' as const, label: 'Pending' },
    complete: { variant: 'success' as const, label: 'Complete' },
    error: { variant: 'destructive' as const, label: 'Error' }
  };

  const config = statusConfig[status];

  return (
    <Badge ref={ref} variant={config.variant} size={size} className={className} {...props}>
      {showDot && (
        <span className={cn(
          'w-2 h-2 rounded-full mr-1.5',
          config.variant === 'success' && 'bg-green-500',
          config.variant === 'warning' && 'bg-yellow-500',
          config.variant === 'destructive' && 'bg-red-500',
          config.variant === 'default' && 'bg-slate-500'
        )} />
      )}
      {config.label}
    </Badge>
  );
});
StatusBadge.displayName = 'StatusBadge';

// Difficulty badge
const DifficultyBadge = React.forwardRef<HTMLDivElement, {
  difficulty: 'easy' | 'medium' | 'hard';
  size?: 'xs' | 'sm' | 'default' | 'md' | 'lg' | 'xl';
  className?: string;
}>(({ difficulty, size = 'default', className, ...props }, ref) => {
  const difficultyConfig = {
    easy: { variant: 'success' as const, label: 'Easy' },
    medium: { variant: 'warning' as const, label: 'Medium' },
    hard: { variant: 'destructive' as const, label: 'Hard' }
  };

  const config = difficultyConfig[difficulty];

  return (
    <Badge ref={ref} variant={config.variant} size={size} className={className} {...props}>
      {config.label}
    </Badge>
  );
});
DifficultyBadge.displayName = 'DifficultyBadge';

// Role badge
const RoleBadge = React.forwardRef<HTMLDivElement, {
  role: 'recruiter' | 'student' | 'admin';
  size?: BadgeProps['size'];
  className?: string;
}>(({ role, size = 'default', className, ...props }, ref) => {
  const roleConfig = {
    recruiter: { variant: 'primary' as const, label: 'Recruiter', icon: '👔' },
    student: { variant: 'success' as const, label: 'Student', icon: '🎓' },
    admin: { variant: 'secondary' as const, label: 'Admin', icon: '⚙️' }
  };

  const config = roleConfig[role];

  return (
    <Badge ref={ref} variant={config.variant} size={size} rounded="full" className={className} {...props}>
      <span className="mr-1" role="img" aria-label={config.label}>
        {config.icon}
      </span>
      {config.label}
    </Badge>
  );
});
RoleBadge.displayName = 'RoleBadge';

// Achievement badge with gradient
const AchievementBadge = React.forwardRef<HTMLDivElement, {
  level: 'bronze' | 'silver' | 'gold' | 'platinum';
  icon?: React.ReactNode;
  label: string;
  size?: 'sm' | 'default' | 'lg' | 'xl';
  className?: string;
}>(({ level, icon, label, size = 'default', className, ...props }, ref) => {
  const levelClasses = {
    bronze: 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-lg shadow-orange-500/25',
    silver: 'bg-gradient-to-r from-slate-400 to-slate-300 text-slate-900 shadow-lg shadow-slate-400/25',
    gold: 'bg-gradient-to-r from-yellow-500 to-yellow-400 text-yellow-900 shadow-lg shadow-yellow-500/25',
    platinum: 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/25'
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    default: 'px-4 py-2 text-sm gap-2',
    lg: 'px-5 py-2.5 text-base gap-2.5',
    xl: 'px-6 py-3 text-lg gap-3'
  };

  return (
    <div
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center font-bold rounded-full transition-all duration-200',
        'hover:scale-105 hover:shadow-xl cursor-pointer',
        levelClasses[level],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {icon}
      {label}
    </div>
  );
});
AchievementBadge.displayName = 'AchievementBadge';

export {
  Badge,
  StatusBadge,
  DifficultyBadge,
  RoleBadge,
  AchievementBadge,
  badgeVariants,
};
