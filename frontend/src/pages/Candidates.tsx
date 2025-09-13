import React, { useState, useEffect } from 'react';
import {
  Download,
  Search,
  Eye,
  Flag,
  Clock,
  Trophy,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Mail,
  Calendar,
  BarChart3
} from 'lucide-react';
import {
  Typography,
  Card,
  CardHeader,
  CardTitle,
  Button,
  Badge,
  DifficultyBadge,
  StatusBadge
} from '../components/ui';
import { ProgressRing } from '../components/ui/Charts';
import { recruiterAnalyticsService } from '../services/mockRecruiterData';
import { CandidateAttempt, CandidateInsight } from '../types';
import { format, formatDistanceToNow } from 'date-fns';
import { cn } from '../utils/cn';

interface FilterState {
  search: string;
  quiz: string;
  scoreRange: { min: number; max: number };
  dateRange: string;
  status: string;
  flagged: boolean | null;
}

const Candidates: React.FC = () => {
  const [attempts, setAttempts] = useState<CandidateAttempt[]>([]);
  const [insights, setInsights] = useState<CandidateInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateInsight | null>(null);
  const [showInsightsModal, setShowInsightsModal] = useState(false);
  const [selectedAttempts, setSelectedAttempts] = useState<Set<number>>(new Set());
  const [sortBy, setSortBy] = useState<'score' | 'date' | 'name' | 'time'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    quiz: 'all',
    scoreRange: { min: 0, max: 100 },
    dateRange: 'all',
    status: 'all',
    flagged: null
  });

  useEffect(() => {
    const fetchCandidateData = async () => {
      try {
        setLoading(true);
        const [attemptsData, insightsData] = await Promise.all([
          recruiterAnalyticsService.getCandidateAttempts(),
          recruiterAnalyticsService.getCandidateInsights()
        ]);
        setAttempts(attemptsData);
        setInsights(insightsData);
      } catch (error) {
        console.error('Error fetching candidate data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCandidateData();
  }, []);

  // Filter and sort attempts
  const filteredAttempts = attempts
    .filter(attempt => {
      const scorePercent = (attempt.score / attempt.quiz.questions.length) * 100;
      const matchesSearch = attempt.candidateName.toLowerCase().includes(filters.search.toLowerCase()) ||
                           attempt.candidateEmail.toLowerCase().includes(filters.search.toLowerCase()) ||
                           attempt.quiz.title.toLowerCase().includes(filters.search.toLowerCase());
      const matchesQuiz = filters.quiz === 'all' || attempt.quiz.id.toString() === filters.quiz;
      const matchesScore = scorePercent >= filters.scoreRange.min && scorePercent <= filters.scoreRange.max;
      const matchesFlagged = filters.flagged === null || attempt.flagged === filters.flagged;

      return matchesSearch && matchesQuiz && matchesScore && matchesFlagged;
    })
    .sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'score':
          aValue = (a.score / a.quiz.questions.length) * 100;
          bValue = (b.score / b.quiz.questions.length) * 100;
          break;
        case 'date':
          aValue = new Date(a.submittedAt).getTime();
          bValue = new Date(b.submittedAt).getTime();
          break;
        case 'name':
          aValue = a.candidateName.toLowerCase();
          bValue = b.candidateName.toLowerCase();
          break;
        case 'time':
          aValue = a.timeSpent;
          bValue = b.timeSpent;
          break;
        default:
          return 0;
      }

      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const handleSelectAll = () => {
    if (selectedAttempts.size === filteredAttempts.length) {
      setSelectedAttempts(new Set());
    } else {
      setSelectedAttempts(new Set(filteredAttempts.map(a => a.id)));
    }
  };

  const handleSelectAttempt = (attemptId: number) => {
    const newSelected = new Set(selectedAttempts);
    if (newSelected.has(attemptId)) {
      newSelected.delete(attemptId);
    } else {
      newSelected.add(attemptId);
    }
    setSelectedAttempts(newSelected);
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-success-400';
    if (percentage >= 60) return 'text-warning-400';
    return 'text-danger-400';
  };

  const getPerformanceIcon = (percentage: number) => {
    if (percentage >= 80) return <TrendingUp className="w-4 h-4 text-success-400" />;
    if (percentage >= 60) return <Trophy className="w-4 h-4 text-warning-400" />;
    return <TrendingDown className="w-4 h-4 text-danger-400" />;
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-dark-800 rounded w-1/4"></div>
          <div className="h-20 bg-dark-800 rounded-xl"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-dark-800 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <Typography variant="h1" className="mb-2">
            👥 Candidate Results
          </Typography>
          <Typography variant="body-lg" color="muted">
            Review and analyze candidate performance across all assessments
          </Typography>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <Button variant="outline" size="md" leftIcon={<Download className="w-4 h-4" />}>
            Export Results
          </Button>
          <Button variant="outline" size="md" leftIcon={<BarChart3 className="w-4 h-4" />}>
            Analytics
          </Button>
        </div>
      </div>

      {/* Filters and Search */}
      <Card>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search candidates or quizzes..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-10 pr-4 py-2 bg-dark-900 border border-dark-600 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            
            <select
              value={filters.quiz}
              onChange={(e) => setFilters({ ...filters, quiz: e.target.value })}
              className="px-3 py-2 bg-dark-900 border border-dark-600 rounded-lg text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">All Quizzes</option>
              {Array.from(new Set(attempts.map(a => a.quiz.id)))
                .map(quizId => {
                  const quiz = attempts.find(a => a.quiz.id === quizId)?.quiz;
                  return quiz ? (
                    <option key={quiz.id} value={quiz.id}>{quiz.title}</option>
                  ) : null;
                })
                .filter(Boolean)}
            </select>
            
            <div className="flex space-x-2">
              <input
                type="number"
                placeholder="Min %"
                value={filters.scoreRange.min}
                onChange={(e) => setFilters({ 
                  ...filters, 
                  scoreRange: { ...filters.scoreRange, min: parseInt(e.target.value) || 0 }
                })}
                className="w-20 px-2 py-2 bg-dark-900 border border-dark-600 rounded-lg text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <input
                type="number"
                placeholder="Max %"
                value={filters.scoreRange.max}
                onChange={(e) => setFilters({ 
                  ...filters, 
                  scoreRange: { ...filters.scoreRange, max: parseInt(e.target.value) || 100 }
                })}
                className="w-20 px-2 py-2 bg-dark-900 border border-dark-600 rounded-lg text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <label className="flex items-center space-x-2 text-sm text-gray-300">
                <input
                  type="checkbox"
                  checked={filters.flagged === true}
                  onChange={(e) => setFilters({ 
                    ...filters, 
                    flagged: e.target.checked ? true : null 
                  })}
                  className="w-4 h-4 rounded border-dark-600 bg-dark-900 text-primary-500 focus:ring-2 focus:ring-primary-500"
                />
                <Flag className="w-4 h-4 text-danger-400" />
                <span>Flagged only</span>
              </label>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <Typography variant="body-sm" color="muted">
              Showing {filteredAttempts.length} of {attempts.length} attempts
            </Typography>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-400">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-2 py-1 bg-dark-900 border border-dark-600 rounded text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="date">Date</option>
                  <option value="score">Score</option>
                  <option value="name">Name</option>
                  <option value="time">Time Spent</option>
                </select>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
                >
                  {sortDirection === 'asc' ? '↑' : '↓'}
                </Button>
              </div>
              
              {selectedAttempts.size > 0 && (
                <div className="flex items-center space-x-2">
                  <Typography variant="body-sm" color="muted">
                    {selectedAttempts.size} selected
                  </Typography>
                  <Button variant="outline" size="sm">
                    Bulk Actions
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Results Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark-800 border-b border-dark-700">
              <tr>
                <th className="px-6 py-4 text-left">
                  <input
                    type="checkbox"
                    checked={selectedAttempts.size === filteredAttempts.length && filteredAttempts.length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded border-dark-600 bg-dark-900 text-primary-500"
                  />
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100">
                  Candidate
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100">
                  Quiz
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100">
                  Score
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100">
                  Time
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100">
                  Completed
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-100">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-100">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700">
              {filteredAttempts.map((attempt) => {
                const scorePercent = Math.floor((attempt.score / attempt.quiz.questions.length) * 100);
                const insight = insights.find(i => i.email === attempt.candidateEmail);
                
                return (
                  <tr 
                    key={attempt.id}
                    className={cn(
                      "hover:bg-dark-800/50 transition-colors",
                      selectedAttempts.has(attempt.id) && "bg-primary-500/10"
                    )}
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedAttempts.has(attempt.id)}
                        onChange={() => handleSelectAttempt(attempt.id)}
                        className="w-4 h-4 rounded border-dark-600 bg-dark-900 text-primary-500"
                      />
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                          {attempt.candidateName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <Typography variant="body-sm" weight="medium" className="mb-1">
                            {attempt.candidateName}
                          </Typography>
                          <Typography variant="caption" color="muted">
                            {attempt.candidateEmail}
                          </Typography>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div>
                        <Typography variant="body-sm" className="mb-1">
                          {attempt.quiz.title}
                        </Typography>
                        <div className="flex items-center space-x-2">
                          <DifficultyBadge difficulty={attempt.quiz.difficulty} size="xs" />
                          <Badge variant="default" size="xs">
                            {attempt.quiz.questions.length} questions
                          </Badge>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12">
                          <ProgressRing 
                            percentage={scorePercent}
                            size={48}
                            strokeWidth={4}
                          >
                            <Typography variant="caption" weight="bold" className={getScoreColor(scorePercent)}>
                              {scorePercent}
                            </Typography>
                          </ProgressRing>
                        </div>
                        <div>
                          <div className="flex items-center space-x-1">
                            {getPerformanceIcon(scorePercent)}
                            <Typography variant="body-sm" weight="semibold" className={getScoreColor(scorePercent)}>
                              {scorePercent}%
                            </Typography>
                          </div>
                          <Typography variant="caption" color="muted">
                            {attempt.score}/{attempt.quiz.questions.length} correct
                          </Typography>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <Typography variant="body-sm">
                          {Math.floor(attempt.timeSpent / 60)}m {attempt.timeSpent % 60}s
                        </Typography>
                      </div>
                      <Typography variant="caption" color="muted">
                        of {attempt.quiz.duration}m limit
                      </Typography>
                    </td>
                    
                    <td className="px-6 py-4">
                      <Typography variant="body-sm" className="mb-1">
                        {format(new Date(attempt.submittedAt), 'MMM dd, yyyy')}
                      </Typography>
                      <Typography variant="caption" color="muted">
                        {formatDistanceToNow(new Date(attempt.submittedAt))} ago
                      </Typography>
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <StatusBadge status="complete" size="sm" />
                        {attempt.flagged && (
                          <div className="flex items-center space-x-1 text-danger-400">
                            <Flag className="w-3 h-3" />
                            <Typography variant="caption">Flagged</Typography>
                          </div>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Eye className="w-4 h-4" />}
                          onClick={() => {
                            setSelectedCandidate(insight || null);
                            setShowInsightsModal(true);
                          }}
                        >
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Mail className="w-4 h-4" />}
                        >
                          Contact
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {filteredAttempts.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <Typography variant="h3" className="mb-4">
              No candidates found
            </Typography>
            <Typography variant="body" color="muted" className="mb-6">
              Try adjusting your search criteria or filters
            </Typography>
            <Button 
              variant="outline"
              onClick={() => setFilters({
                search: '',
                quiz: 'all',
                scoreRange: { min: 0, max: 100 },
                dateRange: 'all',
                status: 'all',
                flagged: null
              })}
            >
              Clear All Filters
            </Button>
          </div>
        )}
      </Card>

      {/* Candidate Insights Modal */}
      {showInsightsModal && selectedCandidate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white font-bold">
                    {selectedCandidate.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <Typography variant="h3">
                      {selectedCandidate.name}
                    </Typography>
                    <Typography variant="body" color="muted">
                      {selectedCandidate.email}
                    </Typography>
                  </div>
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowInsightsModal(false)}
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            
            <div className="p-6 space-y-6">
              {/* Performance Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card variant="glass">
                  <div className="p-4 text-center">
                    <Typography variant="h4" className="text-primary-400 mb-1">
                      {selectedCandidate.averageScore}%
                    </Typography>
                    <Typography variant="caption" color="muted">
                      Average Score
                    </Typography>
                  </div>
                </Card>
                <Card variant="glass">
                  <div className="p-4 text-center">
                    <Typography variant="h4" className="text-success-400 mb-1">
                      {selectedCandidate.bestScore}%
                    </Typography>
                    <Typography variant="caption" color="muted">
                      Best Score
                    </Typography>
                  </div>
                </Card>
                <Card variant="glass">
                  <div className="p-4 text-center">
                    <Typography variant="h4" className="text-warning-400 mb-1">
                      {selectedCandidate.totalAttempts}
                    </Typography>
                    <Typography variant="caption" color="muted">
                      Total Attempts
                    </Typography>
                  </div>
                </Card>
                <Card variant="glass">
                  <div className="p-4 text-center">
                    <Typography variant="h4" className="text-gray-400 mb-1">
                      {format(new Date(selectedCandidate.lastActive), 'MMM dd')}
                    </Typography>
                    <Typography variant="caption" color="muted">
                      Last Active
                    </Typography>
                  </div>
                </Card>
              </div>

              {/* Strengths and Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Typography variant="h4" className="mb-4 text-success-400">
                    💪 Strengths
                  </Typography>
                  <div className="space-y-2">
                    {selectedCandidate.strengths.length > 0 ? (
                      selectedCandidate.strengths.map((strength, index) => (
                        <Badge key={index} variant="success" size="md" className="mr-2 mb-2">
                          {strength}
                        </Badge>
                      ))
                    ) : (
                      <Typography variant="body-sm" color="muted">
                        No clear strengths identified yet
                      </Typography>
                    )}
                  </div>
                </div>
                
                <div>
                  <Typography variant="h4" className="mb-4 text-warning-400">
                    🎯 Areas for Improvement
                  </Typography>
                  <div className="space-y-2">
                    {selectedCandidate.weaknesses.length > 0 ? (
                      selectedCandidate.weaknesses.map((weakness, index) => (
                        <Badge key={index} variant="warning" size="md" className="mr-2 mb-2">
                          {weakness}
                        </Badge>
                      ))
                    ) : (
                      <Typography variant="body-sm" color="muted">
                        No specific areas of concern identified
                      </Typography>
                    )}
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <Typography variant="h4" className="mb-4 text-primary-400">
                  📝 Recommended Actions
                </Typography>
                <div className="space-y-3">
                  {selectedCandidate.recommendedActions.map((action, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-primary-400 mt-0.5 flex-shrink-0" />
                      <Typography variant="body-sm">
                        {action}
                      </Typography>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3 pt-6 border-t border-dark-700">
                <Button variant="outline" leftIcon={<Mail className="w-4 h-4" />}>
                  Send Email
                </Button>
                <Button variant="outline" leftIcon={<Calendar className="w-4 h-4" />}>
                  Schedule Interview
                </Button>
                <Button variant="primary" leftIcon={<BarChart3 className="w-4 h-4" />}>
                  View Full Report
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Candidates;