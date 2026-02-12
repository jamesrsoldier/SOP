'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText,
  Eye,
  GraduationCap,
  BarChart3,
  TrendingUp,
} from 'lucide-react'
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
  AreaChart,
  Area,
} from 'recharts'
import { StatCard } from '@/components/ui/StatCard'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'

interface AnalyticsData {
  sopCounts: {
    draft: number
    review: number
    published: number
    archived: number
    total: number
  }
  viewsOverTime: Array<{ date: string; views: number }>
  quizStats: {
    averageScore: number
    totalAttempts: number
    recentAttempts: Array<{ score: number; date: string }>
  }
  departmentCoverage: Array<{ name: string; count: number; color: string }>
  topViewedSops: Array<{ id: string; title: string; views: number }>
}

const STATUS_COLORS: Record<string, string> = {
  draft: '#3B82F6',
  review: '#F59E0B',
  published: '#10B981',
  archived: '#6B7280',
}

export default function AnalyticsPage() {
  const router = useRouter()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'))

    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'))
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    fetch('/api/analytics')
      .then(res => res.json())
      .then(result => {
        if (result.data) setData(result.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const textColor = isDark ? '#94a3b8' : '#4b5563'
  const gridColor = isDark ? '#334155' : '#e5e7eb'
  const tooltipBg = isDark ? '#1e293b' : '#ffffff'
  const tooltipBorder = isDark ? '#475569' : '#e5e7eb'

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Analytics</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">SOP usage and team engagement metrics</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    )
  }

  if (!data || data.sopCounts.total === 0) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Analytics</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">SOP usage and team engagement metrics</p>
        </div>
        <EmptyState
          icon={BarChart3}
          headline="No analytics yet"
          description="Analytics appear after your team starts creating and engaging with SOPs."
          actionLabel="Create SOP"
          onAction={() => router.push('/sops/new')}
        />
      </div>
    )
  }

  const totalViews = data.viewsOverTime.reduce((sum, d) => sum + d.views, 0)
  const statusData = [
    { name: 'Draft', value: data.sopCounts.draft, color: STATUS_COLORS.draft },
    { name: 'Review', value: data.sopCounts.review, color: STATUS_COLORS.review },
    { name: 'Published', value: data.sopCounts.published, color: STATUS_COLORS.published },
    { name: 'Archived', value: data.sopCounts.archived, color: STATUS_COLORS.archived },
  ].filter(d => d.value > 0)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderPieLabel = (props: any) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, name, value } = props
    const RADIAN = Math.PI / 180
    const radius = innerRadius + (outerRadius - innerRadius) * 1.4
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)
    return (
      <text x={x} y={y} fill={textColor} textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={12}>
        {name} ({value})
      </text>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Analytics</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">SOP usage and team engagement metrics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total SOPs" value={data.sopCounts.total} icon={FileText} />
        <StatCard label="Published" value={data.sopCounts.published} icon={TrendingUp} />
        <StatCard label="Views (30d)" value={totalViews} icon={Eye} />
        <StatCard
          label="Avg Quiz Score"
          value={data.quizStats.totalAttempts > 0 ? `${data.quizStats.averageScore}%` : 'N/A'}
          icon={GraduationCap}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* SOP Status Bar Chart */}
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
          <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">SOPs by Status</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" tick={{ fill: textColor, fontSize: 12 }} />
              <YAxis tick={{ fill: textColor, fontSize: 12 }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${tooltipBorder}`, borderRadius: 8 }}
                labelStyle={{ color: textColor }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {statusData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Department Coverage Pie */}
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
          <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Department Coverage</h3>
          {data.departmentCoverage.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={data.departmentCoverage}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="count"
                  nameKey="name"
                  label={renderPieLabel}
                >
                  {data.departmentCoverage.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${tooltipBorder}`, borderRadius: 8 }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[280px] items-center justify-center text-sm text-[var(--text-tertiary)]">
              No department data yet
            </div>
          )}
        </div>
      </div>

      {/* Views Over Time */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
        <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Views Over Time (Last 30 Days)</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data.viewsOverTime}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis
              dataKey="date"
              tick={{ fill: textColor, fontSize: 11 }}
              tickFormatter={(d: string) => d.slice(5)}
            />
            <YAxis tick={{ fill: textColor, fontSize: 12 }} allowDecimals={false} />
            <Tooltip
              contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${tooltipBorder}`, borderRadius: 8 }}
              labelStyle={{ color: textColor }}
            />
            <Area type="monotone" dataKey="views" stroke="#10B981" fill="#10B981" fillOpacity={0.15} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top Viewed SOPs */}
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
          <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Most Viewed SOPs</h3>
          {data.topViewedSops.length > 0 ? (
            <ul className="space-y-3">
              {data.topViewedSops.map((sop, i) => (
                <li key={sop.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700 dark:bg-brand-950/50 dark:text-brand-400">
                      {i + 1}
                    </span>
                    <span className="text-sm text-[var(--text-primary)] line-clamp-1">{sop.title}</span>
                  </div>
                  <span className="ml-2 shrink-0 text-sm text-[var(--text-tertiary)]">{sop.views} views</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--text-tertiary)]">No views recorded yet</p>
          )}
        </div>

        {/* Recent Quiz Attempts */}
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
          <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">Recent Quiz Attempts</h3>
          {data.quizStats.recentAttempts.length > 0 ? (
            <ul className="space-y-3">
              {data.quizStats.recentAttempts.map((attempt, i) => (
                <li key={i} className="flex items-center justify-between">
                  <span className="text-sm text-[var(--text-secondary)]">
                    {new Date(attempt.date).toLocaleDateString()}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      attempt.score >= 80
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : attempt.score >= 60
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                    }`}
                  >
                    {attempt.score}%
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--text-tertiary)]">No quiz attempts yet</p>
          )}
        </div>
      </div>
    </div>
  )
}
