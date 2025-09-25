import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  BarChart3, 
  TrendingUp, 
  Award, 
  FileText,
  Eye,
  Target,
  Calendar,
  Filter
} from 'lucide-react';
import { 
  Typography, 
  Card, 
  CardHeader, 
  CardTitle, 
  Button, 
  Badge
} from '../components/ui';
import { 
  KpiCard, 
  PerformanceLineChart, 
  QuizPerformanceBarChart, 
  DifficultyDistributionChart,
  ActivitySparkline,
  ProgressRing
} from '../components/ui/Charts';
import { recruiterAnalyticsService } from '../services/mockRecruiterData';
import { DashboardKPIs } from '../types';
import { format } from 'date-fns';
import { cn } from '../utils/cn';

const Dashboard: React.FC = () => {
  const [kpis, setKpis] = useState<DashboardKPIs | null>(null);
  const [chartsData, setChartsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [kpiData, trendsData] = await Promise.all([
          recruiterAnalyticsService.getDashboardKPIs(),
          recruiterAnalyticsService.getPerformanceTrends()
        ]);
        
        setKpis(kpiData);
        setChartsData(trendsData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [timeRange]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-dark-800 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-dark-800 rounded-xl"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-80 bg-dark-800 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!kpis || !chartsData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card variant="danger" className="text-center py-12">
          <Typography variant="h3" color="danger" className="mb-4">
            Error Loading Dashboard
          </Typography>
          <Typography variant="body" color="muted">
            Unable to fetch dashboard data. Please try again.
          </Typography>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <Typography variant="h1" className="text-2xl sm:text-3xl lg:text-4xl mb-2">
            📊 Analytics Dashboard
          </Typography>
          <Typography variant="body-lg" color="muted" className="text-sm sm:text-base">
            Monitor candidate performance and quiz effectiveness
          </Typography>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:space-x-4">
          {/* Time Range Filter */}
          <div className="flex items-center space-x-2 min-w-0">
            <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as '7d' | '30d' | '90d')}
              className="px-3 py-2 bg-dark-800 border border-dark-600 rounded-lg text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 min-w-0 flex-1 sm:flex-initial"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
          
          <Button 
            as={Link} 
            to="/quiz/create" 
            variant="primary" 
            size="md" 
            leftIcon={<FileText className="w-4 h-4" />}
            className="w-full sm:w-auto min-h-[44px]"
          >
            <span className="sm:hidden">Create</span>
            <span className="hidden sm:inline">Create Quiz</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <KpiCard
          title="Total Candidates"
          value={kpis.totalCandidates}
          change={{ value: 12, trend: 'up' }}
          icon={<Users className="w-5 h-5 sm:w-6 sm:h-6 text-primary-400" />}
          chart={
            <ActivitySparkline 
              data={kpis.recentActivity.map(d => ({ value: d.candidates }))} 
            />
          }
          description="Unique candidates who took assessments"
        />
        
        <KpiCard
          title="Active Quizzes"
          value={kpis.totalQuizzes}
          change={{ value: 8, trend: 'up' }}
          icon={<BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-primary-400" />}
          description="Published quizzes available for candidates"
        />
        
        <KpiCard
          title="Average Score"
          value={`${kpis.averageScore}%`}
          change={{ value: 5, trend: 'up' }}
          icon={<TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-primary-400" />}
          chart={
            <ProgressRing 
              percentage={kpis.averageScore}
              size={50}
              strokeWidth={5}
            >
              <Typography variant="caption" className="font-bold text-primary-400 text-xs">
                {kpis.averageScore}%
              </Typography>
            </ProgressRing>
          }
          description="Overall candidate performance"
        />
        
        <KpiCard
          title="Completion Rate"
          value={`${kpis.completionRate}%`}
          change={{ value: 2, trend: 'up' }}
          icon={<Award className="w-5 h-5 sm:w-6 sm:h-6 text-primary-400" />}
          chart={
            <ProgressRing 
              percentage={kpis.completionRate}
              size={50}
              strokeWidth={5}
              color="#10b981"
            >
              <Typography variant="caption" className="font-bold text-success-400 text-xs">
                {kpis.completionRate}%
              </Typography>
            </ProgressRing>
          }
          description="Quiz completion vs. started attempts"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Performance Trends */}
        <div className="xl:col-span-2">
          <div className="relative w-full">
            <PerformanceLineChart
              data={chartsData.performanceData}
              title="Performance Trends"
              height={280}
              className="sm:hidden" // Smaller chart for mobile
            />
            <PerformanceLineChart
              data={chartsData.performanceData}
              title="Performance Trends"
              height={350}
              className="hidden sm:block" // Regular size for larger screens
            />
          </div>
        </div>
        
        {/* Difficulty Distribution */}
        <div>
          <div className="relative w-full">
            <DifficultyDistributionChart
              data={chartsData.difficultyData}
              title="Quiz Difficulty Distribution"
              height={280}
              className="sm:hidden"
            />
            <DifficultyDistributionChart
              data={chartsData.difficultyData}
              title="Quiz Difficulty Distribution"
              height={350}
              className="hidden sm:block"
            />
          </div>
        </div>
      </div>

      {/* Quiz Performance and Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Quiz Performance */}
        <div className="xl:col-span-2">
          <div className="relative w-full">
            <QuizPerformanceBarChart
              data={chartsData.quizPerformanceData}
              title="Quiz Performance Comparison"
              height={320}
              className="sm:hidden"
            />
            <QuizPerformanceBarChart
              data={chartsData.quizPerformanceData}
              title="Quiz Performance Comparison"
              height={400}
              className="hidden sm:block"
            />
          </div>
        </div>
        
        {/* Recent Activity & Quick Actions */}
        <div className="space-y-4 sm:space-y-6">
          {/* Top Performer */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-yellow-400" />
                <span>Top Performer</span>
              </CardTitle>
            </CardHeader>
            <div className="p-6 pt-0">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full mx-auto flex items-center justify-center">
                  <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                </div>
                <div>
                  <Typography variant="h4" className="mb-1">
                    {kpis.topPerformer.name}
                  </Typography>
                  <Typography variant="body-sm" color="muted" className="mb-2">
                    {kpis.topPerformer.quizTitle}
                  </Typography>
                  <Badge variant="success" size="lg" className="font-bold">
                    {kpis.topPerformer.score}% Score
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-primary-400" />
                <span>Recent Activity</span>
              </CardTitle>
            </CardHeader>
            <div className="p-6 pt-0 space-y-4">
              {kpis.recentActivity.slice(-5).map((activity, index) => (
                <div key={activity.date} className="flex items-center justify-between py-2">
                  <div>
                    <Typography variant="body-sm" className="mb-1">
                      {format(new Date(activity.date), 'MMM dd')}
                    </Typography>
                    <Typography variant="caption" color="muted">
                      {activity.candidates} candidates
                    </Typography>
                  </div>
                  <div className="text-right">
                    <Typography variant="body-sm" weight="semibold" className="text-primary-400">
                      {activity.completions}
                    </Typography>
                    <Typography variant="caption" color="muted">
                      completions
                    </Typography>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <div className="p-4 sm:p-6 pt-0 space-y-3">
              <Button 
                as={Link} 
                to="/candidates" 
                variant="outline" 
                fullWidth 
                leftIcon={<Eye className="w-4 h-4" />}
                className="min-h-[44px] justify-start sm:justify-center"
              >
                View All Candidates
              </Button>
              <Button 
                as={Link} 
                to="/quizzes" 
                variant="outline" 
                fullWidth 
                leftIcon={<Target className="w-4 h-4" />}
                className="min-h-[44px] justify-start sm:justify-center"
              >
                Manage Quizzes
              </Button>
              <Button 
                as={Link} 
                to="/analytics" 
                variant="outline" 
                fullWidth 
                leftIcon={<BarChart3 className="w-4 h-4" />}
                className="min-h-[44px] justify-start sm:justify-center"
              >
                Detailed Analytics
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Overview</CardTitle>
        </CardHeader>
        <div className="p-6 pt-0">
          <div className="grid grid-cols-3 sm:grid-cols-7 gap-2 sm:gap-4">
            {kpis.recentActivity.map((day, index) => (
              <div key={day.date} className="text-center space-y-2">
                <Typography variant="caption" color="muted" className="text-2xs sm:text-xs">
                  {format(new Date(day.date), 'EEE')}
                </Typography>
                <div className="space-y-1">
                  <div className={cn(
                    "w-full h-8 sm:h-12 rounded-lg flex items-end justify-center relative overflow-hidden",
                    "bg-gradient-to-t from-primary-500/20 to-primary-500/5"
                  )}>
                    <div 
                      className="w-full bg-gradient-to-t from-primary-500 to-primary-400 transition-all duration-300"
                      style={{ 
                        height: `${Math.max((day.completions / Math.max(...kpis.recentActivity.map(d => d.completions))) * 100, 10)}%` 
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Typography variant="caption" weight="bold" className="text-white text-2xs sm:text-xs">
                        {day.completions}
                      </Typography>
                    </div>
                  </div>
                </div>
                <Typography variant="caption" color="muted" className="text-2xs sm:text-xs">
                  {day.candidates} users
                </Typography>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;

// Trophy icon component
const Trophy: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path 
      fillRule="evenodd" 
      d="M10 2L7.5 8.5H2l5 3.5L5.5 18 10 15l4.5 3L13 12l5-3.5h-5.5L10 2z" 
      clipRule="evenodd" 
    />
  </svg>
);