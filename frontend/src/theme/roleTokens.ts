export const roleThemes = {
  recruiter: {
    primary: {
      50: '#eff6ff',
      100: '#dbeafe', 
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6', // Main blue
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a',
      950: '#172554'
    },
    accent: {
      50: '#ecfdf5',
      100: '#d1fae5',
      500: '#10b981', // Success green
      600: '#059669',
      700: '#047857'
    },
    semantic: {
      success: '#059669',
      warning: '#d97706', 
      danger: '#dc2626',
      info: '#0ea5e9'
    }
  },
  student: {
    primary: {
      50: '#faf5ff',
      100: '#f3e8ff',
      200: '#e9d5ff', 
      300: '#d8b4fe',
      400: '#c084fc',
      500: '#a855f7', // Main purple
      600: '#9333ea',
      700: '#7c3aed',
      800: '#6b21a8',
      900: '#581c87',
      950: '#3b0764'
    },
    accent: {
      50: '#fdf2f8',
      100: '#fce7f3',
      500: '#ec4899', // Pink accent
      600: '#db2777',
      700: '#be185d'
    },
    semantic: {
      success: '#10b981',
      warning: '#f59e0b',
      danger: '#ef4444',
      info: '#06b6d4'
    }
  }
} as const;

export type UserRole = 'recruiter' | 'student';

export const getThemeForRole = (role: UserRole) => roleThemes[role];

// Enhanced typography scale
export const typography = {
  fontFamily: {
    sans: [
      'Inter',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif'
    ],
    mono: [
      'JetBrains Mono',
      'SF Mono', 
      'Monaco',
      'Inconsolata',
      'Roboto Mono',
      'monospace'
    ]
  },
  fontSize: {
    '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
    'xs': ['0.75rem', { lineHeight: '1rem' }],
    'sm': ['0.875rem', { lineHeight: '1.25rem' }],
    'base': ['1rem', { lineHeight: '1.5rem' }],
    'lg': ['1.125rem', { lineHeight: '1.75rem' }],
    'xl': ['1.25rem', { lineHeight: '1.75rem' }],
    '2xl': ['1.5rem', { lineHeight: '2rem' }],
    '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
    '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
    '5xl': ['3rem', { lineHeight: '3.5rem' }],
    '6xl': ['3.75rem', { lineHeight: '1' }],
    '7xl': ['4.5rem', { lineHeight: '1' }],
    '8xl': ['6rem', { lineHeight: '1' }],
    '9xl': ['8rem', { lineHeight: '1' }]
  }
};

// Enhanced spacing system
export const spacing = {
  '0.5': '0.125rem',
  '1.5': '0.375rem',
  '2.5': '0.625rem', 
  '3.5': '0.875rem',
  '4.5': '1.125rem',
  '5.5': '1.375rem',
  '6.5': '1.625rem',
  '7.5': '1.875rem',
  '8.5': '2.125rem',
  '9.5': '2.375rem',
  '18': '4.5rem',
  '88': '22rem',
  '128': '32rem'
};

// Enhanced shadows with role-specific glows
export const shadows = {
  'xs': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  'sm': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  'md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  'xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  'inner': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
  
  // Custom shadows
  'card': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  'card-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  
  // Role-specific glows
  'glow-recruiter': '0 0 20px rgba(59, 130, 246, 0.3)',
  'glow-recruiter-lg': '0 0 30px rgba(59, 130, 246, 0.4)',
  'glow-student': '0 0 20px rgba(168, 85, 247, 0.3)', 
  'glow-student-lg': '0 0 30px rgba(168, 85, 247, 0.4)',
  
  // Dark mode shadows
  'dark-sm': '0 1px 3px 0 rgba(0, 0, 0, 0.3), 0 1px 2px 0 rgba(0, 0, 0, 0.2)',
  'dark-md': '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
  'dark-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)',
  'dark-xl': '0 20px 25px -5px rgba(0, 0, 0, 0.4), 0 10px 10px -5px rgba(0, 0, 0, 0.2)'
};

// Enhanced animations
export const animations = {
  'fade-in': 'fadeIn 0.5s ease-in-out',
  'fade-out': 'fadeOut 0.5s ease-in-out',
  'slide-in': 'slideIn 0.3s ease-out',
  'slide-out': 'slideOut 0.3s ease-in',
  'slide-up': 'slideUp 0.3s ease-out',
  'slide-down': 'slideDown 0.3s ease-out',
  'scale-in': 'scaleIn 0.2s ease-out',
  'scale-out': 'scaleOut 0.2s ease-in',
  'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
  'bounce-soft': 'bounceSoft 1s ease-in-out',
  'wiggle': 'wiggle 1s ease-in-out infinite',
  'spin-slow': 'spin 3s linear infinite',
  'ping-slow': 'ping 3s cubic-bezier(0, 0, 0.2, 1) infinite'
};

export const keyframes = {
  fadeIn: {
    '0%': { opacity: '0' },
    '100%': { opacity: '1' }
  },
  fadeOut: {
    '0%': { opacity: '1' },
    '100%': { opacity: '0' }
  },
  slideIn: {
    '0%': { transform: 'translateX(-100%)', opacity: '0' },
    '100%': { transform: 'translateX(0)', opacity: '1' }
  },
  slideOut: {
    '0%': { transform: 'translateX(0)', opacity: '1' },
    '100%': { transform: 'translateX(100%)', opacity: '0' }
  },
  slideUp: {
    '0%': { transform: 'translateY(10px)', opacity: '0' },
    '100%': { transform: 'translateY(0)', opacity: '1' }
  },
  slideDown: {
    '0%': { transform: 'translateY(-10px)', opacity: '0' },
    '100%': { transform: 'translateY(0)', opacity: '1' }
  },
  scaleIn: {
    '0%': { transform: 'scale(0.95)', opacity: '0' },
    '100%': { transform: 'scale(1)', opacity: '1' }
  },
  scaleOut: {
    '0%': { transform: 'scale(1)', opacity: '1' },
    '100%': { transform: 'scale(0.95)', opacity: '0' }
  },
  pulseSoft: {
    '0%, 100%': { opacity: '1' },
    '50%': { opacity: '0.8' }
  },
  bounceSoft: {
    '0%, 20%, 50%, 80%, 100%': { transform: 'translateY(0)' },
    '40%': { transform: 'translateY(-10px)' },
    '60%': { transform: 'translateY(-5px)' }
  },
  wiggle: {
    '0%, 100%': { transform: 'rotate(-3deg)' },
    '50%': { transform: 'rotate(3deg)' }
  }
};