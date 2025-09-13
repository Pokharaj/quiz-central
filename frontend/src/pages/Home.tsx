import React from 'react';
import { Link } from 'react-router-dom';
import { useUserRole } from '../contexts/UserRoleContext';
import { Typography, Card, Button, Badge } from '../components/ui';
import { cn } from '../utils/cn';
import './Home.css';

const Home: React.FC = () => {
  const { isRecruiter } = useUserRole();
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className={cn(
        "relative overflow-hidden bg-gradient-to-br from-dark-900 via-dark-800",
        isRecruiter ? "to-blue-900/20" : "to-purple-900/20"
      )}>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDYwIDAgTCAwIDAgMCA2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDEyNCwxNDEsMjU1LDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="text-center">
            {/* Role-specific welcome */}
            <div className="flex items-center justify-center mb-6">
              <Badge variant="primary" size="md" rounded className="animate-pulse">
                {isRecruiter ? '💼 Recruiter Portal' : '🎓 Student Hub'}
              </Badge>
            </div>
            
            <Typography 
              variant="h1" 
              className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-600 mb-6 animate-fade-in"
              align="center"
            >
              Quiz Central
            </Typography>
            
            <Typography 
              variant="body-lg" 
              color="secondary" 
              className="mb-8 max-w-3xl mx-auto"
              align="center"
            >
              {isRecruiter ? (
                <>Create comprehensive assessments, track candidate performance, and 
                <span className="text-primary-400 font-semibold">streamline your hiring process</span> 
                with powerful analytics</>
              ) : (
                <>Master your skills with our collection of 
                <span className="text-primary-400 font-semibold"> interactive quizzes </span> 
                and real-time feedback</>
              )}
            </Typography>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                as={Link}
                to={isRecruiter ? "/dashboard" : "/quizzes"}
                variant="primary"
                size="lg"
                className="transform hover:scale-105 active:scale-95 transition-all duration-200"
              >
                {isRecruiter ? '📊 View Dashboard' : '🚀 Start Learning'}
              </Button>
              
              <Button
                as={Link}
                to={isRecruiter ? "/create" : "/leaderboard"}
                variant="outline"
                size="lg"
                className="transition-all duration-200"
              >
                {isRecruiter ? '✏️ Create Quiz' : '🏆 Leaderboard'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-dark-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Typography variant="h2" className="mb-4">
              {isRecruiter ? 'Powerful Recruitment Tools' : 'Why Choose Quiz Central?'}
            </Typography>
            <Typography variant="body-lg" color="muted" className="max-w-2xl mx-auto">
              {isRecruiter 
                ? 'Everything you need to assess candidates and make data-driven hiring decisions'
                : 'Everything you need to test knowledge and track progress'
              }
            </Typography>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {(isRecruiter ? [
              {
                icon: "📊",
                title: "Analytics Dashboard",
                description: "Track candidate performance with detailed insights and metrics"
              },
              {
                icon: "⚙️",
                title: "Custom Assessments", 
                description: "Create tailored quizzes for specific roles and skill sets"
              },
              {
                icon: "👥",
                title: "Candidate Management",
                description: "Organize and review all candidate attempts in one place"
              },
              {
                icon: "🔍",
                title: "Advanced Filtering",
                description: "Filter candidates by score, completion time, and performance"
              }
            ] : [
              {
                icon: "📚",
                title: "Diverse Topics",
                description: "Explore quizzes across various subjects and categories"
              },
              {
                icon: "🎯",
                title: "Skill Assessment", 
                description: "Test your knowledge and track your progress over time"
              },
              {
                icon: "⏱️",
                title: "Timed Challenges",
                description: "Challenge yourself with time-limited quizzes"
              },
              {
                icon: "🏆",
                title: "Achievements",
                description: "Earn badges and compete on leaderboards"
              }
            ]).map((feature, index) => (
              <Card 
                key={index}
                variant="interactive"
                className={cn(
                  "group transition-all duration-300 hover:-translate-y-2 animate-slide-up",
                  `animation-delay-${index * 100}`
                )}
              >
                <div className="text-center">
                  <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <Typography variant="h4" className="mb-4">
                    {feature.title}
                  </Typography>
                  <Typography variant="body-sm" color="muted" className="leading-relaxed">
                    {feature.description}
                  </Typography>
                </div>
              </Card>
            ))}
          </div>
          
          {/* Stats Section */}
          <div className="mt-20 pt-16 border-t border-dark-700">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                { number: '10K+', label: isRecruiter ? 'Candidates Assessed' : 'Questions Answered' },
                { number: '500+', label: isRecruiter ? 'Companies Using' : 'Active Quizzes' },
                { number: '95%', label: isRecruiter ? 'Hiring Success Rate' : 'Completion Rate' },
                { number: '24/7', label: 'Platform Availability' }
              ].map((stat, index) => (
                <div key={index} className="space-y-2">
                  <Typography variant="h2" className="text-primary-400">
                    {stat.number}
                  </Typography>
                  <Typography variant="body-sm" color="muted">
                    {stat.label}
                  </Typography>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
