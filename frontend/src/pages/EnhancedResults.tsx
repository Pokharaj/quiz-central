import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Trophy,
  Zap,
  Target,
  TrendingUp,
  Award,
  CheckCircle,
  XCircle,
  RotateCcw,
  Home,
  BookOpen,
  Share2,
  PartyPopper,
  Crown,
  Flame,
  Medal,
  Gift,
  ArrowRight,
  Eye,
  AlertCircle
} from 'lucide-react';
import { quizService } from '../services/quizService';
import { gamificationService } from '../services/gamificationService';
import { accessibilityService } from '../services/accessibilityService';
import { 
  QuizResult, 
  QuizReward, 
  StudentProgress, 
  Achievement,
  AccessibilitySettings 
} from '../types';
import { 
  Typography, 
  Card, 
  CardHeader, 
  CardTitle, 
  Button, 
  Badge
} from '../components/ui';
import { cn } from '../utils/cn';
import confetti from 'canvas-confetti';

const EnhancedResults: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Core state
  const [result, setResult] = useState<QuizResult | null>(null);
  const [reward, setReward] = useState<QuizReward | null>(null);
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // UI state
  const [showCelebration, setShowCelebration] = useState(false);
  const [showDetailedFeedback, setShowDetailedFeedback] = useState(false);
  const [animationPhase, setAnimationPhase] = useState<'score' | 'achievements' | 'levelup' | 'complete'>('score');
  const [accessibilitySettings, setAccessibilitySettings] = useState<AccessibilitySettings | null>(null);
  
  // Animation counters
  const [scoreCounter, setScoreCounter] = useState(0);
  const [pointsCounter, setPointsCounter] = useState(0);

  const triggerConfetti = useCallback(() => {
    if (accessibilitySettings?.reducedMotion) return;

    // Multiple confetti bursts
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
    
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors
    });

    setTimeout(() => {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7, x: 0.2 },
        colors
      });
    }, 250);

    setTimeout(() => {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7, x: 0.8 },
        colors
      });
    }, 500);
  }, [accessibilitySettings?.reducedMotion]);

  useEffect(() => {
    const fetchResults = async () => {
      if (!attemptId) return;

      try {
        setLoading(true);
        const attemptIdNum = parseInt(attemptId, 10);
        if (isNaN(attemptIdNum)) {
          setError('Invalid attempt ID');
          return;
        }

        // Get accessibility settings
        const settings = accessibilityService.getSettings();
        setAccessibilitySettings(settings);

        const [resultData] = await Promise.all([
          quizService.getQuizResults(attemptIdNum)
        ]);

        setResult(resultData);

        // Get gamification data if enabled
        const state = location.state as any;
        if (state?.showGamification) {
          const { progress: updatedProgress, reward: rewardData } = await gamificationService.updateProgressAfterQuiz(
            'current_user',
            resultData,
            state.timeSpent || 300
          );
          
          setProgress(updatedProgress);
          setReward(rewardData);
          
          // Show celebrations for good performance
          if (resultData.percentage >= 80) {
            setShowCelebration(true);
            setTimeout(() => triggerConfetti(), 500);
          }
        }

      } catch (err: any) {
        setError(err.message || 'Failed to load results');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [attemptId, location.state, triggerConfetti]);

  // Animate score and points counters
  useEffect(() => {
    if (!result || !reward || animationPhase !== 'score') return;

    const scoreTarget = result.percentage;
    const pointsTarget = reward.points;
    
    const duration = accessibilitySettings?.reducedMotion ? 100 : 2000;
    const steps = accessibilitySettings?.reducedMotion ? 1 : 50;
    const scoreIncrement = scoreTarget / steps;
    const pointsIncrement = pointsTarget / steps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      
      setScoreCounter(Math.min(Math.round(scoreIncrement * currentStep), scoreTarget));
      setPointsCounter(Math.min(Math.round(pointsIncrement * currentStep), pointsTarget));

      if (currentStep >= steps) {
        clearInterval(timer);
        setTimeout(() => setAnimationPhase('achievements'), 1000);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [result, reward, animationPhase, accessibilitySettings?.reducedMotion]);

  // Progress through animation phases
  useEffect(() => {
    if (!reward) return;

    const timeouts: NodeJS.Timeout[] = [];

    if (animationPhase === 'achievements' && reward.achievements.length > 0) {
      timeouts.push(setTimeout(() => setAnimationPhase('levelup'), 2000));
    } else if (animationPhase === 'achievements') {
      timeouts.push(setTimeout(() => setAnimationPhase('levelup'), 500));
    }

    if (animationPhase === 'levelup' && reward.levelUp) {
      timeouts.push(setTimeout(() => setAnimationPhase('complete'), 3000));
    } else if (animationPhase === 'levelup') {
      timeouts.push(setTimeout(() => setAnimationPhase('complete'), 500));
    }

    return () => timeouts.forEach(clearTimeout);
  }, [animationPhase, reward]);


  const getPerformanceMessage = (percentage: number) => {
    if (percentage >= 95) return { message: "Perfect! Outstanding work! 🌟", color: "text-yellow-400" };
    if (percentage >= 90) return { message: "Excellent! You're crushing it! 🚀", color: "text-green-400" };
    if (percentage >= 80) return { message: "Great job! Well done! 👏", color: "text-green-400" };
    if (percentage >= 70) return { message: "Good work! Keep it up! 💪", color: "text-blue-400" };
    if (percentage >= 60) return { message: "Not bad! Room for improvement! 📚", color: "text-yellow-400" };
    return { message: "Keep learning and trying! 🌱", color: "text-gray-400" };
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'border-gray-400 bg-gray-500/20';
      case 'rare': return 'border-blue-400 bg-blue-500/20';
      case 'epic': return 'border-purple-400 bg-purple-500/20';
      case 'legendary': return 'border-yellow-400 bg-yellow-500/20';
      default: return 'border-gray-400 bg-gray-500/20';
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <Card className="p-8 text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <Typography variant="h4">Loading Results...</Typography>
          <Typography variant="body" color="muted" className="mt-2">
            Calculating your performance and rewards
          </Typography>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
        <Card variant="danger" className="max-w-md text-center p-8">
          <AlertCircle className="w-16 h-16 text-danger-400 mx-auto mb-4" />
          <Typography variant="h3" color="danger" className="mb-4">
            Error Loading Results
          </Typography>
          <Typography variant="body" className="mb-6">
            {error}
          </Typography>
          <div className="flex space-x-3 justify-center">
            <Button variant="outline" onClick={() => navigate('/quizzes')}>
              Back to Quizzes
            </Button>
            <Button variant="primary" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!result) return null;

  const performanceMsg = getPerformanceMessage(result.percentage);
  const isPassed = result.percentage >= 70; // Assuming 70% is passing

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-950 to-dark-900 relative overflow-hidden">
      {/* Background effects */}
      {showCelebration && !accessibilitySettings?.reducedMotion && (
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-500/10 to-success-500/10 animate-pulse"></div>
        </div>
      )}

      {/* Skip to content link */}
      <a 
        href="#main-results-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary-500 text-white px-4 py-2 rounded z-50"
      >
        Skip to quiz results
      </a>

      <main id="main-results-content" className="relative z-10 max-w-6xl mx-auto p-3 sm:p-4 md:p-8" role="main" aria-label="Quiz results">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="flex items-center justify-center mb-4">
            {isPassed ? (
              <div className={cn(
                "w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center",
                "bg-gradient-to-r from-success-500 to-success-400 shadow-xl"
              )}>
                <Trophy className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
              </div>
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center bg-gradient-to-r from-warning-500 to-warning-400 shadow-xl">
                <Target className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
              </div>
            )}
          </div>

          <Typography variant="h1" className="text-2xl sm:text-3xl lg:text-4xl mb-2">
            Quiz Complete!
          </Typography>
          
          <Typography variant="h4" className={cn("mb-4 text-lg sm:text-xl", performanceMsg.color)}>
            {performanceMsg.message}
          </Typography>

          <div className="flex flex-col sm:flex-row items-center justify-center sm:space-x-4 space-y-1 sm:space-y-0 text-xs sm:text-sm text-gray-400">
            <span className="truncate max-w-xs sm:max-w-none">{result.quiz.title}</span>
            <span className="hidden sm:inline">•</span>
            <span>{result.totalQuestions} questions</span>
            <span className="hidden sm:inline">•</span>
            <span>{formatTime(result.attempt.timeSpent)} elapsed</span>
          </div>
        </div>

        {/* Main Results Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-6 sm:mb-8">
          {/* Score Card */}
          <div className="lg:col-span-2">
            <Card className="text-center p-4 sm:p-6 md:p-8">
              <div className="mb-4 sm:mb-6">
                <div className={cn(
                  "w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl sm:text-3xl md:text-4xl font-bold relative",
                  "bg-gradient-to-r from-primary-500 to-primary-400 text-white shadow-xl",
                  !accessibilitySettings?.reducedMotion && "transition-all duration-1000"
                )}>
                  {scoreCounter}%
                  {animationPhase === 'score' && !accessibilitySettings?.reducedMotion && (
                    <div className="absolute inset-0 rounded-full border-4 border-primary-300 animate-ping"></div>
                  )}
                </div>
                
                <Typography variant="h3" className="mb-2">
                  Your Score
                </Typography>
                
                <Typography variant="body" color="muted">
                  {result.correctAnswers} out of {result.totalQuestions} questions correct
                </Typography>
              </div>

              {/* Performance Breakdown */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div className="text-center p-3 sm:p-4 bg-dark-800/50 rounded-lg">
                  <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-success-400 mx-auto mb-2" />
                  <Typography variant="h4" className="text-lg sm:text-xl text-success-400 mb-1">
                    {result.correctAnswers}
                  </Typography>
                  <Typography variant="caption" color="muted" className="text-xs sm:text-sm">
                    Correct
                  </Typography>
                </div>
                
                <div className="text-center p-3 sm:p-4 bg-dark-800/50 rounded-lg">
                  <XCircle className="w-6 h-6 sm:w-8 sm:h-8 text-danger-400 mx-auto mb-2" />
                  <Typography variant="h4" className="text-lg sm:text-xl text-danger-400 mb-1">
                    {result.totalQuestions - result.correctAnswers}
                  </Typography>
                  <Typography variant="caption" color="muted" className="text-xs sm:text-sm">
                    Incorrect
                  </Typography>
                </div>
              </div>

              {/* Pass/Fail Status */}
              <div className={cn(
                "p-4 rounded-lg border-2",
                isPassed 
                  ? "bg-success-500/20 border-success-500 text-success-400"
                  : "bg-warning-500/20 border-warning-500 text-warning-400"
              )}>
                <div className="flex items-center justify-center space-x-2">
                  {isPassed ? (
                    <>
                      <Trophy className="w-5 h-5" />
                      <Typography variant="h4" weight="semibold">
                        Passed!
                      </Typography>
                    </>
                  ) : (
                    <>
                      <Target className="w-5 h-5" />
                      <Typography variant="h4" weight="semibold">
                        Keep Trying!
                      </Typography>
                    </>
                  )}
                </div>
                <Typography variant="caption" className="block mt-1 opacity-80">
                  {isPassed ? "Congratulations on passing!" : "You need 70% to pass"}
                </Typography>
              </div>
            </Card>
          </div>

          {/* Gamification Panel */}
          {reward && progress && (
            <div className="space-y-6">
              {/* Points Earned */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-yellow-400" />
                    <span>Points Earned</span>
                  </CardTitle>
                </CardHeader>
                <div className="p-6 pt-0 text-center">
                  <div className={cn(
                    "text-4xl font-bold text-yellow-400 mb-2",
                    !accessibilitySettings?.reducedMotion && "transition-all duration-1000"
                  )}>
                    +{pointsCounter}
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Base points:</span>
                      <span>+{Math.floor(result.percentage)}</span>
                    </div>
                    
                    {reward.performanceBonus?.timeBonus && (
                      <div className="flex justify-between">
                        <span>Time bonus:</span>
                        <span>+{reward.performanceBonus.timeBonus}</span>
                      </div>
                    )}
                    
                    {reward.performanceBonus?.perfectScore && (
                      <div className="flex justify-between text-yellow-400">
                        <span>Perfect score!</span>
                        <span>+50</span>
                      </div>
                    )}
                    
                    {reward.streakBonus && (
                      <div className="flex justify-between text-orange-400">
                        <span>{reward.streakBonus.streak} day streak:</span>
                        <span>+{reward.streakBonus.bonusPoints}</span>
                      </div>
                    )}
                  </div>
                </div>
              </Card>

              {/* Level Progress */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Crown className="w-5 h-5 text-purple-400" />
                    <span>Level {progress.level}</span>
                  </CardTitle>
                </CardHeader>
                <div className="p-6 pt-0">
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span>XP Progress</span>
                      <span>{reward.experienceGained} XP gained</span>
                    </div>
                    <div className="w-full bg-dark-700 rounded-full h-3">
                      <div 
                        className="bg-gradient-to-r from-purple-500 to-purple-400 h-3 rounded-full transition-all duration-1000"
                        style={{ 
                          width: `${Math.max(10, (progress.experiencePoints % 1000) / 10)}%` 
                        }}
                      />
                    </div>
                  </div>

                  {reward.levelUp && (
                    <div className={cn(
                      "text-center p-3 bg-purple-500/20 border border-purple-500 rounded-lg",
                      animationPhase === 'levelup' && !accessibilitySettings?.reducedMotion && "animate-pulse"
                    )}>
                      <PartyPopper className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                      <Typography variant="body-sm" weight="semibold" className="text-purple-400">
                        Level Up! 🎉
                      </Typography>
                      <Typography variant="caption" color="muted">
                        +{reward.levelUp.bonusPoints} bonus points
                      </Typography>
                    </div>
                  )}

                  {/* Streak Display */}
                  {progress.currentStreak > 0 && (
                    <div className="mt-4 flex items-center justify-center space-x-2 text-orange-400">
                      <Flame className="w-5 h-5" />
                      <Typography variant="body-sm" weight="semibold">
                        {progress.currentStreak} day streak!
                      </Typography>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>

        {/* Achievements */}
        {reward?.achievements && reward.achievements.length > 0 && (
          <Card className={cn(
            "mb-8",
            animationPhase === 'achievements' && !accessibilitySettings?.reducedMotion && "animate-pulse"
          )}>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Medal className="w-5 h-5 text-yellow-400" />
                <span>New Achievements Unlocked!</span>
                <Gift className="w-5 h-5 text-pink-400" />
              </CardTitle>
            </CardHeader>
            <div className="p-6 pt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reward.achievements.map((achievement: Achievement, index: number) => (
                  <div
                    key={achievement.id}
                    className={cn(
                      "p-4 rounded-lg border-2 text-center",
                      getRarityColor(achievement.rarity),
                      !accessibilitySettings?.reducedMotion && "animate-slideInUp"
                    )}
                    style={{ 
                      animationDelay: accessibilitySettings?.reducedMotion ? '0s' : `${index * 0.2}s` 
                    }}
                  >
                    <div className="text-3xl mb-2">{achievement.icon}</div>
                    <Typography variant="body-sm" weight="semibold" className="mb-1">
                      {achievement.title}
                    </Typography>
                    <Typography variant="caption" color="muted" className="mb-2">
                      {achievement.description}
                    </Typography>
                    <Badge 
                      variant={achievement.rarity === 'legendary' ? 'warning' : achievement.rarity === 'epic' ? 'info' : 'secondary'}
                      size="sm"
                    >
                      +{achievement.points} pts
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}

        {/* Detailed Feedback */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-blue-400" />
                <span>Question Review</span>
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDetailedFeedback(!showDetailedFeedback)}
                rightIcon={<Eye className="w-4 h-4" />}
              >
                {showDetailedFeedback ? 'Hide' : 'Show'} Details
              </Button>
            </div>
          </CardHeader>
          
          {showDetailedFeedback && (
            <div className="p-6 pt-0 space-y-6">
              {result.quiz.questions.map((question, index) => {
                const userAnswer = result.attempt.answers[question.id];
                const isCorrect = userAnswer === question.correctAnswer;
                
                return (
                  <div key={question.id} className="border border-dark-600 rounded-lg p-4">
                    <div className="flex items-start space-x-3 mb-3">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1",
                        isCorrect ? "bg-success-500 text-white" : "bg-danger-500 text-white"
                      )}>
                        {isCorrect ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                      </div>
                      <div className="flex-1">
                        <Typography variant="body" weight="medium" className="mb-2">
                          {index + 1}. {question.question}
                        </Typography>
                        
                        <div className="space-y-2 mb-3">
                          {question.options.map((option, optionIndex) => (
                            <div
                              key={optionIndex}
                              className={cn(
                                "p-2 rounded border text-sm",
                                optionIndex === question.correctAnswer && "bg-success-500/20 border-success-500/30 text-success-400",
                                optionIndex === userAnswer && optionIndex !== question.correctAnswer && "bg-danger-500/20 border-danger-500/30 text-danger-400",
                                optionIndex !== question.correctAnswer && optionIndex !== userAnswer && "bg-dark-800 border-dark-600"
                              )}
                            >
                              <div className="flex items-center space-x-2">
                                <span className="font-medium">{String.fromCharCode(65 + optionIndex)}.</span>
                                <span>{option}</span>
                                {optionIndex === question.correctAnswer && (
                                  <Badge variant="success" size="sm">Correct</Badge>
                                )}
                                {optionIndex === userAnswer && optionIndex !== question.correctAnswer && (
                                  <Badge variant="danger" size="sm">Your Answer</Badge>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        {question.explanation && (
                          <div className="p-3 bg-info-500/20 border border-info-500/30 rounded text-sm">
                            <Typography variant="body-sm" color="muted">
                              <strong>Explanation:</strong> {question.explanation}
                            </Typography>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
          <Button
            as={Link}
            to="/quizzes"
            variant="outline"
            size="lg"
            leftIcon={<BookOpen className="w-5 h-5" />}
          >
            Take Another Quiz
          </Button>

          {!isPassed && (
            <Button
              as={Link}
              to={`/quizzes/${result.quiz.id}`}
              variant="primary"
              size="lg"
              leftIcon={<RotateCcw className="w-5 h-5" />}
            >
              Try Again
            </Button>
          )}

          <Button
            variant="ghost"
            size="lg"
            leftIcon={<Share2 className="w-5 h-5" />}
            onClick={async () => {
              if (navigator.share) {
                try {
                  await navigator.share({
                    title: `I scored ${result.percentage}% on ${result.quiz.title}!`,
                    text: `Check out this quiz on Quiz Central`,
                    url: window.location.href
                  });
                } catch (error) {
                  // Handle the case where user cancels share or sharing fails
                  // DOMException with name 'AbortError' is thrown when user cancels
                  if (error instanceof DOMException && error.name !== 'AbortError') {
                    console.error('Error sharing:', error);
                    // Fallback to clipboard as sharing failed for other reasons
                    try {
                      await navigator.clipboard.writeText(window.location.href);
                      // Could show a toast here: "Link copied to clipboard"
                    } catch (clipboardError) {
                      console.error('Failed to copy to clipboard:', clipboardError);
                    }
                  }
                  // For AbortError (user canceled), we do nothing - this is expected behavior
                }
              } else {
                try {
                  await navigator.clipboard.writeText(window.location.href);
                  // Could show a toast here: "Link copied to clipboard"
                } catch (error) {
                  console.error('Failed to copy to clipboard:', error);
                }
              }
            }}
          >
            Share Results
          </Button>

          <Button
            as={Link}
            to="/"
            variant="ghost"
            size="lg"
            leftIcon={<Home className="w-5 h-5" />}
          >
            Home
          </Button>
        </div>

        {/* Next Steps Recommendations */}
        {progress && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <span>What's Next?</span>
              </CardTitle>
            </CardHeader>
            <div className="p-6 pt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Typography variant="h4" className="mb-3 text-primary-400">
                    Continue Learning
                  </Typography>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-sm">
                      <Target className="w-4 h-4 text-green-400" />
                      <span>Try quizzes in similar topics</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <Award className="w-4 h-4 text-blue-400" />
                      <span>Aim for {progress.weeklyGoal} quizzes this week</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <Flame className="w-4 h-4 text-orange-400" />
                      <span>Keep your {progress.currentStreak}-day streak going</span>
                    </div>
                  </div>
                </div>

                <div>
                  <Typography variant="h4" className="mb-3 text-primary-400">
                    Your Progress
                  </Typography>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Weekly Progress:</span>
                      <span className="text-primary-400">
                        {progress.weeklyProgress}/{progress.weeklyGoal}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Total Points:</span>
                      <span className="text-yellow-400">{progress.totalPoints.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Achievements:</span>
                      <span className="text-purple-400">{progress.achievements.length}</span>
                    </div>
                  </div>

                  <Button
                    as={Link}
                    to="/profile"
                    variant="outline"
                    size="sm"
                    className="mt-4 w-full"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    View Full Profile
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
};

export default EnhancedResults;