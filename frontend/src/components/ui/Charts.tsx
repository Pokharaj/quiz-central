import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useUserRole } from '../../contexts/UserRoleContext';
import { Card, CardHeader, CardTitle, Typography } from './';
import { cn } from '../../utils/cn';

// Custom tooltip component
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-dark-800 border border-dark-600 rounded-lg p-3 shadow-lg">
        <p className="text-gray-100 font-medium">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color }} className="text-sm">
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Performance Line Chart
interface PerformanceData {
  date: string;
  score: number;
  attempts: number;
}

export const PerformanceLineChart: React.FC<{
  data: PerformanceData[];
  title?: string;
  height?: number;
  className?: string;
}> = ({ data, title = "Performance Trend", height = 300, className }) => {
  const { theme } = useUserRole();

  return (
    <Card className={className}>
      {title && (
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
      )}
      <div className="p-6">
        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
            <XAxis 
              dataKey="date" 
              stroke="#a0a0a0"
              fontSize={12}
            />
            <YAxis 
              stroke="#a0a0a0"
              fontSize={12}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="score"
              stroke={theme.primary[500]}
              strokeWidth={3}
              dot={{ fill: theme.primary[500], strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: theme.primary[400], strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

// Quiz Performance Bar Chart
interface QuizPerformanceData {
  quizTitle: string;
  averageScore: number;
  attempts: number;
  completionRate: number;
}

export const QuizPerformanceBarChart: React.FC<{
  data: QuizPerformanceData[];
  title?: string;
  height?: number;
  className?: string;
}> = ({ data, title = "Quiz Performance", height = 300, className }) => {
  const { theme } = useUserRole();

  return (
    <Card className={className}>
      {title && (
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
      )}
      <div className="p-6">
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
            <XAxis 
              dataKey="quizTitle" 
              stroke="#a0a0a0"
              fontSize={12}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              stroke="#a0a0a0"
              fontSize={12}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar
              dataKey="averageScore"
              fill={theme.primary[500]}
              name="Average Score"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

// Difficulty Distribution Pie Chart
interface DifficultyData {
  name: string;
  value: number;
  color: string;
}

export const DifficultyDistributionChart: React.FC<{
  data: DifficultyData[];
  title?: string;
  height?: number;
  className?: string;
}> = ({ data, title = "Difficulty Distribution", height = 300, className }) => {
  return (
    <Card className={className}>
      {title && (
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
      )}
      <div className="p-6">
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={(entry: any) => `${entry.name} ${(entry.percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

// KPI Card with chart
export const KpiCard: React.FC<{
  title: string;
  value: string | number;
  change?: { value: number; trend: 'up' | 'down' | 'neutral' };
  icon?: React.ReactNode;
  chart?: React.ReactNode;
  description?: string;
  className?: string;
}> = ({ title, value, change, icon, chart, description, className }) => {
  const getTrendColor = (trend: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return 'text-success-400';
      case 'down':
        return 'text-danger-400';
      default:
        return 'text-gray-400';
    }
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'neutral') => {
    switch (trend) {
      case 'up':
        return '↗';
      case 'down':
        return '↘';
      default:
        return '→';
    }
  };

  return (
    <Card className={cn("relative overflow-hidden", className)}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            {icon && (
              <div className="p-2 bg-primary-500/20 rounded-lg">
                {icon}
              </div>
            )}
            <div>
              <Typography variant="body-sm" color="muted" className="mb-1">
                {title}
              </Typography>
              <Typography variant="h3" weight="bold">
                {value}
              </Typography>
            </div>
          </div>
        </div>

        {change && (
          <div className={cn("flex items-center space-x-2 mb-4", getTrendColor(change.trend))}>
            <span className="text-lg">{getTrendIcon(change.trend)}</span>
            <Typography variant="body-sm" className={getTrendColor(change.trend)}>
              {Math.abs(change.value)}% from last month
            </Typography>
          </div>
        )}

        {description && (
          <Typography variant="caption" color="muted" className="mb-4">
            {description}
          </Typography>
        )}

        {chart && (
          <div className="h-20 -mx-2">
            {chart}
          </div>
        )}
      </div>
    </Card>
  );
};

// Mini Activity Chart (sparkline)
export const ActivitySparkline: React.FC<{
  data: { value: number }[];
  color?: string;
}> = ({ data, color }) => {
  const { theme } = useUserRole();
  const chartColor = color || theme.primary[500];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <Area
          type="monotone"
          dataKey="value"
          stroke={chartColor}
          fill={chartColor}
          fillOpacity={0.3}
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

// Progress Ring Component
export const ProgressRing: React.FC<{
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  children?: React.ReactNode;
}> = ({ 
  percentage, 
  size = 120, 
  strokeWidth = 8, 
  color, 
  children 
}) => {
  const { theme } = useUserRole();
  const ringColor = color || theme.primary[500];
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#4a5568"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-in-out"
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
};