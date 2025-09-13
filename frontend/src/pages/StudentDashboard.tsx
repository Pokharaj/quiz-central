import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Zap,
  Target,
  Calendar,
  TrendingUp,
  Award,
  Flame,
  BookOpen,
  Clock,
  Star,
  Crown,
  Medal,
  ArrowRight,
  Plus,
  Eye,
  BarChart3,
  Users
} from 'lucide-react';
import { gamificationService } from '../services/gamificationService';
import { 
  StudentProgress, 
  Achievement, 
  Leaderboard,
  LeaderboardEntry 
} from '../types';
import { 
  Typography, 
  Card, 
  CardHeader, 
  CardTitle, 
  Button, 
  Badge 
} from '../components/ui';
import { 
  ProgressRing,
  ActivitySparkline 
} from '../components/ui/Charts';
import { cn } from '../utils/cn';

const StudentDashboard: React.FC = () => {
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [leaderboard, setLeaderboard] = useState<Leaderboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'weekly' | 'monthly' | 'allTime'>('weekly');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [progressData, leaderboardData] = await Promise.all([
          gamificationService.getStudentProgress('current_user'),
          gamificationService.getLeaderboard(selectedTimeframe)
        ]);
        
        setProgress(progressData);
        setLeaderboard(leaderboardData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [selectedTimeframe]);

  // Generate mock activity data for the last 7 days
  const generateActivityData = () => {
    return Array.from({ length: 7 }, (_, i) => ({
      value: Math.floor(Math.random() * 5) + 1
    }));
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-400 bg-gray-500/20';
      case 'rare': return 'text-blue-400 bg-blue-500/20';
      case 'epic': return 'text-purple-400 bg-purple-500/20';
      case 'legendary': return 'text-yellow-400 bg-yellow-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getNextLevelProgress = () => {
    if (!progress) return 0;
    const currentLevelXP = (progress.level - 1) * 1000;
    const nextLevelXP = progress.level * 1000;
    const currentProgress = progress.experiencePoints - currentLevelXP;
    const totalNeeded = nextLevelXP - currentLevelXP;
    return (currentProgress / totalNeeded) * 100;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <Card className="p-8 text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <Typography variant="h4">Loading Dashboard...</Typography>
          <Typography variant="body" color="muted" className="mt-2">
            Preparing your learning progress
          </Typography>
        </Card>
      </div>
    );
  }

  if (!progress) return null;

  const weeklyPercentage = (progress.weeklyProgress / progress.weeklyGoal) * 100;
  const recentAchievements = progress.achievements.slice(-3);

  return (
    <div className="min-h-screen bg-dark-950">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between">
          <div>
            <Typography variant="h1" className="mb-2">
              🎯 Your Learning Dashboard
            </Typography>
            <Typography variant="body-lg" color="muted">
              Track your progress, earn achievements, and compete with others
            </Typography>
          </div>
          
          <div className="flex items-center space-x-3 mt-4 md:mt-0">
            <Button as={Link} to="/quizzes" variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />}>
              Take Quiz
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Level Card */}
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-500/20 rounded-lg">
                    <Crown className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <Typography variant="body-sm" color="muted" className="mb-1">
                      Level
                    </Typography>
                    <Typography variant="h3" weight="bold">
                      {progress.level}
                    </Typography>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span>Progress to Level {progress.level + 1}</span>
                  <span>{Math.round(getNextLevelProgress())}%</span>
                </div>
                <div className="w-full bg-dark-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-purple-400 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${getNextLevelProgress()}%` }}
                  />
                </div>
              </div>

              <Typography variant="caption" color="muted">
                {progress.nextLevelXP} XP to next level
              </Typography>
            </div>
          </Card>

          {/* Points Card */}
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-yellow-500/20 rounded-lg">
                    <Zap className="w-6 h-6 text-yellow-400" />
                  </div>
                  <div>
                    <Typography variant="body-sm" color="muted" className="mb-1">
                      Total Points
                    </Typography>
                    <Typography variant="h3" weight="bold">
                      {progress.totalPoints.toLocaleString()}
                    </Typography>
                  </div>
                </div>
              </div>

              <div className="h-16 mb-2">
                <ActivitySparkline 
                  data={generateActivityData()} 
                  color="#fbbf24"
                />
              </div>

              <Typography variant="caption" color="muted">
                Earned from {progress.quizzesCompleted} quizzes
              </Typography>
            </div>
          </Card>

          {/* Streak Card */}
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-orange-500/20 rounded-lg">
                    <Flame className="w-6 h-6 text-orange-400" />
                  </div>
                  <div>
                    <Typography variant="body-sm" color="muted" className="mb-1">
                      Current Streak
                    </Typography>
                    <Typography variant="h3" weight="bold">
                      {progress.currentStreak}
                    </Typography>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <ProgressRing 
                  percentage={(progress.currentStreak / progress.longestStreak) * 100}
                  size={60}
                  strokeWidth={6}
                  color="#fb923c"
                >
                  <Typography variant="caption" className="font-bold text-orange-400">
                    {progress.currentStreak}d
                  </Typography>
                </ProgressRing>
              </div>

              <Typography variant="caption" color="muted">
                Best: {progress.longestStreak} days
              </Typography>
            </div>
          </Card>

          {/* Average Score Card */}
          <Card>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-500/20 rounded-lg">
                    <Target className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <Typography variant="body-sm" color="muted" className="mb-1">
                      Average Score
                    </Typography>
                    <Typography variant="h3" weight="bold">
                      {progress.averageScore.toFixed(1)}%
                    </Typography>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <ProgressRing 
                  percentage={progress.averageScore}
                  size={60}
                  strokeWidth={6}
                  color="#10b981"
                >
                  <Typography variant="caption" className="font-bold text-success-400">
                    {Math.round(progress.averageScore)}%
                  </Typography>
                </ProgressRing>
              </div>

              <Typography variant="caption" color="muted">
                From {progress.quizzesCompleted} quizzes
              </Typography>
            </div>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Weekly Goal Progress */}
          <div className="lg:col-span-2 space-y-6">
            {/* Weekly Goal */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-primary-400" />
                  <span>Weekly Goal</span>
                </CardTitle>
              </CardHeader>
              <div className="p-6 pt-0">
                <div className="flex items-center justify-between mb-4">
                  <Typography variant="body" color="muted">
                    Complete {progress.weeklyGoal} quizzes this week
                  </Typography>
                  <Typography variant="body" weight="semibold">
                    {progress.weeklyProgress} / {progress.weeklyGoal}
                  </Typography>
                </div>

                <div className="w-full bg-dark-700 rounded-full h-4 mb-4">
                  <div 
                    className={cn(
                      "h-4 rounded-full transition-all duration-500",
                      weeklyPercentage >= 100 
                        ? "bg-gradient-to-r from-success-500 to-success-400"
                        : "bg-gradient-to-r from-primary-500 to-primary-400"
                    )}
                    style={{ width: `${Math.min(weeklyPercentage, 100)}%` }}
                  />
                </div>

                <div className="flex justify-between text-sm text-gray-400">
                  <span>Monday</span>
                  <span>Today</span>
                  <span>Sunday</span>
                </div>

                {weeklyPercentage >= 100 && (
                  <div className="mt-4 p-3 bg-success-500/20 border border-success-500 rounded-lg text-center">
                    <Trophy className="w-6 h-6 text-success-400 mx-auto mb-2" />
                    <Typography variant="body-sm" weight="semibold" className="text-success-400">
                      Weekly Goal Completed! 🎉
                    </Typography>
                  </div>
                )}
              </div>
            </Card>

            {/* Recent Achievements */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <Medal className="w-5 h-5 text-yellow-400" />
                    <span>Recent Achievements</span>
                  </CardTitle>
                  <Button 
                    as={Link}
                    to="/achievements"
                    variant="ghost" 
                    size="sm"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    View All
                  </Button>
                </div>
              </CardHeader>
              <div className="p-6 pt-0">
                {recentAchievements.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {recentAchievements.map((achievement: Achievement) => (
                      <div
                        key={achievement.id}
                        className={cn(
                          "p-4 rounded-lg border text-center",
                          getRarityColor(achievement.rarity)
                        )}
                      >
                        <div className="text-3xl mb-2">{achievement.icon}</div>
                        <Typography variant="body-sm" weight="semibold" className="mb-1">
                          {achievement.title}
                        </Typography>
                        <Typography variant="caption" color="muted" className="mb-2">
                          {achievement.description}
                        </Typography>
                        <Badge variant="secondary" size="sm">
                          +{achievement.points} pts
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <Typography variant="h4" className="mb-2">
                      No achievements yet
                    </Typography>
                    <Typography variant="body" color="muted" className="mb-4">
                      Complete quizzes to earn your first achievement!
                    </Typography>
                    <Button as={Link} to="/quizzes" variant="primary">
                      Start Learning
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Leaderboard */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="w-5 h-5 text-primary-400" />
                    <span>Leaderboard</span>
                  </CardTitle>
                  
                  <select
                    value={selectedTimeframe}
                    onChange={(e) => setSelectedTimeframe(e.target.value as any)}
                    className="text-xs px-2 py-1 bg-dark-800 border border-dark-600 rounded"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="allTime">All Time</option>
                  </select>
                </div>
              </CardHeader>
              <div className="p-6 pt-0">
                {leaderboard && (
                  <div className="space-y-3">
                    {leaderboard.entries.slice(0, 5).map((entry: LeaderboardEntry, index) => (
                      <div
                        key={entry.userId}
                        className={cn(
                          "flex items-center space-x-3 p-3 rounded-lg",
                          entry.userId === 'current_user' 
                            ? "bg-primary-500/20 border border-primary-500"
                            : "bg-dark-800"
                        )}
                      >
                        <div className="flex-shrink-0">
                          {index < 3 ? (
                            <div className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                              index === 0 && "bg-yellow-500 text-white",
                              index === 1 && "bg-gray-400 text-white",
                              index === 2 && "bg-yellow-700 text-white"
                            )}>
                              {entry.badge || (index + 1)}
                            </div>
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center text-sm font-bold">
                              {entry.rank}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <Typography variant="body-sm" weight="medium" className="truncate">
                            {entry.username}
                          </Typography>
                          <Typography variant="caption" color="muted">
                            Level {entry.level} • {entry.quizzesCompleted} quizzes
                          </Typography>
                        </div>
                        
                        <div className="text-right">
                          <Typography variant="body-sm" weight="semibold" className="text-primary-400">
                            {entry.points.toLocaleString()}
                          </Typography>
                          <Typography variant="caption" color="muted">
                            points
                          </Typography>
                        </div>
                      </div>
                    ))}

                    <Button
                      as={Link}
                      to="/leaderboard"
                      variant="outline"
                      size="sm"
                      className="w-full mt-4"
                      rightIcon={<Eye className="w-4 h-4" />}
                    >
                      View Full Leaderboard
                    </Button>
                  </div>
                )}
              </div>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <div className="p-6 pt-0 space-y-3">
                <Button 
                  as={Link} 
                  to="/quizzes" 
                  variant="primary" 
                  fullWidth 
                  leftIcon={<BookOpen className="w-4 h-4" />}
                >
                  Browse Quizzes
                </Button>
                <Button 
                  as={Link} 
                  to="/history" 
                  variant="outline" 
                  fullWidth 
                  leftIcon={<Clock className="w-4 h-4" />}
                >
                  Quiz History
                </Button>
                <Button 
                  as={Link} 
                  to="/achievements" 
                  variant="outline" 
                  fullWidth 
                  leftIcon={<Award className="w-4 h-4" />}
                >
                  My Achievements
                </Button>
                <Button 
                  as={Link} 
                  to="/analytics" 
                  variant="outline" 
                  fullWidth 
                  leftIcon={<BarChart3 className="w-4 h-4" />}
                >
                  Performance Analytics
                </Button>
              </div>
            </Card>

            {/* Study Recommendation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                  <span>Recommended</span>
                </CardTitle>
              </CardHeader>
              <div className="p-6 pt-0">
                <Typography variant="body" className="mb-4">
                  Based on your performance, we recommend focusing on:
                </Typography>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <Typography variant="body-sm">JavaScript fundamentals</Typography>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <Typography variant="body-sm">React components</Typography>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <Typography variant="body-sm">Data structures</Typography>
                  </div>
                </div>

                <Button
                  as={Link}
                  to="/recommendations"
                  variant="outline"
                  size="sm"
                  className="w-full mt-4"
                >
                  View All Recommendations
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;