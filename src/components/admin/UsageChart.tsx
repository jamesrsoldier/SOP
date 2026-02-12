'use client';

import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Skeleton } from '@/components/ui/Skeleton';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

interface UsageChartProps {
  sopsPerDay: Array<{ date: string; count: number }>;
  inputMethodBreakdown: Record<string, number>;
  jobStats: {
    totalJobs: number;
    statusCounts: Record<string, number>;
    avgCompletionSeconds: number;
  };
  loading?: boolean;
}

const METHOD_COLORS: Record<string, string> = {
  text: '#3B82F6',
  guided: '#10B981',
  document: '#F59E0B',
  audio: '#8B5CF6',
  video: '#EF4444',
  unknown: '#6B7280',
};

const METHOD_LABELS: Record<string, string> = {
  text: 'Paste Text',
  guided: 'Guided Interview',
  document: 'Document Upload',
  audio: 'Audio',
  video: 'Video',
  unknown: 'Unknown',
};

export function UsageChart({ sopsPerDay, inputMethodBreakdown, jobStats, loading }: UsageChartProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-[350px] rounded-xl" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-[300px] rounded-xl" />
          <Skeleton className="h-[300px] rounded-xl" />
        </div>
      </div>
    );
  }

  const textColor = isDark ? '#94a3b8' : '#4b5563';
  const gridColor = isDark ? '#334155' : '#e5e7eb';
  const tooltipBg = isDark ? '#1e293b' : '#ffffff';
  const tooltipBorder = isDark ? '#475569' : '#e5e7eb';

  const pieData = Object.entries(inputMethodBreakdown).map(([method, count]) => ({
    name: METHOD_LABELS[method] ?? method,
    value: count,
    color: METHOD_COLORS[method] ?? '#6B7280',
  }));

  const successRate = jobStats.totalJobs > 0
    ? Math.round(((jobStats.statusCounts['completed'] ?? 0) / jobStats.totalJobs) * 100)
    : 0;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderPieLabel = (props: any) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, name, value } = props;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 1.4;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill={textColor}
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        fontSize={12}
      >
        {name} ({value})
      </text>
    );
  };

  return (
    <div className="space-y-6">
      {/* SOPs Created Per Day */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
        <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">
          SOPs Created Per Day (Last 30 Days)
        </h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={sopsPerDay}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis
              dataKey="date"
              tick={{ fill: textColor, fontSize: 11 }}
              tickFormatter={(v: string) => v.slice(5)}
              interval="preserveStartEnd"
            />
            <YAxis tick={{ fill: textColor, fontSize: 12 }} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: tooltipBg,
                border: `1px solid ${tooltipBorder}`,
                borderRadius: '8px',
                fontSize: '13px',
              }}
            />
            <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Method Breakdown */}
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
          <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">
            Input Method Breakdown
          </h3>
          {pieData.length === 0 ? (
            <p className="py-16 text-center text-sm text-[var(--text-tertiary)]">
              No input method data yet
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={renderPieLabel}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    borderRadius: '8px',
                    fontSize: '13px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Processing Stats */}
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
          <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">
            Processing Stats
          </h3>
          <div className="grid grid-cols-1 gap-4">
            <div className="flex items-center gap-3 rounded-lg bg-[var(--bg-secondary)] p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-[var(--text-secondary)]">Success Rate</p>
                <p className="text-xl font-bold text-[var(--text-primary)]">{successRate}%</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-[var(--bg-secondary)] p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-sm text-[var(--text-secondary)]">Failed Jobs</p>
                <p className="text-xl font-bold text-[var(--text-primary)]">
                  {jobStats.statusCounts['failed'] ?? 0}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-[var(--bg-secondary)] p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-[var(--text-secondary)]">Avg Completion Time</p>
                <p className="text-xl font-bold text-[var(--text-primary)]">
                  {jobStats.avgCompletionSeconds}s
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
