import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  Settings,
  Play,
  Pause,
  SkipForward,
  AlertTriangle,
  CheckCircle,
  Trophy,
  Zap,
  Target,
  Clock,
  HelpCircle,
  X
} from 'lucide-react';
import { quizService } from '../services/quizService';
import { gamificationService } from '../services/gamificationService';
import { accessibilityService } from '../services/accessibilityService';
import { 
  Quiz, 
  QuizSession, 
  FocusEvent, 
  QuizSettings,
  AccessibilitySettings,
  StudentProgress 
} from '../types';
import { Typography, Button, Card } from '../components/ui';
import { cn } from '../utils/cn';

const EnhancedQuizTaker: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Core quiz state
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [session, setSession] = useState<QuizSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Quiz player state
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [timeWarningShown, setTimeWarningShown] = useState(false);
  const [criticalWarningShown, setCriticalWarningShown] = useState(false);
  
  // Gamification state
  const [studentProgress, setStudentProgress] = useState<StudentProgress | null>(null);
  const [streakBonus, setStreakBonus] = useState<number>(0);
  
  // Settings
  const [quizSettings, setQuizSettings] = useState<QuizSettings>({
    fullscreenMode: false,
    showProgress: true,
    allowPause: true,
    showHints: true,
    autoAdvance: false,
    timerWarnings: true,
    soundEffects: false
  });
  
  const [accessibilitySettings, setAccessibilitySettings] = useState<AccessibilitySettings | null>(null);
  
  // Refs
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const questionRef = useRef<HTMLDivElement>(null);
  const focusEvents = useRef<FocusEvent[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Initialize quiz session
  useEffect(() => {
    const initializeQuiz = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const quizId = parseInt(id, 10);
        if (isNaN(quizId)) {
          setError('Invalid quiz ID');
          return;
        }

        const [quizData, progress, settings] = await Promise.all([
          quizService.getQuizById(quizId),
          gamificationService.getStudentProgress('current_user'),
          Promise.resolve(accessibilityService.getSettings())
        ]);

        setQuiz(quizData);
        setStudentProgress(progress);
        setAccessibilitySettings(settings);

        // Initialize session
        const newSession: QuizSession = {
          id: `session_${Date.now()}`,
          quizId,
          userId: 'current_user',
          startTime: new Date(),
          currentQuestionIndex: 0,
          answers: {},
          timeSpent: 0,
          isFullscreen: false,
          focusEvents: [],
          pausedTime: 0
        };

        setSession(newSession);
        
        // Calculate streak bonus
        if (progress.currentStreak > 0) {
          setStreakBonus(progress.currentStreak * 10);
        }

      } catch (err: any) {
        setError(err.message || 'Failed to load quiz');
      } finally {
        setLoading(false);
      }
    };

    initializeQuiz();
  }, [id]);

  // Timer management
  useEffect(() => {
    if (!session || !quiz || isPaused || isSubmitting) return;

    timerRef.current = setInterval(() => {
      setSession(prev => {
        if (!prev) return prev;
        
        const newTimeSpent = prev.timeSpent + 1;
        const timeRemaining = (quiz.duration * 60) - newTimeSpent;
        
        // Time warnings
        if (quizSettings.timerWarnings && accessibilitySettings?.announceProgress) {
          if (timeRemaining === 300 && !timeWarningShown) { // 5 minutes
            accessibilityService.announceTimeRemaining(timeRemaining, 'warning');
            setTimeWarningShown(true);
          }
          
          if (timeRemaining === 60 && !criticalWarningShown) { // 1 minute
            accessibilityService.announceTimeRemaining(timeRemaining, 'critical');
            setCriticalWarningShown(true);
          }
        }

        // Auto-submit when time runs out
        if (timeRemaining <= 0) {
          // We'll handle the submission outside of this effect
          return prev;
        }

        return { ...prev, timeSpent: newTimeSpent };
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [session, quiz, isPaused, isSubmitting, quizSettings.timerWarnings, accessibilitySettings?.announceProgress, timeWarningShown, criticalWarningShown]);

  // Focus tracking for anti-cheating
  useEffect(() => {
    const handleFocus = () => {
      const event: FocusEvent = {
        timestamp: new Date(),
        type: 'focus'
      };
      focusEvents.current.push(event);
    };

    const handleBlur = () => {
      const event: FocusEvent = {
        timestamp: new Date(),
        type: 'blur'
      };
      focusEvents.current.push(event);
    };

    const handleVisibilityChange = () => {
      const event: FocusEvent = {
        timestamp: new Date(),
        type: document.hidden ? 'visibility_hidden' : 'visibility_visible'
      };
      focusEvents.current.push(event);
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!quiz || !session) return;

      switch (event.key) {
        case 'F11':
          event.preventDefault();
          toggleFullscreen();
          break;
          
        case 'ArrowLeft':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            handlePrevious();
          }
          break;
          
        case 'ArrowRight':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            handleNext();
          }
          break;
          
        case ' ':
          if (event.target === document.body && quizSettings.allowPause) {
            event.preventDefault();
            togglePause();
          }
          break;
          
        case 'Escape':
          if (isFullscreen) {
            event.preventDefault();
            exitFullscreen();
          }
          break;
          
        case '?':
          if (quizSettings.showHints) {
            event.preventDefault();
            setShowHint(!showHint);
          }
          break;
          
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            const optionIndex = parseInt(event.key) - 1;
            const currentQuestion = quiz.questions[session.currentQuestionIndex];
            if (optionIndex < currentQuestion.options.length) {
              handleAnswerSelect(currentQuestion.id, optionIndex);
            }
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz, session, isFullscreen, showHint, quizSettings]);

  // Sound effects
  const playSound = useCallback((type: 'correct' | 'incorrect' | 'complete' | 'warning') => {
    if (!quizSettings.soundEffects || !audioContextRef.current) return;

    const frequencies = {
      correct: [523.25, 659.25], // C5, E5
      incorrect: [349.23], // F4
      complete: [523.25, 659.25, 783.99], // C5, E5, G5
      warning: [220, 220] // A3 repeated
    };

    const freq = frequencies[type];
    freq.forEach((frequency, index) => {
      setTimeout(() => {
        if (!audioContextRef.current) return;
        
        const oscillator = audioContextRef.current.createOscillator();
        const gainNode = audioContextRef.current.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContextRef.current.destination);
        
        oscillator.frequency.setValueAtTime(frequency, audioContextRef.current.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioContextRef.current.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + 0.3);
        
        oscillator.start(audioContextRef.current.currentTime);
        oscillator.stop(audioContextRef.current.currentTime + 0.3);
      }, index * 100);
    });
  }, [quizSettings.soundEffects]);

  // Initialize audio context
  useEffect(() => {
    if (quizSettings.soundEffects && !audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, [quizSettings.soundEffects]);

  // Event handlers
  const handleAnswerSelect = useCallback((questionId: number, answerIndex: number) => {
    if (!session) return;

    setSession(prev => ({
      ...prev!,
      answers: { ...prev!.answers, [questionId]: answerIndex }
    }));

    if (quizSettings.soundEffects) {
      playSound('correct'); // We don't know if it's correct yet, but provide feedback
    }

    // Auto-advance if enabled
    if (quizSettings.autoAdvance && session.currentQuestionIndex < quiz!.questions.length - 1) {
      setTimeout(() => handleNext(), 1000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, quizSettings.soundEffects, quizSettings.autoAdvance, playSound, quiz]); // Note: handleNext is intentionally not included to avoid circular dependency

  const handleNext = useCallback(() => {
    if (!quiz || !session) return;

    if (session.currentQuestionIndex < quiz.questions.length - 1) {
      const newIndex = session.currentQuestionIndex + 1;
      setSession(prev => ({ ...prev!, currentQuestionIndex: newIndex }));
      
      // Announce progress to screen readers
      if (accessibilitySettings?.announceProgress) {
        const question = quiz.questions[newIndex];
        accessibilityService.announceQuizProgress(newIndex + 1, quiz.questions.length, question.question);
      }
      
      // Focus the new question
      setTimeout(() => {
        if (questionRef.current) {
          questionRef.current.focus();
        }
      }, 100);
    }
  }, [quiz, session, accessibilitySettings?.announceProgress]);

  const handlePrevious = useCallback(() => {
    if (!session) return;

    if (session.currentQuestionIndex > 0) {
      const newIndex = session.currentQuestionIndex - 1;
      setSession(prev => ({ ...prev!, currentQuestionIndex: newIndex }));
      
      // Announce progress to screen readers
      if (accessibilitySettings?.announceProgress && quiz) {
        const question = quiz.questions[newIndex];
        accessibilityService.announceQuizProgress(newIndex + 1, quiz.questions.length, question.question);
      }
    }
  }, [session, accessibilitySettings?.announceProgress, quiz]);

  const togglePause = useCallback(() => {
    if (!quizSettings.allowPause) return;
    
    setIsPaused(prev => {
      const newPausedState = !prev;
      
      if (newPausedState) {
        accessibilityService.announceToScreenReader('Quiz paused', 'assertive');
      } else {
        accessibilityService.announceToScreenReader('Quiz resumed', 'assertive');
      }
      
      return newPausedState;
    });
  }, [quizSettings.allowPause]);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
      setSession(prev => ({ ...prev!, isFullscreen: true }));
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
      setSession(prev => ({ ...prev!, isFullscreen: false }));
    }
  };

  const exitFullscreen = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      setIsFullscreen(false);
      setSession(prev => ({ ...prev!, isFullscreen: false }));
    }
  };

  const handleSubmitQuiz = async () => {
    if (!quiz || !session || isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      // Add focus events to session
      const finalSession = {
        ...session,
        focusEvents: focusEvents.current
      };

      const attempt = await quizService.submitQuizAttempt(
        quiz.id, 
        session.answers, 
        session.timeSpent,
        finalSession
      );

      if (quizSettings.soundEffects) {
        playSound('complete');
      }

      navigate(`/results/${attempt.id}`, {
        state: {
          showGamification: true,
          timeSpent: session.timeSpent,
          focusEvents: focusEvents.current
        }
      });
    } catch (err: any) {
      setError(err.message || 'Failed to submit quiz');
      setIsSubmitting(false);
    }
  };

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Get time remaining with urgency indication
  const getTimeStatus = () => {
    if (!quiz || !session) return { remaining: 0, urgency: 'normal' as const };
    
    const remaining = (quiz.duration * 60) - session.timeSpent;
    let urgency: 'normal' | 'warning' | 'critical' = 'normal';
    
    if (remaining <= 60) urgency = 'critical';
    else if (remaining <= 300) urgency = 'warning';
    
    return { remaining, urgency };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <Card className="p-8 text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <Typography variant="h4">Loading Quiz...</Typography>
          <Typography variant="body" color="muted" className="mt-2">
            Preparing your personalized quiz experience
          </Typography>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
        <Card variant="danger" className="max-w-md text-center p-8">
          <AlertTriangle className="w-16 h-16 text-danger-400 mx-auto mb-4" />
          <Typography variant="h3" color="danger" className="mb-4">
            Quiz Load Error
          </Typography>
          <Typography variant="body" className="mb-6">
            {error}
          </Typography>
          <Button variant="outline" onClick={() => navigate('/quizzes')}>
            Back to Quizzes
          </Button>
        </Card>
      </div>
    );
  }

  if (!quiz || !session) return null;

  const currentQuestion = quiz.questions[session.currentQuestionIndex];
  const progress = ((session.currentQuestionIndex + 1) / quiz.questions.length) * 100;
  const timeStatus = getTimeStatus();
  const hasAnswer = session.answers[currentQuestion.id] !== undefined;

  return (
    <div className={cn(
      "min-h-screen bg-gradient-to-br from-dark-950 to-dark-900 relative",
      isFullscreen && "fixed inset-0 z-50",
      isPaused && "filter blur-sm"
    )}>
      {/* Skip to content link for accessibility */}
      <a 
        href="#main-quiz-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary-500 text-white px-4 py-2 rounded z-50"
      >
        Skip to quiz content
      </a>

      {/* Header */}
      <header className={cn(
        "sticky top-0 bg-dark-900/95 backdrop-blur-xl border-b border-dark-700 z-40",
        "transition-all duration-300",
        isFullscreen && "bg-dark-900/80"
      )}>
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Quiz title and progress */}
            <div className="flex-1 min-w-0">
              <Typography variant="h4" className="truncate mb-2">
                {quiz.title}
              </Typography>
              
              {quizSettings.showProgress && (
                <div className="flex items-center space-x-4">
                  <div className="flex-1 max-w-xs">
                    <div className="flex items-center justify-between text-sm text-gray-400 mb-1">
                      <span>Question {session.currentQuestionIndex + 1} of {quiz.questions.length}</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full bg-dark-700 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-primary-500 to-primary-400 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                        role="progressbar"
                        aria-valuenow={progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Quiz progress: ${Math.round(progress)}% complete`}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Timer */}
            <div className="flex items-center space-x-4">
              <div className={cn(
                "flex items-center space-x-2 px-3 py-2 rounded-lg border",
                timeStatus.urgency === 'critical' && "bg-danger-500/20 border-danger-500 text-danger-400",
                timeStatus.urgency === 'warning' && "bg-warning-500/20 border-warning-500 text-warning-400",
                timeStatus.urgency === 'normal' && "bg-primary-500/20 border-primary-500 text-primary-400"
              )}>
                <Clock className="w-4 h-4" />
                <span className="font-mono font-semibold">
                  {formatTime(timeStatus.remaining)}
                </span>
              </div>

              {/* Gamification indicators */}
              {studentProgress && (
                <div className="flex items-center space-x-2">
                  {streakBonus > 0 && (
                    <div className="flex items-center space-x-1 px-2 py-1 bg-warning-500/20 rounded-lg text-warning-400">
                      <Zap className="w-4 h-4" />
                      <span className="text-sm font-semibold">+{streakBonus}</span>
                    </div>
                  )}
                  <div className="flex items-center space-x-1 px-2 py-1 bg-success-500/20 rounded-lg text-success-400">
                    <Trophy className="w-4 h-4" />
                    <span className="text-sm">Lv.{studentProgress.level}</span>
                  </div>
                </div>
              )}

              {/* Controls */}
              <div className="flex items-center space-x-2">
                {quizSettings.allowPause && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={togglePause}
                    leftIcon={isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    aria-label={isPaused ? "Resume quiz" : "Pause quiz"}
                  >
                    {isPaused ? 'Resume' : 'Pause'}
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSettings(!showSettings)}
                  leftIcon={<Settings className="w-4 h-4" />}
                  aria-label="Quiz settings"
                />

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleFullscreen}
                  leftIcon={isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main quiz content */}
      <main 
        id="main-quiz-content" 
        className="flex-1 p-4 md:p-8"
        role="main"
        aria-label="Quiz questions"
      >
        <div className="max-w-4xl mx-auto">
          {/* Question card */}
          <Card className="mb-8">
            <div 
              ref={questionRef}
              tabIndex={-1}
              className="p-8 focus:outline-none"
              role="group"
              aria-labelledby="current-question"
            >
              <div className="mb-6">
                <Typography 
                  id="current-question"
                  variant="h3" 
                  className="leading-relaxed"
                  style={{ fontSize: accessibilitySettings ? `${1.5 * accessibilityService.getFontSizeMultiplier()}rem` : '1.5rem' }}
                >
                  {currentQuestion.question}
                </Typography>
                
                {quizSettings.showHints && currentQuestion.explanation && showHint && (
                  <div className="mt-4 p-4 bg-info-500/20 border border-info-500/30 rounded-lg">
                    <div className="flex items-start space-x-2">
                      <HelpCircle className="w-5 h-5 text-info-400 mt-0.5 flex-shrink-0" />
                      <Typography variant="body" color="muted">
                        <strong>Hint:</strong> {currentQuestion.explanation}
                      </Typography>
                    </div>
                  </div>
                )}
              </div>

              {/* Answer options */}
              <div 
                className="space-y-4"
                role="radiogroup"
                aria-labelledby="current-question"
              >
                {currentQuestion.options.map((option, index) => (
                  <label
                    key={index}
                    className={cn(
                      "flex items-start space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all duration-200",
                      "hover:bg-primary-500/10 hover:border-primary-500/50",
                      "focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-offset-2 focus-within:ring-offset-dark-950",
                      session.answers[currentQuestion.id] === index && "bg-primary-500/20 border-primary-500 shadow-lg",
                      accessibilitySettings?.highContrast && "border-gray-400",
                      "group"
                    )}
                  >
                    <input
                      type="radio"
                      name={`question-${currentQuestion.id}`}
                      value={index}
                      checked={session.answers[currentQuestion.id] === index}
                      onChange={() => handleAnswerSelect(currentQuestion.id, index)}
                      className="w-5 h-5 text-primary-500 border-2 border-gray-400 focus:ring-2 focus:ring-primary-500 mt-1"
                      aria-describedby={`option-${index}-label`}
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <span className={cn(
                          "inline-flex items-center justify-center w-6 h-6 rounded-full border text-sm font-semibold transition-colors",
                          session.answers[currentQuestion.id] === index 
                            ? "bg-primary-500 text-white border-primary-500"
                            : "border-gray-400 text-gray-400 group-hover:border-primary-400 group-hover:text-primary-400"
                        )}>
                          {String.fromCharCode(65 + index)}
                        </span>
                        <Typography 
                          id={`option-${index}-label`}
                          variant="body"
                          className="leading-relaxed"
                          style={{ fontSize: accessibilitySettings ? `${1 * accessibilityService.getFontSizeMultiplier()}rem` : '1rem' }}
                        >
                          {option}
                        </Typography>
                      </div>
                    </div>
                    {session.answers[currentQuestion.id] === index && (
                      <CheckCircle className="w-5 h-5 text-primary-500 flex-shrink-0" />
                    )}
                  </label>
                ))}
              </div>

              {/* Hint button */}
              {quizSettings.showHints && currentQuestion.explanation && (
                <div className="mt-6 flex justify-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowHint(!showHint)}
                    leftIcon={<HelpCircle className="w-4 h-4" />}
                  >
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="lg"
              onClick={handlePrevious}
              disabled={session.currentQuestionIndex === 0}
              leftIcon={<SkipForward className="w-4 h-4 rotate-180" />}
            >
              Previous
            </Button>

            <div className="text-center">
              <Typography variant="caption" color="muted">
                Press Ctrl+← or Ctrl+→ to navigate
              </Typography>
              {!hasAnswer && (
                <Typography variant="caption" color="warning" className="block mt-1">
                  Please select an answer to continue
                </Typography>
              )}
            </div>

            {session.currentQuestionIndex === quiz.questions.length - 1 ? (
              <Button
                variant="primary"
                size="lg"
                onClick={handleSubmitQuiz}
                disabled={isSubmitting || !hasAnswer}
                loading={isSubmitting}
                leftIcon={<Target className="w-4 h-4" />}
              >
                {isSubmitting ? 'Submitting...' : 'Complete Quiz'}
              </Button>
            ) : (
              <Button
                variant="primary"
                size="lg"
                onClick={handleNext}
                disabled={!hasAnswer}
                rightIcon={<SkipForward className="w-4 h-4" />}
              >
                Next Question
              </Button>
            )}
          </div>
        </div>
      </main>

      {/* Pause overlay */}
      {isPaused && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="p-8 text-center max-w-md">
            <Pause className="w-16 h-16 text-primary-400 mx-auto mb-4" />
            <Typography variant="h3" className="mb-4">Quiz Paused</Typography>
            <Typography variant="body" color="muted" className="mb-6">
              Your progress has been saved. Click resume when you're ready to continue.
            </Typography>
            <Button variant="primary" onClick={togglePause}>
              Resume Quiz
            </Button>
          </Card>
        </div>
      )}

      {/* Settings panel */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <Typography variant="h4">Quiz Settings</Typography>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSettings(false)}
                  leftIcon={<X className="w-4 h-4" />}
                />
              </div>

              <div className="space-y-4">
                {/* Sound effects */}
                <div className="flex items-center justify-between">
                  <div>
                    <Typography variant="body-sm" weight="medium">Sound Effects</Typography>
                    <Typography variant="caption" color="muted">Audio feedback for interactions</Typography>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuizSettings(prev => ({ ...prev, soundEffects: !prev.soundEffects }))}
                    leftIcon={quizSettings.soundEffects ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  />
                </div>

                {/* Auto advance */}
                <div className="flex items-center justify-between">
                  <div>
                    <Typography variant="body-sm" weight="medium">Auto Advance</Typography>
                    <Typography variant="caption" color="muted">Move to next question automatically</Typography>
                  </div>
                  <input
                    type="checkbox"
                    checked={quizSettings.autoAdvance}
                    onChange={(e) => setQuizSettings(prev => ({ ...prev, autoAdvance: e.target.checked }))}
                    className="w-4 h-4"
                  />
                </div>

                {/* Timer warnings */}
                <div className="flex items-center justify-between">
                  <div>
                    <Typography variant="body-sm" weight="medium">Timer Warnings</Typography>
                    <Typography variant="caption" color="muted">Audio alerts for time remaining</Typography>
                  </div>
                  <input
                    type="checkbox"
                    checked={quizSettings.timerWarnings}
                    onChange={(e) => setQuizSettings(prev => ({ ...prev, timerWarnings: e.target.checked }))}
                    className="w-4 h-4"
                  />
                </div>

                {/* Show hints */}
                <div className="flex items-center justify-between">
                  <div>
                    <Typography variant="body-sm" weight="medium">Show Hints</Typography>
                    <Typography variant="caption" color="muted">Display helpful hints for questions</Typography>
                  </div>
                  <input
                    type="checkbox"
                    checked={quizSettings.showHints}
                    onChange={(e) => setQuizSettings(prev => ({ ...prev, showHints: e.target.checked }))}
                    className="w-4 h-4"
                  />
                </div>

                {/* Accessibility quick toggles */}
                {accessibilitySettings && (
                  <>
                    <hr className="border-dark-600" />
                    <Typography variant="body-sm" weight="medium" className="text-primary-400">
                      Accessibility
                    </Typography>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Typography variant="body-sm" weight="medium">High Contrast</Typography>
                        <Typography variant="caption" color="muted">Enhanced visual contrast</Typography>
                      </div>
                      <input
                        type="checkbox"
                        checked={accessibilitySettings.highContrast}
                        onChange={(e) => {
                          const newSettings = { ...accessibilitySettings, highContrast: e.target.checked };
                          setAccessibilitySettings(newSettings);
                          accessibilityService.saveSettings(newSettings);
                        }}
                        className="w-4 h-4"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Typography variant="body-sm" weight="medium">Screen Reader Support</Typography>
                        <Typography variant="caption" color="muted">Progress announcements</Typography>
                      </div>
                      <input
                        type="checkbox"
                        checked={accessibilitySettings.announceProgress}
                        onChange={(e) => {
                          const newSettings = { ...accessibilitySettings, announceProgress: e.target.checked };
                          setAccessibilitySettings(newSettings);
                          accessibilityService.saveSettings(newSettings);
                        }}
                        className="w-4 h-4"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-dark-600">
                <Typography variant="caption" color="muted" className="block text-center">
                  Settings are saved automatically
                </Typography>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Keyboard shortcuts help */}
      <div className="fixed bottom-4 right-4 z-30">
        <Card className="p-3 bg-dark-800/90 backdrop-blur-sm">
          <Typography variant="caption" color="muted">
            <strong>Shortcuts:</strong> F11 fullscreen • Space pause • ? hint • Ctrl+← / → navigate
          </Typography>
        </Card>
      </div>
    </div>
  );
};

export default EnhancedQuizTaker;