import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useUserRole } from '../contexts/UserRoleContext';
import { Typography, Card, Button, Badge, DifficultyBadge } from '../components/ui';
import { quizService } from '../services/quizService';
import { Quiz } from '../types';
import './QuizList.css';

const QuizList: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isRecruiter } = useUserRole();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');

  // Quick Quiz functionality - randomly select and start a quiz
  const handleQuickQuiz = () => {
    if (filteredQuizzes.length === 0) {
      setError('No quizzes available for Quick Quiz');
      return;
    }
    
    // Select a random quiz from filtered results
    const randomIndex = Math.floor(Math.random() * filteredQuizzes.length);
    const selectedQuiz = filteredQuizzes[randomIndex];
    
    // Navigate to the selected quiz
    navigate(`/quizzes/${selectedQuiz.id}`);
  };

  useEffect(() => {
    // Check for success message from navigation state
    if (location.state?.message && location.state?.type === 'success') {
      setSuccessMessage(location.state.message);
      // Clear the message after 5 seconds
      setTimeout(() => setSuccessMessage(null), 5000);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const data = await quizService.getQuizzes();
        setQuizzes(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load quizzes');
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, []);

  // Filter quizzes based on search and filters
  const filteredQuizzes = quizzes.filter(quiz => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || quiz.category.toLowerCase() === filterCategory.toLowerCase();
    const matchesDifficulty = filterDifficulty === 'all' || quiz.difficulty === filterDifficulty;
    
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const categories = Array.from(new Set(quizzes.map(quiz => quiz.category)));

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-dark-800 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-dark-800 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card variant="danger" className="text-center py-12">
          <Typography variant="h3" color="danger" className="mb-4">
            ❌ Error Loading Quizzes
          </Typography>
          <Typography variant="body" color="muted">
            {error}
          </Typography>
          <Button 
            variant="outline" 
            className="mt-6" 
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <Typography variant="h1" className="mb-2">
            {isRecruiter ? 'Manage Quizzes' : 'Available Quizzes'}
          </Typography>
          <Typography variant="body-lg" color="muted">
            {isRecruiter 
              ? 'Create, edit, and monitor your quiz assessments'
              : 'Discover and take quizzes to test your knowledge'
            }
          </Typography>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          {!isRecruiter && (
            <Button 
              onClick={handleQuickQuiz}
              variant="secondary"
              size="lg"
              leftIcon={<span>⚡</span>}
              disabled={filteredQuizzes.length === 0}
            >
              Quick Quiz
            </Button>
          )}
          
          {isRecruiter && (
            <Button 
              as={Link}
              to="/create"
              variant="primary"
              size="lg"
              leftIcon={<span>➕</span>}
            >
              Create New Quiz
            </Button>
          )}
        </div>
      </div>
      
      {/* Success Message */}
      {successMessage && (
        <Card variant="success" className="mb-8 animate-slide-down">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">✅</span>
              <Typography variant="body" color="success">
                {successMessage}
              </Typography>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSuccessMessage(null)}
              className="text-success-400 hover:text-success-300"
            >
              ✕
            </Button>
          </div>
        </Card>
      )}
      
      {/* Search and Filters */}
      <Card className="mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <input
              type="text"
              placeholder="Search quizzes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-dark-600 bg-dark-900 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          
          <div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-dark-600 bg-dark-900 text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          
          <div>
            <select
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-dark-600 bg-dark-900 text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>
      </Card>
      
      {/* Results Count */}
      <div className="mb-6">
        <Typography variant="body" color="muted">
          {filteredQuizzes.length === 0 && searchTerm ? (
            `No quizzes found matching "${searchTerm}"`
          ) : (
            `Showing ${filteredQuizzes.length} of ${quizzes.length} quizzes`
          )}
        </Typography>
      </div>
      
      {/* Quiz Grid */}
      {filteredQuizzes.length === 0 ? (
        <Card className="text-center py-16">
          <div className="text-6xl mb-6">🔍</div>
          <Typography variant="h3" className="mb-4">
            No quizzes found
          </Typography>
          <Typography variant="body" color="muted" className="mb-6">
            {searchTerm 
              ? 'Try adjusting your search terms or filters'
              : 'There are no quizzes available at the moment'
            }
          </Typography>
          {searchTerm && (
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm('');
                setFilterCategory('all');
                setFilterDifficulty('all');
              }}
            >
              Clear Filters
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => (
            <Card
              key={quiz.id}
              variant="interactive"
              className="group hover:scale-[1.02] transition-all duration-200"
            >
              <div className="space-y-4">
                {/* Quiz Header */}
                <div>
                  <Typography variant="h4" className="mb-2 group-hover:text-primary-400 transition-colors">
                    {quiz.title}
                  </Typography>
                  <Typography variant="body-sm" color="muted" className="line-clamp-2">
                    {quiz.description}
                  </Typography>
                </div>
                
                {/* Quiz Meta */}
                <div className="flex flex-wrap gap-2">
                  <DifficultyBadge difficulty={quiz.difficulty} size="sm" />
                  <Badge variant="secondary" size="sm">
                    ⏱️ {quiz.duration}m
                  </Badge>
                  <Badge variant="info" size="sm">
                    🏷️ {quiz.category}
                  </Badge>
                  <Badge variant="default" size="sm">
                    📝 {quiz.questions.length} questions
                  </Badge>
                </div>
                
                {/* Quiz Actions */}
                <div className="pt-2">
                  <Button
                    as={Link}
                    to={isRecruiter ? `/quiz/preview/${quiz.id}` : `/quizzes/${quiz.id}`}
                    variant="primary"
                    size="md"
                    fullWidth
                    className="group-hover:shadow-lg"
                  >
                    {isRecruiter ? '📈 Preview Quiz' : '🚀 Start Quiz'}
                  </Button>
                  
                  {isRecruiter && (
                    <div className="flex gap-2 mt-3">
                      <Button 
                        as={Link}
                        to={`/quiz/edit/${quiz.id}`}
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                      >
                        ✏️ Edit
                      </Button>
                      <Button 
                        as={Link}
                        to={`/quiz/analytics/${quiz.id}`}
                        variant="ghost" 
                        size="sm" 
                        className="flex-1"
                      >
                        📈 Analytics
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuizList;

