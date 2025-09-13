import { 
  Achievement, 
  StudentProgress, 
  QuizReward, 
  Leaderboard, 
  LeaderboardEntry,
  QuizResult 
} from '../types';

// Mock achievements data
const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_quiz',
    title: 'First Steps',
    description: 'Complete your first quiz',
    icon: '🎯',
    category: 'quiz',
    condition: { type: 'quiz_completed', value: 1, operator: 'gte' },
    points: 50,
    rarity: 'common'
  },
  {
    id: 'quiz_master',
    title: 'Quiz Master',
    description: 'Complete 10 quizzes',
    icon: '🏆',
    category: 'quiz',
    condition: { type: 'quiz_completed', value: 10, operator: 'gte' },
    points: 200,
    rarity: 'rare'
  },
  {
    id: 'perfect_score',
    title: 'Perfectionist',
    description: 'Achieve 100% on any quiz',
    icon: '⭐',
    category: 'score',
    condition: { type: 'score_threshold', value: 100, operator: 'gte' },
    points: 150,
    rarity: 'rare'
  },
  {
    id: 'streak_3',
    title: 'On Fire',
    description: 'Complete quizzes for 3 days in a row',
    icon: '🔥',
    category: 'streak',
    condition: { type: 'streak_days', value: 3, operator: 'gte' },
    points: 100,
    rarity: 'common'
  },
  {
    id: 'streak_7',
    title: 'Weekly Warrior',
    description: 'Complete quizzes for 7 days in a row',
    icon: '⚡',
    category: 'streak',
    condition: { type: 'streak_days', value: 7, operator: 'gte' },
    points: 250,
    rarity: 'epic'
  },
  {
    id: 'streak_30',
    title: 'Dedication Master',
    description: 'Complete quizzes for 30 days in a row',
    icon: '👑',
    category: 'streak',
    condition: { type: 'streak_days', value: 30, operator: 'gte' },
    points: 1000,
    rarity: 'legendary'
  },
  {
    id: 'speed_demon',
    title: 'Speed Demon',
    description: 'Complete a quiz in under 2 minutes',
    icon: '💨',
    category: 'special',
    condition: { type: 'quiz_completed', value: 1, operator: 'gte' },
    points: 100,
    rarity: 'rare'
  },
  {
    id: 'knowledge_seeker',
    title: 'Knowledge Seeker',
    description: 'Complete quizzes in 5 different categories',
    icon: '📚',
    category: 'special',
    condition: { type: 'quiz_completed', value: 5, operator: 'gte' },
    points: 300,
    rarity: 'epic'
  },
  {
    id: 'high_achiever',
    title: 'High Achiever',
    description: 'Maintain an average score above 85%',
    icon: '🌟',
    category: 'score',
    condition: { type: 'score_threshold', value: 85, operator: 'gte' },
    points: 200,
    rarity: 'rare'
  },
  {
    id: 'quiz_champion',
    title: 'Quiz Champion',
    description: 'Complete 50 quizzes',
    icon: '🥇',
    category: 'quiz',
    condition: { type: 'quiz_completed', value: 50, operator: 'gte' },
    points: 500,
    rarity: 'epic'
  }
];

class GamificationService {
  private readonly LEVEL_XP_BASE = 1000;
  private readonly LEVEL_XP_MULTIPLIER = 1.5;

  // Calculate level from experience points
  calculateLevel(xp: number): number {
    let level = 1;
    let requiredXP = this.LEVEL_XP_BASE;

    while (xp >= requiredXP) {
      xp -= requiredXP;
      level++;
      requiredXP = Math.floor(this.LEVEL_XP_BASE * Math.pow(this.LEVEL_XP_MULTIPLIER, level - 1));
    }

    return level;
  }

  // Calculate XP needed for next level
  calculateNextLevelXP(currentXP: number): number {
    const currentLevel = this.calculateLevel(currentXP);
    let totalXPForNextLevel = 0;
    
    for (let i = 1; i <= currentLevel; i++) {
      totalXPForNextLevel += Math.floor(this.LEVEL_XP_BASE * Math.pow(this.LEVEL_XP_MULTIPLIER, i - 1));
    }

    return totalXPForNextLevel - currentXP;
  }

