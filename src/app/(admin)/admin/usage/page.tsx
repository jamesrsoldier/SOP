'use client';

import { useState, useEffect, useCallback } from 'react';
import { UsageChart } from '@/components/admin/UsageChart';
import { StatCard } from '@/components/ui/StatCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { FileText, Layers, Award } from 'lucide-react';

interface UsageData {
  sopsPerDay: Array<{ date: string; count: number }>;
  inputMethodBreakdown: Record<string, number>;
  jobStats: {
    totalJobs: number;
    statusCounts: Record<string, number>;
    avgCompletionSeconds: number;
  };
  departmentStats: {
    departments: Array<{ id: string; name: string; sopCount: number }>;
    unassignedSops: number;
  };
  quizStats: {
    totalAttempts: number;
    avgScore: number;
  };
}

export default function AdminUsagePage() {
  const [data, setData] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/usage');
      const json = (await res.json()) as { data?: UsageData };
      if (json.data) setData(json.data);
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalSops = Object.values(data?.inputMethodBreakdown ?? {}).reduce((sum, c) => sum + c, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Usage Analytics</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Platform usage metrics, processing stats, and engagement
        </p>
      </div>

      {/* Quick Stats */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[120px] rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Total SOPs Created"
            value={totalSops}
            icon={FileText}
          />
          <StatCard
            label="Processing Jobs"
            value={data?.jobStats.totalJobs ?? 0}
            icon={Layers}
          />
          <StatCard
            label="Quiz Attempts"
            value={data?.quizStats.totalAttempts ?? 0}
            icon={Award}
          />
          <StatCard
            label="Avg Quiz Score"
            value={`${data?.quizStats.avgScore ?? 0}%`}
            icon={Award}
            trend={(data?.quizStats.avgScore ?? 0) > 70 ? 'up' : 'neutral'}
          />
        </div>
      )}

      {/* Charts */}
      <UsageChart
        sopsPerDay={data?.sopsPerDay ?? []}
        inputMethodBreakdown={data?.inputMethodBreakdown ?? {}}
        jobStats={data?.jobStats ?? { totalJobs: 0, statusCounts: {}, avgCompletionSeconds: 0 }}
        loading={loading}
      />

      {/* Department Stats */}
      {!loading && data && (
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
          <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">
            Department Popularity
          </h3>
          {data.departmentStats.departments.length === 0 ? (
            <p className="text-sm text-[var(--text-tertiary)]">No department data yet</p>
          ) : (
            <div className="space-y-2">
              {data.departmentStats.departments.slice(0, 10).map((dept) => (
                <div key={dept.id} className="flex items-center justify-between">
                  <span className="text-sm text-[var(--text-primary)]">{dept.name}</span>
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-32 overflow-hidden rounded-full bg-[var(--bg-tertiary)]">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{
                          width: `${totalSops > 0 ? (dept.sopCount / totalSops) * 100 : 0}%`,
                        }}
                      />
                    </div>
                    <span className="w-8 text-right text-sm font-medium text-[var(--text-secondary)]">
                      {dept.sopCount}
                    </span>
                  </div>
                </div>
              ))}
              {data.departmentStats.unassignedSops > 0 && (
                <div className="flex items-center justify-between text-[var(--text-tertiary)]">
                  <span className="text-sm">Unassigned</span>
                  <span className="text-sm font-medium">{data.departmentStats.unassignedSops}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
