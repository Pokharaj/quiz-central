export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface Quiz {
  id: number;
  title: string;
  description: string;
  questions: Question[];
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  duration: number; // in minutes
  createdAt: string;
  updatedAt: string;
}

export interface QuizAttempt {
  id: number;
  quizId: number;
  userId: number;
  answers: { [questionId: number]: number };
  score: number;
  completedAt: string;
  timeSpent: number; // in seconds
}

export interface User {
  id: number;
  username: string;
  email: string;
  createdAt: string;
}

export interface QuizResult {
  quiz: Quiz;
  attempt: QuizAttempt;
  correctAnswers: number;
  totalQuestions: number;
  percentage: number;
}

// For API requests
export interface SubmitQuizRequest {
  quizId: number;
  answers: { [questionId: number]: number };
  timeSpent: number;
  userId?: number;
}

// For quiz creation
export interface CreateQuizRequest {
  title: string;
  description: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  duration: number;
  questions: {
    question: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
  }[];
}

// Recruiter-specific types
export interface CandidateAttempt extends QuizAttempt {
  candidateName: string;
  candidateEmail: string;
  quiz: Quiz;
  submittedAt: string;
  ipAddress?: string;
  userAgent?: string;
  flagged?: boolean;
  notes?: string;
}

export interface QuizAnalytics {
  quizId: number;
  totalAttempts: number;
  completionRate: number;
  averageScore: number;
  averageTime: number;
  difficultQuestions: number[];
  performanceByDifficulty: {
    easy: { attempts: number; averageScore: number };
    medium: { attempts: number; averageScore: number };
    hard: { attempts: number; averageScore: number };
  };
  recentAttempts: CandidateAttempt[];
}

export interface DashboardKPIs {
  totalCandidates: number;
  totalQuizzes: number;
  averageScore: number;
  completionRate: number;
  topPerformer: {
    name: string;
    score: number;
    quizTitle: string;
  };
  recentActivity: {
    date: string;
    candidates: number;
    completions: number;
  }[];
}

export interface CandidateInsight {
  candidateId: number;
  name: string;
  email: string;
  totalAttempts: number;
  averageScore: number;
  bestScore: number;
  worstScore: number;
  strengths: string[];
  weaknesses: string[];
  recommendedActions: string[];
  lastActive: string;
}

// Quiz Creation Wizard Types
export interface QuizWizardStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  canSkip: boolean;
}

export interface QuizDraft {
  id?: string;
  step: number;
  basicDetails: {
    title: string;
    description: string;
    category: string;
    tags: string[];
  };
  questions: {
    id: string;
    question: string;
    options: string[];
    correctAnswer: number | null;
    explanation?: string;
    points?: number;
  }[];
  settings: {
    difficulty: 'easy' | 'medium' | 'hard';
    duration: number;
    passingScore: number;
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    showResults: boolean;
    allowRetake: boolean;
    timeLimit: boolean;
    proctoring: boolean;
  };
  metadata: {
    createdAt: string;
    lastSaved: string;
    version: number;
  };
}

// Gamification Types
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'quiz' | 'streak' | 'score' | 'special';
  condition: {
    type: 'quiz_completed' | 'streak_days' | 'score_threshold' | 'quizzes_count';
    value: number;
    operator?: 'gte' | 'eq' | 'lte';
  };
  points: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: Date;
}

export interface StudentProgress {
  userId: string;
  totalPoints: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  quizzesCompleted: number;
  averageScore: number;
  achievements: Achievement[];
  lastQuizDate?: Date;
  weeklyGoal: number;
  weeklyProgress: number;
  experiencePoints: number;
  nextLevelXP: number;
}

export interface QuizReward {
  points: number;
  achievements: Achievement[];
  experienceGained: number;
  levelUp?: {
    newLevel: number;
    previousLevel: number;
    bonusPoints: number;
  };
  streakBonus?: {
    streak: number;
    bonusPoints: number;
  };
  performanceBonus?: {
    scorePercentage: number;
    timeBonus: number;
    perfectScore?: boolean;
  };
}

export interface Leaderboard {
  timeframe: 'weekly' | 'monthly' | 'allTime';
  entries: LeaderboardEntry[];
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  avatar?: string;
  points: number;
  rank: number;
  quizzesCompleted: number;
  averageScore: number;
  badge?: string;
  level: number;
}

// Accessibility Types
export interface AccessibilitySettings {
  highContrast: boolean;
  fontSize: 'small' | 'medium' | 'large' | 'xlarge';
  reducedMotion: boolean;
  screenReader: boolean;
  keyboardNavigation: boolean;
  focusIndicators: boolean;
  announceProgress: boolean;
  skipToContent: boolean;
}

// Enhanced Quiz Taking Types
export interface QuizSession {
  id: string;
  quizId: number;
  userId: string;
  startTime: Date;
  currentQuestionIndex: number;
  answers: { [questionId: number]: number };
  timeSpent: number;
  isFullscreen: boolean;
  focusEvents: FocusEvent[];
  pausedTime: number;
  resumedTime?: Date;
}

export interface FocusEvent {
  timestamp: Date;
  type: 'blur' | 'focus' | 'visibility_hidden' | 'visibility_visible';
  duration?: number;
}

export interface QuizSettings {
  fullscreenMode: boolean;
  showProgress: boolean;
  allowPause: boolean;
  showHints: boolean;
  autoAdvance: boolean;
  timerWarnings: boolean;
  soundEffects: boolean;
}
