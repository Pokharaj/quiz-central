import { format, subDays, subMonths, addDays } from 'date-fns';
import { DashboardKPIs, CandidateAttempt, QuizAnalytics, CandidateInsight } from '../types';
import { mockQuizzes } from './mockData';

// Mock candidate names and emails
const mockCandidates = [
  { name: 'Alice Johnson', email: 'alice.johnson@email.com' },
  { name: 'Bob Smith', email: 'bob.smith@email.com' },
  { name: 'Carol Davis', email: 'carol.davis@email.com' },
  { name: 'David Wilson', email: 'david.wilson@email.com' },
  { name: 'Emma Brown', email: 'emma.brown@email.com' },
  { name: 'Frank Miller', email: 'frank.miller@email.com' },
  { name: 'Grace Taylor', email: 'grace.taylor@email.com' },
  { name: 'Henry Clark', email: 'henry.clark@email.com' },
  { name: 'Ivy Anderson', email: 'ivy.anderson@email.com' },
  { name: 'Jack Thompson', email: 'jack.thompson@email.com' },
  { name: 'Kate Lee', email: 'kate.lee@email.com' },
  { name: 'Liam Martinez', email: 'liam.martinez@email.com' },
  { name: 'Maya Patel', email: 'maya.patel@email.com' },
  { name: 'Noah Garcia', email: 'noah.garcia@email.com' },
  { name: 'Olivia Rodriguez', email: 'olivia.rodriguez@email.com' },
  { name: 'Paul Williams', email: 'paul.williams@email.com' },
  { name: 'Quinn Harris', email: 'quinn.harris@email.com' },
  { name: 'Rachel Green', email: 'rachel.green@email.com' },
  { name: 'Sam Mitchell', email: 'sam.mitchell@email.com' },
  { name: 'Tina Cooper', email: 'tina.cooper@email.com' }
];

// Generate random scores with realistic distribution
const generateScore = (difficulty: 'easy' | 'medium' | 'hard') => {
  const baseScores = {
    easy: { min: 60, max: 95, avg: 78 },
    medium: { min: 45, max: 85, avg: 65 },
    hard: { min: 30, max: 80, avg: 55 }
  };
  
  const { min, max } = baseScores[difficulty];
  return Math.floor(Math.random() * (max - min) + min);
};

// Generate mock candidate attempts
export const generateMockCandidateAttempts = (count: number = 50): CandidateAttempt[] => {
  const attempts: CandidateAttempt[] = [];
  
  for (let i = 0; i < count; i++) {
    const candidate = mockCandidates[Math.floor(Math.random() * mockCandidates.length)];
    const quiz = mockQuizzes[Math.floor(Math.random() * mockQuizzes.length)];
    const score = generateScore(quiz.difficulty);
    const totalQuestions = quiz.questions.length;
    const correctAnswers = Math.floor((score / 100) * totalQuestions);
    
    // Generate realistic answers
    const answers: { [questionId: number]: number } = {};
    quiz.questions.forEach((question, index) => {
      if (index < correctAnswers) {
        answers[question.id] = question.correctAnswer;
      } else {
        // Random wrong answer
        const wrongOptions = [0, 1, 2, 3].filter(opt => opt !== question.correctAnswer);
        answers[question.id] = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
      }
    });
    
    const daysAgo = Math.floor(Math.random() * 30);
    const submittedAt = format(subDays(new Date(), daysAgo), 'yyyy-MM-dd\'T\'HH:mm:ss\'Z\'');
    const timeSpent = Math.floor(Math.random() * (quiz.duration * 60 - 120)) + 120; // At least 2 minutes
    
    attempts.push({
      id: 1000 + i,
      quizId: quiz.id,
      userId: 100 + (i % 20),
      candidateName: candidate.name,
      candidateEmail: candidate.email,
      answers,
      score: correctAnswers,
      completedAt: submittedAt,
      submittedAt,
      timeSpent,
      quiz,
      flagged: Math.random() < 0.05, // 5% flagged
      ipAddress: `192.168.1.${Math.floor(Math.random() * 254) + 1}`,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    });
  }
  
  return attempts.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
};

