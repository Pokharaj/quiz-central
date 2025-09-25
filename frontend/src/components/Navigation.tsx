import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useUserRole } from '../contexts/UserRoleContext';
import { RoleBadge, Button, IconButton } from './ui';
import { cn } from '../utils/cn';
import './Navigation.css';

const Navigation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, setRole, isRecruiter } = useUserRole();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const toggleRole = () => {
    setRole(role === 'recruiter' ? 'student' : 'recruiter');
    // Navigate to home page after switching roles
    navigate('/');
    // Close mobile menu if it's open
    setMobileMenuOpen(false);
  };

  // Role-specific navigation items
  const getNavigationItems = () => {
    const commonItems = [
      { path: '/', label: 'Home', icon: '🏠' }
    ];

    if (isRecruiter) {
      return [
        ...commonItems,
        { path: '/dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/quiz/create', label: 'Create Quiz', icon: '➕' },
        { path: '/quizzes', label: 'Manage Quizzes', icon: '📋' },
        { path: '/candidates', label: 'Candidates', icon: '👥' }
      ];
    } else {
      return [
        ...commonItems,
        { path: '/student-dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/quizzes', label: 'Browse Quizzes', icon: '🔍' },
        { path: '/my-attempts', label: 'My Attempts', icon: '📝' },
        { path: '/leaderboard', label: 'Leaderboard', icon: '🏆' }
      ];
    }
  };

  const navigationItems = getNavigationItems();

  return (
    <nav className="bg-dark-900/95 border-b border-dark-700 sticky top-0 z-50 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center space-x-2 sm:space-x-3 text-lg sm:text-xl font-bold text-primary-500 hover:text-primary-400 transition-colors min-w-0"
          >
            <span className="text-xl sm:text-2xl">🎯</span>
            <span className="hidden xs:block sm:block text-sm sm:text-xl truncate">Quiz Central</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            {navigationItems.map(({ path, label, icon }) => (
              <Link
                key={path}
                to={path}
                className={cn(
                  'flex items-center gap-2 px-3 xl:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  'hover:bg-dark-800 hover:text-primary-400',
                  isActive(path) 
                    ? cn(
                        'bg-primary-500 text-white shadow-lg',
                        isRecruiter ? 'shadow-glow-recruiter' : 'shadow-glow-student'
                      )
                    : 'text-gray-300'
                )}
              >
                <span className="text-base">{icon}</span>
                <span className="hidden xl:block">{label}</span>
              </Link>
            ))}
          </div>
          
          {/* Tablet Navigation - Icon Only */}
          <div className="hidden md:flex lg:hidden items-center space-x-1">
            {navigationItems.slice(0, 4).map(({ path, label, icon }) => (
              <Link
                key={path}
                to={path}
                className={cn(
                  'flex items-center justify-center w-10 h-10 rounded-lg text-sm font-medium transition-all duration-200',
                  'hover:bg-dark-800 hover:text-primary-400',
                  isActive(path) 
                    ? cn(
                        'bg-primary-500 text-white shadow-lg',
                        isRecruiter ? 'shadow-glow-recruiter' : 'shadow-glow-student'
                      )
                    : 'text-gray-300'
                )}
                title={label}
              >
                <span className="text-base">{icon}</span>
              </Link>
            ))}
          </div>

          {/* Right section */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Role Badge & Switcher */}
            <div className="hidden md:flex items-center space-x-3">
              <RoleBadge role={role} size="sm" />
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleRole}
                className="text-xs hidden lg:inline-flex"
              >
                Switch to {role === 'recruiter' ? 'Student' : 'Recruiter'}
              </Button>
            </div>

            {/* Role badge for small screens */}
            <div className="md:hidden">
              <RoleBadge role={role} size="sm" />
            </div>

            {/* Mobile menu button */}
            <IconButton
              icon={
                mobileMenuOpen ? (
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )
              }
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 -mr-2"
              size="sm"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            />
          </div>
        </div>

        {/* Mobile/Tablet Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-dark-700 bg-dark-900/98 backdrop-blur-xl">
            {/* Mobile Navigation Links */}
            <div className="px-3 py-4 space-y-1">
              {navigationItems.map(({ path, label, icon }) => (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-all duration-200',
                    'min-h-[44px]', // Touch-friendly minimum height
                    isActive(path) 
                      ? cn(
                          'bg-primary-500 text-white shadow-lg',
                          isRecruiter ? 'shadow-glow-recruiter' : 'shadow-glow-student'
                        )
                      : 'text-gray-300 hover:bg-dark-800 hover:text-primary-400 active:bg-dark-700'
                  )}
                >
                  <span className="text-lg flex-shrink-0">{icon}</span>
                  <span className="flex-1">{label}</span>
                </Link>
              ))}
            </div>
              
            {/* Mobile role switcher */}
            <div className="px-3 pb-4 pt-2 border-t border-dark-700">
              <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-dark-800">
                <div className="flex items-center space-x-3">
                  <RoleBadge role={role} size="sm" />
                  <span className="text-sm text-gray-400">Current role</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleRole}
                  className="text-xs min-h-[36px] px-3"
                >
                  Switch to {role === 'recruiter' ? 'Student' : 'Recruiter'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
