import React, { useState, useEffect, useRef } from 'react';
import { cn } from '../../utils/cn';
import { 
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  TrophyIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import { CheckIcon } from '@heroicons/react/24/solid';
import { Button } from './Button';
import { ProgressBar, ProgressCircle } from './DataDisplay';

// Quiz Timer Component
interface QuizTimerProps {
  totalTime: number; // in seconds
  onTimeUp: () => void;
  onTimeUpdate?: (remainingTime: number) => void;
  isRunning?: boolean;
  showProgress?: boolean;
  variant?: 'default' | 'minimal' | 'circular';
  warningThreshold?: number; // seconds when to show warning
  className?: string;
}

export const QuizTimer: React.FC<QuizTimerProps> = ({
  totalTime,
  onTimeUp,
  onTimeUpdate,
  isRunning = true,
  showProgress = true,
  variant = 'default',
  warningThreshold = 60,
  className
}) => {
  const [remainingTime, setRemainingTime] = useState(totalTime);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning && remainingTime > 0) {
      intervalRef.current = setInterval(() => {
        setRemainingTime(prev => {
          const newTime = Math.max(0, prev - 1);
          onTimeUpdate?.(newTime);
          
          if (newTime === 0) {
            onTimeUp();
          }
          
          return newTime;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, remainingTime, onTimeUp, onTimeUpdate]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const isWarning = remainingTime <= warningThreshold && remainingTime > 0;
  const isExpired = remainingTime === 0;
  const progress = ((totalTime - remainingTime) / totalTime) * 100;

  if (variant === 'minimal') {
    return (
      <div className={cn('flex items-center space-x-2', className)}>
        <ClockIcon className={cn(
          'w-4 h-4',
          isExpired ? 'text-danger-500' : isWarning ? 'text-warning-500' : 'text-gray-400'
        )} />
        <span className={cn(
          'font-mono text-sm',
          isExpired ? 'text-danger-500' : isWarning ? 'text-warning-500' : 'text-gray-300'
        )}>
          {formatTime(remainingTime)}
        </span>
      </div>
    );
  }

  if (variant === 'circular') {
    return (
      <div className={cn('text-center', className)}>
        <ProgressCircle
          value={progress}
          size={100}
          variant={isExpired ? 'danger' : isWarning ? 'warning' : 'default'}
          showValue={false}
        />
        <div className="mt-2">
          <span className={cn(
            'font-mono text-lg font-bold',
            isExpired ? 'text-danger-500' : isWarning ? 'text-warning-500' : 'text-gray-100'
          )}>
            {formatTime(remainingTime)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      'bg-dark-800 rounded-lg p-4 border transition-colors',
      isExpired ? 'border-danger-500 bg-danger-500/10' : 
      isWarning ? 'border-warning-500 bg-warning-500/10' : 'border-dark-700',
      className
    )}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <ClockIcon className={cn(
            'w-5 h-5',
            isExpired ? 'text-danger-500' : isWarning ? 'text-warning-500' : 'text-primary-500'
          )} />
          <span className="text-gray-300 font-medium">Time Remaining</span>
        </div>
        
        <span className={cn(
          'font-mono text-xl font-bold',
          isExpired ? 'text-danger-500' : isWarning ? 'text-warning-500' : 'text-gray-100'
        )}>
          {formatTime(remainingTime)}
        </span>
      </div>
      
      {showProgress && (
        <ProgressBar
          value={progress}
          variant={isExpired ? 'danger' : isWarning ? 'warning' : 'default'}
          size="sm"
        />
      )}
      
      {isWarning && !isExpired && (
        <p className="text-warning-400 text-sm mt-2">
          ⚠️ Less than {Math.ceil(warningThreshold / 60)} minute(s) remaining!
        </p>
      )}
      
      {isExpired && (
        <p className="text-danger-400 text-sm mt-2">
          ⏰ Time's up!
        </p>
      )}
    </div>
  );
};

// Question Display Component
interface QuestionDisplayProps {
  question: {
    id: string;
    text: string;
    type: 'multiple-choice' | 'true-false' | 'text' | 'code';
    options?: string[];
    correctAnswer?: number | string;
    explanation?: string;
    points?: number;
    difficulty?: 'easy' | 'medium' | 'hard';
  };
  questionNumber: number;
  totalQuestions: number;
  selectedAnswer?: number | string;
  onAnswerChange: (answer: number | string) => void;
  showExplanation?: boolean;
  disabled?: boolean;
  className?: string;
}

export const QuestionDisplay: React.FC<QuestionDisplayProps> = ({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  onAnswerChange,
  showExplanation = false,
  disabled = false,
  className
}) => {
  const difficultyColors = {
    easy: 'text-success-500 bg-success-500/10',
    medium: 'text-warning-500 bg-warning-500/10',
    hard: 'text-danger-500 bg-danger-500/10'
  };

  const renderMultipleChoice = () => (
    <div className="space-y-3">
      {question.options?.map((option, index) => {
        const isSelected = selectedAnswer === index;
        const isCorrect = showExplanation && question.correctAnswer === index;
        const isWrong = showExplanation && isSelected && question.correctAnswer !== index;

        return (
          <button
            key={index}
            onClick={() => !disabled && onAnswerChange(index)}
            disabled={disabled}
            className={cn(
              'w-full p-4 rounded-lg border-2 text-left transition-all duration-200',
              'hover:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20',
              isSelected && !showExplanation && 'border-primary-500 bg-primary-500/10',
              isCorrect && 'border-success-500 bg-success-500/10',
              isWrong && 'border-danger-500 bg-danger-500/10',
              !isSelected && !showExplanation && 'border-dark-600 hover:bg-dark-800',
              disabled && 'cursor-not-allowed opacity-75'
            )}
          >
            <div className="flex items-center space-x-3">
              <div className={cn(
                'w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0',
                isSelected && !showExplanation && 'border-primary-500 bg-primary-500',
                isCorrect && 'border-success-500 bg-success-500',
                isWrong && 'border-danger-500 bg-danger-500',
                !isSelected && !showExplanation && 'border-gray-600'
              )}>
                {(isSelected || isCorrect) && (
                  <CheckIcon className="w-3 h-3 text-white" />
                )}
                {isWrong && (
                  <XCircleIcon className="w-3 h-3 text-white" />
                )}
              </div>
              
              <span className="flex-1 text-gray-100">{option}</span>
              
              {showExplanation && isCorrect && (
                <CheckCircleIcon className="w-5 h-5 text-success-500" />
              )}
              {showExplanation && isWrong && (
                <XCircleIcon className="w-5 h-5 text-danger-500" />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );

  const renderTrueFalse = () => (
    <div className="space-y-3">
      {['True', 'False'].map((option, index) => {
        const isSelected = selectedAnswer === index;
        const isCorrect = showExplanation && question.correctAnswer === index;
        const isWrong = showExplanation && isSelected && question.correctAnswer !== index;

        return (
          <button
            key={index}
            onClick={() => !disabled && onAnswerChange(index)}
            disabled={disabled}
            className={cn(
              'w-full p-4 rounded-lg border-2 text-left transition-all duration-200 text-center',
              'hover:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20',
              isSelected && !showExplanation && 'border-primary-500 bg-primary-500/10',
              isCorrect && 'border-success-500 bg-success-500/10',
              isWrong && 'border-danger-500 bg-danger-500/10',
              !isSelected && !showExplanation && 'border-dark-600 hover:bg-dark-800'
            )}
          >
            <div className="flex items-center justify-center space-x-3">
              <span className="text-lg font-semibold text-gray-100">{option}</span>
              {showExplanation && isCorrect && (
                <CheckCircleIcon className="w-5 h-5 text-success-500" />
              )}
              {showExplanation && isWrong && (
                <XCircleIcon className="w-5 h-5 text-danger-500" />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );

  const renderTextInput = () => (
    <textarea
      value={selectedAnswer as string || ''}
      onChange={(e) => onAnswerChange(e.target.value)}
      placeholder="Enter your answer here..."
      disabled={disabled}
      className={cn(
        'w-full p-4 rounded-lg border-2 bg-dark-800 text-gray-100',
        'focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500',
        'border-dark-600 hover:border-primary-500 transition-colors',
        'resize-none',
        disabled && 'cursor-not-allowed opacity-75'
      )}
      rows={4}
    />
  );

  const renderCodeInput = () => (
    <div className="space-y-2">
      <div className="text-sm text-gray-400 font-mono">{/* Enter your code solution: */}</div>
      <textarea
        value={selectedAnswer as string || ''}
        onChange={(e) => onAnswerChange(e.target.value)}
        placeholder="// Write your code here..."
        disabled={disabled}
        className={cn(
          'w-full p-4 rounded-lg border-2 bg-dark-900 text-gray-100 font-mono text-sm',
          'focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500',
          'border-dark-600 hover:border-primary-500 transition-colors',
          'resize-none',
          disabled && 'cursor-not-allowed opacity-75'
        )}
        rows={8}
      />
    </div>
  );

  return (
    <div className={cn('space-y-6', className)}>
      {/* Question Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span className="text-primary-400 font-medium">
            Question {questionNumber} of {totalQuestions}
          </span>
          
          {question.difficulty && (
            <span className={cn(
              'px-2 py-1 rounded-full text-xs font-medium capitalize',
              difficultyColors[question.difficulty]
            )}>
              {question.difficulty}
            </span>
          )}
          
          {question.points && (
            <span className="text-gray-400 text-sm">
              {question.points} {question.points === 1 ? 'point' : 'points'}
            </span>
          )}
        </div>

        <ProgressBar
          value={(questionNumber / totalQuestions) * 100}
          className="w-24"
          size="sm"
          showValue={false}
        />
      </div>

      {/* Question Text */}
      <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
        <h2 className="text-xl font-medium text-gray-100 leading-relaxed">
          {question.text}
        </h2>
      </div>

      {/* Answer Options */}
      <div>
        {question.type === 'multiple-choice' && renderMultipleChoice()}
        {question.type === 'true-false' && renderTrueFalse()}
        {question.type === 'text' && renderTextInput()}
        {question.type === 'code' && renderCodeInput()}
      </div>

      {/* Explanation */}
      {showExplanation && question.explanation && (
        <div className="bg-primary-500/10 border border-primary-500/30 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <ExclamationTriangleIcon className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-primary-300 mb-2">Explanation</h4>
              <p className="text-primary-100 text-sm leading-relaxed">
                {question.explanation}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Quiz Navigation Component
interface QuizNavigationProps {
  currentQuestion: number;
  totalQuestions: number;
  onPrevious?: () => void;
  onNext?: () => void;
  onQuestionJump?: (questionNumber: number) => void;
  answeredQuestions?: Set<number>;
  flaggedQuestions?: Set<number>;
  canGoPrevious?: boolean;
  canGoNext?: boolean;
  showQuestionMap?: boolean;
  className?: string;
}

export const QuizNavigation: React.FC<QuizNavigationProps> = ({
  currentQuestion,
  totalQuestions,
  onPrevious,
  onNext,
  onQuestionJump,
  answeredQuestions = new Set(),
  flaggedQuestions = new Set(),
  canGoPrevious = true,
  canGoNext = true,
  showQuestionMap = true,
  className
}) => {
  const [showMap, setShowMap] = useState(false);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Main Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          onClick={onPrevious}
          disabled={!canGoPrevious || currentQuestion === 1}
          leftIcon={<ChevronLeftIcon className="w-4 h-4" />}
        >
          Previous
        </Button>

        <div className="text-center">
          <span className="text-gray-300 font-medium">
            {currentQuestion} of {totalQuestions}
          </span>
          {showQuestionMap && (
            <button
              onClick={() => setShowMap(!showMap)}
              className="block mt-1 text-xs text-primary-400 hover:text-primary-300 transition-colors"
            >
              {showMap ? 'Hide' : 'Show'} Question Map
            </button>
          )}
        </div>

        <Button
          variant="primary"
          onClick={onNext}
          disabled={!canGoNext || currentQuestion === totalQuestions}
          rightIcon={<ChevronRightIcon className="w-4 h-4" />}
        >
          {currentQuestion === totalQuestions ? 'Finish' : 'Next'}
        </Button>
      </div>

      {/* Question Map */}
      {showMap && showQuestionMap && (
        <div className="bg-dark-800 rounded-lg p-4 border border-dark-700">
          <h4 className="font-medium text-gray-300 mb-3">Question Map</h4>
          <div className="grid grid-cols-10 gap-2">
            {Array.from({ length: totalQuestions }, (_, i) => i + 1).map(questionNum => {
              const isAnswered = answeredQuestions.has(questionNum);
              const isFlagged = flaggedQuestions.has(questionNum);
              const isCurrent = questionNum === currentQuestion;

              return (
                <button
                  key={questionNum}
                  onClick={() => onQuestionJump?.(questionNum)}
                  className={cn(
                    'w-8 h-8 rounded text-xs font-medium transition-all duration-200 relative',
                    'hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary-500/20',
                    isCurrent && 'ring-2 ring-primary-400',
                    isAnswered ? 'bg-success-500 text-white' : 'bg-dark-700 text-gray-300 hover:bg-dark-600',
                    isFlagged && 'ring-2 ring-warning-400'
                  )}
                >
                  {questionNum}
                  {isFlagged && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-warning-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
          
          <div className="flex items-center space-x-4 mt-4 text-xs">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-success-500 rounded" />
              <span className="text-gray-400">Answered</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-dark-700 rounded" />
              <span className="text-gray-400">Unanswered</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-dark-700 rounded relative">
                <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-warning-500 rounded-full" />
              </div>
              <span className="text-gray-400">Flagged</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Quiz Results Component
interface QuizResultsProps {
  score: number;
  totalQuestions: number;
  percentage: number;
  timeTaken: number; // in seconds
  passingScore?: number;
  results: Array<{
    questionId: string;
    correct: boolean;
    userAnswer: number | string;
    correctAnswer: number | string;
    points: number;
    pointsEarned: number;
  }>;
  onReviewAnswers?: () => void;
  onRetakeQuiz?: () => void;
  className?: string;
}

export const QuizResults: React.FC<QuizResultsProps> = ({
  score,
  totalQuestions,
  percentage,
  timeTaken,
  passingScore = 70,
  results,
  onReviewAnswers,
  onRetakeQuiz,
  className
}) => {
  const passed = percentage >= passingScore;
  const correctAnswers = results.filter(r => r.correct).length;
  const totalPoints = results.reduce((sum, r) => sum + r.points, 0);
  const earnedPoints = results.reduce((sum, r) => sum + r.pointsEarned, 0);

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getPerformanceLevel = (percentage: number) => {
    if (percentage >= 90) return { label: 'Excellent', color: 'text-success-500', icon: TrophyIcon };
    if (percentage >= 80) return { label: 'Good', color: 'text-primary-500', icon: StarIcon };
    if (percentage >= 70) return { label: 'Pass', color: 'text-warning-500', icon: CheckCircleIcon };
    return { label: 'Needs Improvement', color: 'text-danger-500', icon: XCircleIcon };
  };

  const performance = getPerformanceLevel(percentage);
  const PerformanceIcon = performance.icon;

  return (
    <div className={cn('space-y-8', className)}>
      {/* Header */}
      <div className="text-center">
        <div className={cn(
          'inline-flex items-center justify-center w-16 h-16 rounded-full mb-4',
          passed ? 'bg-success-500/20' : 'bg-danger-500/20'
        )}>
          <PerformanceIcon className={cn('w-8 h-8', performance.color)} />
        </div>
        
        <h2 className="text-3xl font-bold text-gray-100 mb-2">
          Quiz Complete!
        </h2>
        
        <p className={cn('text-lg', performance.color)}>
          {performance.label}
        </p>
      </div>

      {/* Score Overview */}
      <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
        <div className="text-center mb-6">
          <div className="inline-block">
            <ProgressCircle
              value={percentage}
              size={120}
              variant={passed ? 'success' : 'danger'}
              showValue={true}
              label="Overall Score"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-100">{correctAnswers}</div>
            <div className="text-sm text-gray-400">Correct</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-100">{totalQuestions - correctAnswers}</div>
            <div className="text-sm text-gray-400">Incorrect</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-100">{earnedPoints}/{totalPoints}</div>
            <div className="text-sm text-gray-400">Points</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-100">{formatTime(timeTaken)}</div>
            <div className="text-sm text-gray-400">Time</div>
          </div>
        </div>
      </div>

      {/* Performance Breakdown */}
      <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
        <h3 className="text-lg font-semibold text-gray-100 mb-4">Performance Breakdown</h3>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-300">Accuracy</span>
            <span className={cn('font-medium', performance.color)}>
              {percentage.toFixed(1)}%
            </span>
          </div>
          
          <ProgressBar
            value={percentage}
            variant={passed ? 'success' : 'danger'}
            showValue={false}
          />
          
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-400">
              Passing Score: {passingScore}%
            </span>
            <span className={cn('font-medium', passed ? 'text-success-500' : 'text-danger-500')}>
              {passed ? 'PASSED' : 'FAILED'}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-center space-x-4">
        {onReviewAnswers && (
          <Button
            variant="secondary"
            onClick={onReviewAnswers}
            size="lg"
          >
            Review Answers
          </Button>
        )}
        
        {onRetakeQuiz && (
          <Button
            variant="primary"
            onClick={onRetakeQuiz}
            size="lg"
          >
            Retake Quiz
          </Button>
        )}
      </div>

      {/* Motivational Message */}
      <div className="text-center">
        {passed ? (
          <div className="bg-success-500/10 border border-success-500/30 rounded-lg p-4">
            <p className="text-success-100">
              🎉 Congratulations! You've successfully completed this quiz with a {percentage.toFixed(1)}% score.
              {percentage >= 90 && " Outstanding performance!"}
            </p>
          </div>
        ) : (
          <div className="bg-warning-500/10 border border-warning-500/30 rounded-lg p-4">
            <p className="text-warning-100">
              💪 Don't give up! Review the material and try again. Every attempt is a learning opportunity.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Question Review Component
interface QuestionReviewProps {
  question: {
    id: string;
    text: string;
    type: 'multiple-choice' | 'true-false' | 'text' | 'code';
    options?: string[];
    correctAnswer: number | string;
    explanation?: string;
    points: number;
  };
  userAnswer: number | string;
  isCorrect: boolean;
  questionNumber: number;
  className?: string;
}

export const QuestionReview: React.FC<QuestionReviewProps> = ({
  question,
  userAnswer,
  isCorrect,
  questionNumber,
  className
}) => {
  const getAnswerText = (answer: number | string) => {
    if (question.type === 'multiple-choice' && typeof answer === 'number') {
      return question.options?.[answer] || 'Invalid option';
    }
    if (question.type === 'true-false' && typeof answer === 'number') {
      return answer === 0 ? 'True' : 'False';
    }
    return String(answer);
  };

  return (
    <div className={cn(
      'bg-dark-800 rounded-lg border-2 p-6',
      isCorrect ? 'border-success-500/50' : 'border-danger-500/50',
      className
    )}>
      {/* Question Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className="text-primary-400 font-medium">Question {questionNumber}</span>
          {isCorrect ? (
            <CheckCircleIcon className="w-5 h-5 text-success-500" />
          ) : (
            <XCircleIcon className="w-5 h-5 text-danger-500" />
          )}
        </div>
        <span className="text-sm text-gray-400">{question.points} points</span>
      </div>

      {/* Question Text */}
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-100 mb-4">
          {question.text}
        </h3>
      </div>

      {/* Answer Comparison */}
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {/* User Answer */}
        <div className={cn(
          'p-4 rounded-lg border',
          isCorrect ? 'bg-success-500/10 border-success-500/30' : 'bg-danger-500/10 border-danger-500/30'
        )}>
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-sm font-medium text-gray-300">Your Answer</span>
            {isCorrect ? (
              <CheckCircleIcon className="w-4 h-4 text-success-500" />
            ) : (
              <XCircleIcon className="w-4 h-4 text-danger-500" />
            )}
          </div>
          <p className={cn(
            'text-sm',
            isCorrect ? 'text-success-100' : 'text-danger-100'
          )}>
            {getAnswerText(userAnswer)}
          </p>
        </div>

        {/* Correct Answer */}
        <div className="p-4 rounded-lg border bg-success-500/10 border-success-500/30">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-sm font-medium text-gray-300">Correct Answer</span>
            <CheckCircleIcon className="w-4 h-4 text-success-500" />
          </div>
          <p className="text-sm text-success-100">
            {getAnswerText(question.correctAnswer)}
          </p>
        </div>
      </div>

      {/* Explanation */}
      {question.explanation && (
        <div className="bg-primary-500/10 border border-primary-500/30 rounded-lg p-4">
          <h4 className="font-medium text-primary-300 mb-2">Explanation</h4>
          <p className="text-primary-100 text-sm leading-relaxed">
            {question.explanation}
          </p>
        </div>
      )}
    </div>
  );
};