// Generate dashboard KPIs
export const generateDashboardKPIs = (): DashboardKPIs => {
  const attempts = generateMockCandidateAttempts(100);
  const uniqueCandidates = new Set(attempts.map(a => a.candidateEmail)).size;
  const totalQuizzes = mockQuizzes.length;
  
  const averageScore = Math.floor(
    attempts.reduce((sum, attempt) => {
      const percentage = (attempt.score / attempt.quiz.questions.length) * 100;
      return sum + percentage;
    }, 0) / attempts.length
  );
  
  const completionRate = Math.floor((attempts.length / (attempts.length + 10)) * 100); // Assume some didn't complete
  
  const topPerformer = attempts
    .map(attempt => ({
      name: attempt.candidateName,
      score: Math.floor((attempt.score / attempt.quiz.questions.length) * 100),
      quizTitle: attempt.quiz.title
    }))
    .sort((a, b) => b.score - a.score)[0];
  
  // Generate recent activity data (last 7 days)
  const recentActivity = Array.from({ length: 7 }, (_, i) => {
    const date = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
    const dayAttempts = attempts.filter(attempt => 
      format(new Date(attempt.submittedAt), 'yyyy-MM-dd') === date
    );
    
    return {
      date,
      candidates: new Set(dayAttempts.map(a => a.candidateEmail)).size,
      completions: dayAttempts.length
    };
  });
  
  return {
    totalCandidates: uniqueCandidates,
    totalQuizzes,
    averageScore,
    completionRate,
    topPerformer,
    recentActivity
  };
};

