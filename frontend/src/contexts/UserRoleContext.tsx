import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserRole, getThemeForRole } from '../theme/roleTokens';

interface UserRoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  theme: ReturnType<typeof getThemeForRole>;
  isRecruiter: boolean;
  isStudent: boolean;
}

const UserRoleContext = createContext<UserRoleContextType | undefined>(undefined);

interface UserRoleProviderProps {
  children: ReactNode;
  defaultRole?: UserRole;
}

export const UserRoleProvider: React.FC<UserRoleProviderProps> = ({ 
  children, 
  defaultRole = 'student' 
}) => {
  const [role, setRole] = useState<UserRole>(() => {
    // Try to get role from localStorage first
    const savedRole = localStorage.getItem('userRole') as UserRole;
    return savedRole || defaultRole;
  });

  const theme = getThemeForRole(role);
  const isRecruiter = role === 'recruiter';
  const isStudent = role === 'student';

  // Save role to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('userRole', role);
  }, [role]);

  // Update CSS custom properties for dynamic theming
  useEffect(() => {
    const root = document.documentElement;
    
    // Set primary colors
    root.style.setProperty('--color-primary-50', theme.primary[50]);
    root.style.setProperty('--color-primary-100', theme.primary[100]);
    root.style.setProperty('--color-primary-200', theme.primary[200]);
    root.style.setProperty('--color-primary-300', theme.primary[300]);
    root.style.setProperty('--color-primary-400', theme.primary[400]);
    root.style.setProperty('--color-primary-500', theme.primary[500]);
    root.style.setProperty('--color-primary-600', theme.primary[600]);
    root.style.setProperty('--color-primary-700', theme.primary[700]);
    root.style.setProperty('--color-primary-800', theme.primary[800]);
    root.style.setProperty('--color-primary-900', theme.primary[900]);
    root.style.setProperty('--color-primary-950', theme.primary[950]);
    
    // Set accent colors
    root.style.setProperty('--color-accent-50', theme.accent[50]);
    root.style.setProperty('--color-accent-100', theme.accent[100]);
    root.style.setProperty('--color-accent-500', theme.accent[500]);
    root.style.setProperty('--color-accent-600', theme.accent[600]);
    root.style.setProperty('--color-accent-700', theme.accent[700]);
    
    // Set semantic colors
    root.style.setProperty('--color-success', theme.semantic.success);
    root.style.setProperty('--color-warning', theme.semantic.warning);
    root.style.setProperty('--color-danger', theme.semantic.danger);
    
    // Add role-specific class to document
    document.documentElement.classList.remove('role-recruiter', 'role-student');
    document.documentElement.classList.add(`role-${role}`);
    
  }, [role, theme]);

  const value = {
    role,
    setRole,
    theme,
    isRecruiter,
    isStudent
  };

  return (
    <UserRoleContext.Provider value={value}>
      {children}
    </UserRoleContext.Provider>
  );
};

export const useUserRole = () => {
  const context = useContext(UserRoleContext);
  if (context === undefined) {
    throw new Error('useUserRole must be used within a UserRoleProvider');
  }
  return context;
};

// Hook for getting role-specific styles
export const useRoleStyles = () => {
  const { role, theme } = useUserRole();
  
  return {
    primaryColor: theme.primary[500],
    accentColor: theme.accent[500],
    primaryBg: `bg-[${theme.primary[500]}]`,
    primaryHover: `hover:bg-[${theme.primary[600]}]`,
    primaryText: `text-[${theme.primary[500]}]`,
    accentBg: `bg-[${theme.accent[500]}]`,
    accentText: `text-[${theme.accent[500]}]`,
    glowClass: role === 'recruiter' ? 'shadow-glow-recruiter' : 'shadow-glow-student',
    glowHoverClass: role === 'recruiter' ? 'hover:shadow-glow-recruiter-lg' : 'hover:shadow-glow-student-lg'
  };
};

// Utility function to get role-based class names
export const getRoleClasses = (role: UserRole, baseClasses: string = '') => {
  const roleClasses = {
    recruiter: 'text-blue-500 border-blue-500 bg-blue-500',
    student: 'text-purple-500 border-purple-500 bg-purple-500'
  };
  
  return `${baseClasses} ${roleClasses[role]}`.trim();
};