  // Calculate points and XP gained from quiz completion
  calculateQuizReward(result: QuizResult, timeSpent: number, currentProgress: StudentProgress): QuizReward {
    const basePoints = 100;
    const scorePercentage = result.percentage;
    
    // Base experience points
    let experienceGained = Math.floor(basePoints * (scorePercentage / 100));
    
    // Time bonus (faster completion = more points, up to a reasonable limit)
    const expectedTime = result.quiz.duration * 60; // expected time in seconds
    const timeBonus = timeSpent < expectedTime ? Math.floor((expectedTime - timeSpent) / 10) : 0;
    
    // Performance bonus
    const performanceBonus = {
      scorePercentage,
      timeBonus,
      perfectScore: scorePercentage === 100
    };
    
    let totalPoints = experienceGained + timeBonus;
    
    // Perfect score bonus
    if (scorePercentage === 100) {
      totalPoints += 50;
      experienceGained += 50;
    }

    // Streak bonus
    const today = new Date().toDateString();
    const lastQuizDate = currentProgress.lastQuizDate ? new Date(currentProgress.lastQuizDate).toDateString() : null;
    const isConsecutiveDay = this.isConsecutiveDay(lastQuizDate, today);
    
    let streakBonus;
    if (isConsecutiveDay) {
      const newStreak = currentProgress.currentStreak + 1;
      const bonusPoints = Math.floor(newStreak * 10); // 10 points per streak day
      totalPoints += bonusPoints;
      experienceGained += bonusPoints;
      streakBonus = { streak: newStreak, bonusPoints };
    }

    // Check for level up
    const newTotalXP = currentProgress.experiencePoints + experienceGained;
    const currentLevel = this.calculateLevel(currentProgress.experiencePoints);
    const newLevel = this.calculateLevel(newTotalXP);
    
    let levelUp;
    if (newLevel > currentLevel) {
      const levelUpBonus = newLevel * 100; // 100 bonus points per level
      totalPoints += levelUpBonus;
      levelUp = {
        newLevel,
        previousLevel: currentLevel,
        bonusPoints: levelUpBonus
      };
    }

    // Check for new achievements
    const newAchievements = this.checkAchievements(result, currentProgress, timeSpent);

    return {
      points: totalPoints,
      achievements: newAchievements,
      experienceGained,
      levelUp,
      streakBonus,
      performanceBonus
    };
  }

  // Check if achievements are unlocked
  private checkAchievements(result: QuizResult, progress: StudentProgress, timeSpent: number): Achievement[] {
    const newAchievements: Achievement[] = [];
    const unlockedAchievementIds = progress.achievements.map(a => a.id);

    for (const achievement of ACHIEVEMENTS) {
      if (unlockedAchievementIds.includes(achievement.id)) {
        continue; // Already unlocked
      }

      let shouldUnlock = false;

      switch (achievement.condition.type) {
        case 'quiz_completed':
          const newQuizCount = progress.quizzesCompleted + 1;
          shouldUnlock = this.meetsCondition(newQuizCount, achievement.condition.value, achievement.condition.operator);
          break;

        case 'score_threshold':
          if (achievement.id === 'high_achiever') {
            // Special handling for average score achievements
            const newAverage = ((progress.averageScore * progress.quizzesCompleted) + result.percentage) / (progress.quizzesCompleted + 1);
            shouldUnlock = this.meetsCondition(newAverage, achievement.condition.value, achievement.condition.operator);
          } else {
            shouldUnlock = this.meetsCondition(result.percentage, achievement.condition.value, achievement.condition.operator);
          }
          break;

        case 'streak_days':
          const isConsecutive = this.isConsecutiveDay(
            progress.lastQuizDate ? new Date(progress.lastQuizDate).toDateString() : null,
            new Date().toDateString()
          );
          const newStreak = isConsecutive ? progress.currentStreak + 1 : 1;
          shouldUnlock = this.meetsCondition(newStreak, achievement.condition.value, achievement.condition.operator);
          break;
      }

      // Special achievements with custom logic
      if (achievement.id === 'speed_demon' && timeSpent <= 120) { // 2 minutes
        shouldUnlock = true;
      }

      if (shouldUnlock) {
        newAchievements.push({
          ...achievement,
          unlockedAt: new Date()
        });
      }
    }

    return newAchievements;
  }