// Generate quiz analytics
export const generateQuizAnalytics = (quizId: number): QuizAnalytics => {
  const attempts = generateMockCandidateAttempts(50);
  const quizAttempts = attempts.filter(attempt => attempt.quizId === quizId);
  const quiz = mockQuizzes.find(q => q.id === quizId);
  
  if (!quiz) {
    throw new Error('Quiz not found');
  }
  
  const totalAttempts = quizAttempts.length;
  const completionRate = Math.floor((totalAttempts / (totalAttempts + Math.floor(Math.random() * 10))) * 100);
  
  const scores = quizAttempts.map(attempt => 
    (attempt.score / attempt.quiz.questions.length) * 100
  );
  const averageScore = Math.floor(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  
  const times = quizAttempts.map(attempt => attempt.timeSpent);
  const averageTime = Math.floor(times.reduce((sum, time) => sum + time, 0) / times.length);
  
  // Find difficult questions (questions with low correct answer rate)
  const questionStats: { [questionId: number]: { correct: number; total: number } } = {};
  
  quizAttempts.forEach(attempt => {
    attempt.quiz.questions.forEach(question => {
      if (!questionStats[question.id]) {
        questionStats[question.id] = { correct: 0, total: 0 };
      }
      questionStats[question.id].total++;
      if (attempt.answers[question.id] === question.correctAnswer) {
        questionStats[question.id].correct++;
      }
    });
  });
  
  const difficultQuestions = Object.entries(questionStats)
    .filter(([_, stats]) => (stats.correct / stats.total) < 0.5)
    .map(([questionId]) => parseInt(questionId));
  
  // Performance by difficulty
  const performanceByDifficulty = {
    easy: {
      attempts: quizAttempts.filter(a => a.quiz.difficulty === 'easy').length,
      averageScore: Math.floor(Math.random() * 25) + 70 // 70-95
    },
    medium: {
      attempts: quizAttempts.filter(a => a.quiz.difficulty === 'medium').length,
      averageScore: Math.floor(Math.random() * 30) + 55 // 55-85
    },
    hard: {
      attempts: quizAttempts.filter(a => a.quiz.difficulty === 'hard').length,
      averageScore: Math.floor(Math.random() * 35) + 40 // 40-75
    }
  };
  
  return {
    quizId,
    totalAttempts,
    completionRate,
    averageScore,
    averageTime,
    difficultQuestions,
    performanceByDifficulty,
    recentAttempts: quizAttempts.slice(0, 10)
  };
};

// Generate candidate insights
export const generateCandidateInsights = (): CandidateInsight[] => {
  const attempts = generateMockCandidateAttempts(100);
  const candidateMap = new Map<string, CandidateAttempt[]>();
  
  // Group attempts by candidate
  attempts.forEach(attempt => {
    const key = attempt.candidateEmail;
    if (!candidateMap.has(key)) {
      candidateMap.set(key, []);
    }
    candidateMap.get(key)!.push(attempt);
  });
  
  const insights: CandidateInsight[] = [];
  let candidateId = 1;
  
  candidateMap.forEach((candidateAttempts, email) => {
    const candidate = candidateAttempts[0];
    const scores = candidateAttempts.map(attempt => 
      (attempt.score / attempt.quiz.questions.length) * 100
    );
    
    const averageScore = Math.floor(scores.reduce((sum, score) => sum + score, 0) / scores.length);
    const bestScore = Math.max(...scores);
    const worstScore = Math.min(...scores);
    
    // Determine strengths and weaknesses based on quiz categories
    const categoryPerformance = new Map<string, number[]>();
    
    candidateAttempts.forEach(attempt => {
      const category = attempt.quiz.category;
      const score = (attempt.score / attempt.quiz.questions.length) * 100;
      
      if (!categoryPerformance.has(category)) {
        categoryPerformance.set(category, []);
      }
      categoryPerformance.get(category)!.push(score);
    });
    
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    
    categoryPerformance.forEach((scores, category) => {
      const avg = scores.reduce((sum, score) => sum + score, 0) / scores.length;
      if (avg >= 75) {
        strengths.push(category);
      } else if (avg < 50) {
        weaknesses.push(category);
      }
    });
    
    const recommendedActions = [];
    if (averageScore < 60) {
      recommendedActions.push('Consider additional training materials');
      recommendedActions.push('Schedule follow-up interview to discuss gaps');
    }
    if (weaknesses.length > 0) {
      recommendedActions.push(`Focus on improving ${weaknesses.join(', ')} skills`);
    }
    if (bestScore > 90) {
      recommendedActions.push('Strong candidate - consider for advanced roles');
    }
    
    insights.push({
      candidateId: candidateId++,
      name: candidate.candidateName,
      email: candidate.candidateEmail,
      totalAttempts: candidateAttempts.length,
      averageScore,
      bestScore,
      worstScore,
      strengths,
      weaknesses,
      recommendedActions,
      lastActive: candidateAttempts[0].submittedAt
    });
  });
  
  return insights.sort((a, b) => b.averageScore - a.averageScore);
};

// Generate performance trend data
export const generatePerformanceTrendData = () => {
  const data = [];
  const startDate = subMonths(new Date(), 6);
  
  for (let i = 0; i < 30; i++) {
    const date = format(addDays(startDate, i * 6), 'MMM dd');
    const score = Math.floor(Math.random() * 30) + 60; // 60-90 range
    const attempts = Math.floor(Math.random() * 20) + 5; // 5-25 range
    
    data.push({
      date,
      score,
      attempts
    });
  }
  
  return data;
};

// Generate quiz performance comparison data
export const generateQuizPerformanceData = () => {
  return mockQuizzes.map(quiz => ({
    quizTitle: quiz.title.length > 15 ? quiz.title.substring(0, 15) + '...' : quiz.title,
    averageScore: generateScore(quiz.difficulty),
    attempts: Math.floor(Math.random() * 50) + 10,
    completionRate: Math.floor(Math.random() * 40) + 60
  }));
};

// Generate difficulty distribution data
export const generateDifficultyDistributionData = () => {
  const easyCount = mockQuizzes.filter(q => q.difficulty === 'easy').length;
  const mediumCount = mockQuizzes.filter(q => q.difficulty === 'medium').length;
  const hardCount = mockQuizzes.filter(q => q.difficulty === 'hard').length;
  
  return [
    { name: 'Easy', value: easyCount, color: '#10b981' },
    { name: 'Medium', value: mediumCount, color: '#f59e0b' },
    { name: 'Hard', value: hardCount, color: '#ef4444' }
  ];
};

// Service functions
export const recruiterAnalyticsService = {
  getDashboardKPIs: async (): Promise<DashboardKPIs> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return generateDashboardKPIs();
  },
  
  getQuizAnalytics: async (quizId: number): Promise<QuizAnalytics> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return generateQuizAnalytics(quizId);
  },
  
  getCandidateAttempts: async (filters?: {
    quizId?: number;
    dateRange?: { start: string; end: string };
    minScore?: number;
    maxScore?: number;
  }): Promise<CandidateAttempt[]> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    let attempts = generateMockCandidateAttempts(100);
    
    if (filters) {
      if (filters.quizId) {
        attempts = attempts.filter(a => a.quizId === filters.quizId);
      }
      if (filters.minScore) {
        attempts = attempts.filter(a => {
          const percentage = (a.score / a.quiz.questions.length) * 100;
          return percentage >= filters.minScore!;
        });
      }
      if (filters.maxScore) {
        attempts = attempts.filter(a => {
          const percentage = (a.score / a.quiz.questions.length) * 100;
          return percentage <= filters.maxScore!;
        });
      }
    }
    
    return attempts;
  },
  
  getCandidateInsights: async (): Promise<CandidateInsight[]> => {
    await new Promise(resolve => setTimeout(resolve, 600));
    return generateCandidateInsights();
  },
  
  getPerformanceTrends: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      performanceData: generatePerformanceTrendData(),
      quizPerformanceData: generateQuizPerformanceData(),
      difficultyData: generateDifficultyDistributionData()
    };
  }
};