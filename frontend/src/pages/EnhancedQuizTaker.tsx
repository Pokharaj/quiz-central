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
  const progress = Math.round(((session.currentQuestionIndex + 1) / quiz.questions.length) * 100);
  const timeStatus = getTimeStatus();
  const hasAnswer = session.answers[currentQuestion.id] !== undefined;

  return (
    <div className={cn(
      "min-h-screen bg-gradient-to-br from-dark-950 to-dark-900 relative",
      isFullscreen && "fixed inset-0 z-50"
    )}>
      {/* Quiz Content Wrapper - Apply blur only to this section when paused */}
      <div className={cn(
        "relative",
        isPaused && "filter blur-sm transition-all duration-300"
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
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
          {/* Mobile Layout - Stacked */}
          <div className="flex flex-col space-y-3 sm:hidden">
            {/* Title and Timer Row */}
            <div className="flex items-center justify-between">
              <Typography variant="h4" className="text-lg truncate flex-1 mr-4">
                {quiz.title}
              </Typography>
              {/* Timer - Compact for mobile */}
              <div className={cn(
                "flex items-center space-x-1 px-2 py-1 rounded-lg border text-sm",
                timeStatus.urgency === 'critical' && "bg-danger-500/20 border-danger-500 text-danger-400",
                timeStatus.urgency === 'warning' && "bg-warning-500/20 border-warning-500 text-warning-400",
                timeStatus.urgency === 'normal' && "bg-primary-500/20 border-primary-500 text-primary-400"
              )}>
                <Clock className="w-4 h-4" />
                <span className="font-mono font-semibold">
                  {formatTime(timeStatus.remaining)}
                </span>
              </div>
            </div>
            
            {/* Progress and Controls Row */}
            <div className="flex items-center justify-between">
              {quizSettings.showProgress && (
                <div className="flex-1 mr-4">
                  <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                    <span>Q{session.currentQuestionIndex + 1}/{quiz.questions.length}</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full bg-dark-700 rounded-full h-1.5">
                    <div 
                      className="bg-gradient-to-r from-primary-500 to-primary-400 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                      role="progressbar"
                      aria-valuenow={progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Quiz progress: ${progress}% complete`}
                    />
                  </div>
                </div>
              )}
              
              {/* Mobile Controls */}
              <div className="flex items-center space-x-1">
                {quizSettings.allowPause && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={togglePause}
                    className="p-2"
                    aria-label={isPaused ? "Resume quiz" : "Pause quiz"}
                  >
                    {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSettings(!showSettings)}
                  className="p-2"
                  aria-label="Quiz settings"
                >
                  <Settings className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleFullscreen}
                  className="p-2"
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                >
                  {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </div>
          
          {/* Desktop Layout - Horizontal */}
          <div className="hidden sm:flex items-center justify-between">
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
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-dark-700 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-primary-500 to-primary-400 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                        role="progressbar"
                        aria-valuenow={progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Quiz progress: ${progress}% complete`}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Timer - Desktop */}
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
                    <span className="hidden lg:inline">{isPaused ? 'Resume' : 'Pause'}</span>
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
        className="flex-1 p-3 sm:p-4 md:p-8"
        role="main"
        aria-label="Quiz questions"
      >
        <div className="max-w-4xl mx-auto">
          {/* Question card */}
          <Card className="mb-6 sm:mb-8">
            <div 
              ref={questionRef}
              tabIndex={-1}
              className="p-4 sm:p-6 md:p-8 focus:outline-none"
              role="group"
              aria-labelledby="current-question"
            >
              <div className="mb-4 sm:mb-6">
                <Typography 
                  id="current-question"
                  variant="h3" 
                  className="text-lg sm:text-xl md:text-2xl leading-relaxed"
                  style={{ fontSize: accessibilitySettings ? `${1.5 * accessibilityService.getFontSizeMultiplier()}rem` : undefined }}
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
                className="space-y-3 sm:space-y-4"
                role="radiogroup"
                aria-labelledby="current-question"
              >
                {currentQuestion.options.map((option, index) => (
                  <label
                    key={index}
                    className={cn(
                      "flex items-start space-x-3 sm:space-x-4 p-3 sm:p-4 border-2 rounded-xl cursor-pointer transition-all duration-200",
                      "hover:bg-primary-500/10 hover:border-primary-500/50",
                      "focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-offset-2 focus-within:ring-offset-dark-950",
                      "min-h-[60px] sm:min-h-[64px]", // Touch-friendly minimum height
                      "active:bg-primary-500/5", // Touch feedback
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
                      className="w-5 h-5 text-primary-500 border-2 border-gray-400 focus:ring-2 focus:ring-primary-500 mt-1 flex-shrink-0"
                      aria-describedby={`option-${index}-label`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start space-x-3">
                        <span className={cn(
                          "inline-flex items-center justify-center w-7 h-7 sm:w-6 sm:h-6 rounded-full border text-sm font-semibold transition-colors flex-shrink-0 mt-0.5",
                          session.answers[currentQuestion.id] === index 
                            ? "bg-primary-500 text-white border-primary-500"
                            : "border-gray-400 text-gray-400 group-hover:border-primary-400 group-hover:text-primary-400"
                        )}>
                          {String.fromCharCode(65 + index)}
                        </span>
                        <Typography 
                          id={`option-${index}-label`}
                          variant="body"
                          className="leading-relaxed text-sm sm:text-base flex-1"
                          style={{ fontSize: accessibilitySettings ? `${1 * accessibilityService.getFontSizeMultiplier()}rem` : undefined }}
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
          {/* Mobile Navigation - Fixed Bottom */}
          <div className="fixed bottom-0 left-0 right-0 bg-dark-900/95 backdrop-blur-xl border-t border-dark-700 p-4 sm:hidden z-30">
            <div className="flex space-x-3 max-w-4xl mx-auto">
              <Button
                variant="outline"
                size="md"
                onClick={handlePrevious}
                disabled={session.currentQuestionIndex === 0}
                leftIcon={<SkipForward className="w-4 h-4 rotate-180" />}
                className="flex-1 min-h-[48px]"
              >
                Previous
              </Button>

              {session.currentQuestionIndex === quiz.questions.length - 1 ? (
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleSubmitQuiz}
                  disabled={isSubmitting || !hasAnswer}
                  loading={isSubmitting}
                  leftIcon={<Target className="w-4 h-4" />}
                  className="flex-1 min-h-[48px]"
                >
                  {isSubmitting ? 'Submitting...' : 'Complete'}
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleNext}
                  disabled={!hasAnswer}
                  rightIcon={<SkipForward className="w-4 h-4" />}
                  className="flex-1 min-h-[48px]"
                >
                  Next
                </Button>
              )}
            </div>
            {!hasAnswer && (
              <Typography variant="caption" color="warning" className="block text-center mt-2 text-xs">
                Please select an answer to continue
              </Typography>
            )}
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden sm:flex items-center justify-between">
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
              <Typography variant="caption" color="muted" className="hidden lg:block">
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
          
          {/* Mobile bottom spacing */}
          <div className="h-20 sm:hidden"></div>
        </div>
      </main>
      </div>
      {/* End Quiz Content Wrapper */}

      {/* Pause Overlay - Outside of blurred content */}
      {isPaused && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <Card className="p-6 sm:p-8 text-center max-w-md mx-4 shadow-2xl border border-primary-500/20">
            <div className="mb-6">
              <div className="w-20 h-20 mx-auto mb-4 bg-primary-500/20 rounded-full flex items-center justify-center">
                <Pause className="w-10 h-10 text-primary-400" />
              </div>
            </div>
            <Typography variant="h3" className="mb-4 text-white">
              Quiz Paused
            </Typography>
            <Typography variant="body" color="muted" className="mb-8 text-gray-300">
              Your progress has been saved. Take a moment to rest, then click resume when you're ready to continue.
            </Typography>
            <div className="space-y-3">
              <Button 
                variant="primary" 
                size="lg" 
                onClick={togglePause}
                className="w-full min-h-[48px] font-semibold"
                leftIcon={<Play className="w-5 h-5" />}
              >
                Resume Quiz
              </Button>
              <Typography variant="caption" color="muted" className="block text-center text-xs">
                Press Space to resume quickly
              </Typography>
            </div>
          </Card>
        </div>
      )}

      {/* Settings panel */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-dark-800 border-b border-dark-700 p-6 pb-4">
              <div className="flex items-center justify-between">
                <Typography variant="h4" className="text-white">
                  Quiz Settings
                </Typography>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSettings(false)}
                  className="p-2 hover:bg-dark-700 rounded-lg transition-colors"
                  aria-label="Close settings"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 pt-4">
              {/* General Settings Section */}
              <div className="space-y-6">
                <div className="space-y-4">
                  {/* Sound effects */}
                  <SettingsRow
                    label="Sound Effects"
                    description="Audio feedback for interactions"
                    control={
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setQuizSettings(prev => ({ ...prev, soundEffects: !prev.soundEffects }))}
                        className={`p-2 rounded-lg transition-all duration-200 ${
                          quizSettings.soundEffects 
                            ? 'bg-primary-500/20 text-primary-400 hover:bg-primary-500/30' 
                            : 'bg-dark-700 text-gray-400 hover:bg-dark-600'
                        }`}
                        aria-label={`Sound effects ${quizSettings.soundEffects ? 'enabled' : 'disabled'}`}
                      >
                        {quizSettings.soundEffects ? 
                          <Volume2 className="w-5 h-5" /> : 
                          <VolumeX className="w-5 h-5" />
                        }
                      </Button>
                    }
                  />

                  {/* Auto advance */}
                  <SettingsRow
                    label="Auto Advance"
                    description="Move to next question automatically"
                    control={
                      <ToggleSwitch
                        checked={quizSettings.autoAdvance}
                        onChange={(checked) => setQuizSettings(prev => ({ ...prev, autoAdvance: checked }))}
                        aria-label="Auto advance toggle"
                      />
                    }
                  />

                  {/* Timer warnings */}
                  <SettingsRow
                    label="Timer Warnings"
                    description="Audio alerts for time remaining"
                    control={
                      <ToggleSwitch
                        checked={quizSettings.timerWarnings}
                        onChange={(checked) => setQuizSettings(prev => ({ ...prev, timerWarnings: checked }))}
                        aria-label="Timer warnings toggle"
                      />
                    }
                  />

                  {/* Show hints */}
                  <SettingsRow
                    label="Show Hints"
                    description="Display helpful hints for questions"
                    control={
                      <ToggleSwitch
                        checked={quizSettings.showHints}
                        onChange={(checked) => setQuizSettings(prev => ({ ...prev, showHints: checked }))}
                        aria-label="Show hints toggle"
                      />
                    }
                  />
                </div>

                {/* Accessibility Section */}
                {accessibilitySettings && (
                  <>
                    <SettingsSection title="Accessibility" />
                    <div className="space-y-4">
                      <SettingsRow
                        label="High Contrast"
                        description="Enhanced visual contrast for better readability"
                        control={
                          <ToggleSwitch
                            checked={accessibilitySettings.highContrast}
                            onChange={(checked) => {
                              const newSettings = { ...accessibilitySettings, highContrast: checked };
                              setAccessibilitySettings(newSettings);
                              accessibilityService.saveSettings(newSettings);
                            }}
                            aria-label="High contrast toggle"
                          />
                        }
                      />

                      <SettingsRow
                        label="Screen Reader Support"
                        description="Progress announcements and enhanced navigation"
                        control={
                          <ToggleSwitch
                            checked={accessibilitySettings.announceProgress}
                            onChange={(checked) => {
                              const newSettings = { ...accessibilitySettings, announceProgress: checked };
                              setAccessibilitySettings(newSettings);
                              accessibilityService.saveSettings(newSettings);
                            }}
                            aria-label="Screen reader support toggle"
                          />
                        }
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="mt-8 pt-6 border-t border-dark-700">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <Typography variant="caption" color="muted" className="text-center">
                    Settings are saved automatically
                  </Typography>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Reusable Components - Add these before the main component closing */}

      {/* Keyboard shortcuts help */}
      {!isPaused && (
        <div className="fixed bottom-4 right-4 z-30">
          <Card className="p-3 bg-dark-800/90 backdrop-blur-sm">
            <Typography variant="caption" color="muted">
              <strong>Shortcuts:</strong> F11 fullscreen • Space pause • ? hint • Ctrl+← / → navigate
            </Typography>
          </Card>
        </div>
      )}
    </div>
  );
};

// Reusable Settings Components
interface SettingsRowProps {
  label: string;
  description: string;
  control: React.ReactNode;
  className?: string;
}

const SettingsRow: React.FC<SettingsRowProps> = ({ label, description, control, className = '' }) => {
  return (
    <div className={`flex items-center justify-between gap-4 py-3 ${className}`}>
      <div className="flex-1 min-w-0">
        <div className="flex flex-col space-y-1">
          <Typography 
            variant="body-sm" 
            weight="medium" 
            className="text-white leading-tight"
          >
            {label}
          </Typography>
          <Typography 
            variant="caption" 
            color="muted" 
            className="text-gray-400 leading-tight pr-2"
          >
            {description}
          </Typography>
        </div>
      </div>
      <div className="flex-shrink-0 flex items-center">
        {control}
      </div>
    </div>
  );
};

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  'aria-label'?: string;
  className?: string;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ 
  checked, 
  onChange, 
  disabled = false, 
  'aria-label': ariaLabel,
  className = '' 
}) => {
  return (
    <button
      type="button"
      className={`
        relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ease-in-out
        focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-dark-800
        ${checked 
          ? 'bg-primary-500 hover:bg-primary-600' 
          : 'bg-dark-600 hover:bg-dark-500'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      onClick={() => !disabled && onChange(!checked)}
      aria-pressed={checked}
      aria-label={ariaLabel}
      disabled={disabled}
    >
      <span
        className={`
          inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ease-in-out
          ${checked ? 'translate-x-6' : 'translate-x-1'}
        `}
      />
    </button>
  );
};

interface SettingsSectionProps {
  title: string;
  className?: string;
}

const SettingsSection: React.FC<SettingsSectionProps> = ({ title, className = '' }) => {
  return (
    <div className={`py-2 ${className}`}>
      <div className="flex items-center gap-3 mb-1">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-dark-600 to-transparent" />
        <Typography 
          variant="body-sm" 
          weight="medium" 
          className="text-primary-400 px-2 uppercase tracking-wide text-xs"
        >
          {title}
        </Typography>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-dark-600 to-transparent" />
      </div>
    </div>
  );
};

export default EnhancedQuizTaker;