  private meetsCondition(value: number, target: number, operator: string = 'gte'): boolean {
    switch (operator) {
      case 'gte':
        return value >= target;
      case 'eq':
        return value === target;
      case 'lte':
        return value <= target;
      default:
        return value >= target;
    }
  }

  private isConsecutiveDay(lastQuizDate: string | null, currentDate: string): boolean {
    if (!lastQuizDate) return false;
    
    const last = new Date(lastQuizDate);
    const current = new Date(currentDate);
    const timeDiff = current.getTime() - last.getTime();
    const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    
    return daysDiff === 1;
  }

  // Get student progress (mock implementation)
  async getStudentProgress(userId: string): Promise<StudentProgress> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Mock data - in real app this would come from API
    const mockProgress: StudentProgress = {
      userId,
      totalPoints: 2350,
      level: 3,
      currentStreak: 5,
      longestStreak: 12,
      quizzesCompleted: 15,
      averageScore: 78.5,
      achievements: ACHIEVEMENTS.slice(0, 4).map(a => ({ ...a, unlockedAt: new Date() })),
      lastQuizDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
      weeklyGoal: 7,
      weeklyProgress: 5,
      experiencePoints: 3200,
      nextLevelXP: this.calculateNextLevelXP(3200)
    };

    return mockProgress;
  }

  // Get leaderboard
  async getLeaderboard(timeframe: 'weekly' | 'monthly' | 'allTime' = 'weekly'): Promise<Leaderboard> {
    await new Promise(resolve => setTimeout(resolve, 300));

    // Mock leaderboard data
    const mockEntries: LeaderboardEntry[] = [
      {
        userId: 'user1',
        username: 'QuizMaster92',
        points: 4500,
        rank: 1,
        quizzesCompleted: 28,
        averageScore: 92.3,
        level: 5,
        badge: '👑'
      },
      {
        userId: 'user2',
        username: 'BrainiacBob',
        points: 3800,
        rank: 2,
        quizzesCompleted: 25,
        averageScore: 88.7,
        level: 4,
        badge: '🥈'
      },
      {
        userId: 'user3',
        username: 'StudyWarrior',
        points: 3200,
        rank: 3,
        quizzesCompleted: 22,
        averageScore: 85.1,
        level: 4,
        badge: '🥉'
      },
      {
        userId: 'current_user',
        username: 'You',
        points: 2350,
        rank: 7,
        quizzesCompleted: 15,
        averageScore: 78.5,
        level: 3
      }
    ];

    return {
      timeframe,
      entries: mockEntries
    };
  }

  // Get all available achievements
  getAllAchievements(): Achievement[] {
    return ACHIEVEMENTS;
  }

  // Update student progress after quiz completion
  async updateProgressAfterQuiz(
    userId: string,
    quizResult: QuizResult,
    timeSpent: number
  ): Promise<{ progress: StudentProgress; reward: QuizReward }> {
    const currentProgress = await this.getStudentProgress(userId);
    const reward = this.calculateQuizReward(quizResult, timeSpent, currentProgress);

    // Update progress
    const isConsecutiveDay = this.isConsecutiveDay(
      currentProgress.lastQuizDate ? new Date(currentProgress.lastQuizDate).toDateString() : null,
      new Date().toDateString()
    );

    const updatedProgress: StudentProgress = {
      ...currentProgress,
      totalPoints: currentProgress.totalPoints + reward.points,
      level: reward.levelUp?.newLevel || currentProgress.level,
      currentStreak: isConsecutiveDay ? currentProgress.currentStreak + 1 : 1,
      longestStreak: Math.max(
        currentProgress.longestStreak, 
        isConsecutiveDay ? currentProgress.currentStreak + 1 : 1
      ),
      quizzesCompleted: currentProgress.quizzesCompleted + 1,
      averageScore: ((currentProgress.averageScore * currentProgress.quizzesCompleted) + quizResult.percentage) / (currentProgress.quizzesCompleted + 1),
      achievements: [...currentProgress.achievements, ...reward.achievements],
      lastQuizDate: new Date(),
      weeklyProgress: currentProgress.weeklyProgress + 1,
      experiencePoints: currentProgress.experiencePoints + reward.experienceGained,
      nextLevelXP: this.calculateNextLevelXP(currentProgress.experiencePoints + reward.experienceGained)
    };

    return { progress: updatedProgress, reward };
  }
}

export const gamificationService = new GamificationService();