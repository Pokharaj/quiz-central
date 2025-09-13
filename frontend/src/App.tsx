import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserRoleProvider } from './contexts/UserRoleContext';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import QuizList from './pages/QuizList';
import EnhancedQuizTaker from './pages/EnhancedQuizTaker';
import EnhancedResults from './pages/EnhancedResults';
import QuizCreator from './pages/QuizCreator';
import Dashboard from './pages/Dashboard';
import Candidates from './pages/Candidates';
import QuizWizard from './pages/QuizWizard';
import StudentDashboard from './pages/StudentDashboard';
import { cn } from './utils/cn';
import { accessibilityService } from './services/accessibilityService';
import './App.css';
import './styles/accessibility.css';

function App() {
  // Enable dark mode and initialize accessibility features
  useEffect(() => {
    // Add 'dark' class to html element for Tailwind dark mode
    document.documentElement.classList.add('dark');
    
    // Set CSS custom properties for consistent theming
    document.documentElement.style.setProperty('--background-color', '#0f1419');
    document.documentElement.style.setProperty('--text-color', '#f0f0f0');
    
    // Initialize accessibility service
    accessibilityService.initialize();
  }, []);

  return (
    <Router>
      <UserRoleProvider defaultRole="student">
        <div className={cn(
          'min-h-screen bg-dark-950 text-gray-100 font-sans',
          'flex flex-col antialiased'
        )}>
          <Navigation />
          <main id="main-content" className="flex-1" tabIndex={-1}>
            <Routes>
              <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/student-dashboard" element={<StudentDashboard />} />
            <Route path="/candidates" element={<Candidates />} />
            <Route path="/quiz/create" element={<QuizWizard />} />
            <Route path="/quiz/edit/:id" element={<QuizWizard />} />
            <Route path="/quiz/preview/:id" element={<EnhancedQuizTaker />} />
            <Route path="/quiz/analytics/:id" element={<Dashboard />} />
              <Route path="/quizzes" element={<QuizList />} />
            <Route path="/quizzes/:id" element={<EnhancedQuizTaker />} />
            <Route path="/results/:attemptId" element={<EnhancedResults />} />
              <Route path="/create" element={<QuizCreator />} />
            <Route path="/history" element={<StudentDashboard />} />
            <Route path="/achievements" element={<StudentDashboard />} />
            <Route path="/analytics" element={<StudentDashboard />} />
            <Route path="/leaderboard" element={<StudentDashboard />} />
            <Route path="/recommendations" element={<StudentDashboard />} />
            </Routes>
          </main>
        </div>
      </UserRoleProvider>
    </Router>
  );
}

export default App;
