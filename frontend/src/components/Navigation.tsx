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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center space-x-3 text-xl font-bold text-primary-500 hover:text-primary-400 transition-colors"
          >
            <span className="text-2xl">🎯</span>
            <span className="hidden sm:block">Quiz Central</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navigationItems.map(({ path, label, icon }) => (
              <Link
                key={path}
                to={path}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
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
                <span>{label}</span>
              </Link>
            ))}
          </div>

          {/* Right section */}
          <div className="flex items-center space-x-4">
            {/* Role Badge & Switcher */}
            <div className="hidden sm:flex items-center space-x-3">
              <RoleBadge role={role} size="sm" />
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleRole}
                className="text-xs"
              >
                Switch to {role === 'recruiter' ? 'Student' : 'Recruiter'}
              </Button>
            </div>

            {/* Mobile menu button */}
            <IconButton
              icon={
                mobileMenuOpen ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )
              }
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            />
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-dark-700 py-4">
            <div className="flex flex-col space-y-2">
              {navigationItems.map(({ path, label, icon }) => (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200',
                    isActive(path) 
                      ? 'bg-primary-500 text-white shadow-lg'
                      : 'text-gray-300 hover:bg-dark-800 hover:text-primary-400'
                  )}
                >
                  <span className="text-lg">{icon}</span>
                  <span>{label}</span>
                </Link>
              ))}
              
              {/* Mobile role switcher */}
              <div className="pt-4 mt-4 border-t border-dark-700">
                <div className="flex items-center justify-between px-4 py-2">
                  <div className="flex items-center space-x-3">
                    <RoleBadge role={role} size="sm" />
                    <span className="text-sm text-gray-400">Current role</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleRole}
                    className="text-xs"
                  >
                    Switch Role
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
