'use client';

import { useState, useEffect, useCallback } from 'react';
import { RevenueChart } from '@/components/admin/RevenueChart';
import { StatCard } from '@/components/ui/StatCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { DollarSign, Building2, TrendingUp, Calendar } from 'lucide-react';

interface RevenueData {
  mrr: number;
  planDistribution: Record<string, number>;
  conversionRate: number;
  revenueHistory: Array<{ month: string; revenue: number }>;
  summary: {
    totalOrgs: number;
    paidOrgs: number;
    freeOrgs: number;
    arr: number;
  };
}

export default function AdminRevenuePage() {
  const [data, setData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/revenue');
      const json = (await res.json()) as { data?: RevenueData };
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Revenue</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Financial metrics and subscription analytics
        </p>
      </div>

      {/* Revenue KPIs */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[120px] rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Monthly Recurring Revenue"
            value={`$${(data?.mrr ?? 0).toLocaleString()}`}
            icon={DollarSign}
          />
          <StatCard
            label="Annual Run Rate"
            value={`$${(data?.summary.arr ?? 0).toLocaleString()}`}
            icon={Calendar}
          />
          <StatCard
            label="Conversion Rate"
            value={`${data?.conversionRate ?? 0}%`}
            icon={TrendingUp}
            trend={(data?.conversionRate ?? 0) > 10 ? 'up' : 'neutral'}
            trendValue={`${data?.summary.paidOrgs ?? 0} paid`}
          />
          <StatCard
            label="Total Organizations"
            value={data?.summary.totalOrgs ?? 0}
            icon={Building2}
            trendValue={`${data?.summary.freeOrgs ?? 0} free`}
          />
        </div>
      )}

      {/* Charts */}
      <RevenueChart
        revenueHistory={data?.revenueHistory ?? []}
        planDistribution={data?.planDistribution ?? {}}
        loading={loading}
      />
    </div>
  );
}
