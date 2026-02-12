'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminKPIGrid } from '@/components/admin/AdminKPIGrid';
import { RevenueChart } from '@/components/admin/RevenueChart';
import type { AdminKPIs } from '@/components/admin/AdminKPIGrid';

interface RevenueData {
  mrr: number;
  planDistribution: Record<string, number>;
  conversionRate: number;
  revenueHistory: Array<{ month: string; revenue: number }>;
  summary: {
    totalOrgs: number;
    paidOrgs: number;
    freeOrgs: number;
  };
}

interface SystemData {
  counts: {
    organizations: number;
    users: number;
    sops: number;
    processingJobs: number;
  };
}

export default function AdminOverviewPage() {
  const [kpis, setKpis] = useState<AdminKPIs | null>(null);
  const [revenueData, setRevenueData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [revenueRes, systemRes, orgsRes] = await Promise.all([
        fetch('/api/admin/revenue'),
        fetch('/api/admin/system'),
        fetch('/api/admin/orgs'),
      ]);

      const revenue = (await revenueRes.json()) as { data?: RevenueData };
      const system = (await systemRes.json()) as { data?: SystemData };
      const orgs = (await orgsRes.json()) as {
        data?: {
          organizations: Array<{ sops_used_this_month: number }>;
          total: number;
        };
      };

      if (revenue.data) {
        setRevenueData(revenue.data);
      }

      const totalOrgs = system.data?.counts.organizations ?? 0;
      const totalSOPs = system.data?.counts.sops ?? 0;
      const totalUsers = system.data?.counts.users ?? 0;
      const sopsThisMonth = (orgs.data?.organizations ?? []).reduce(
        (sum, o) => sum + (o.sops_used_this_month ?? 0),
        0
      );

      setKpis({
        mrr: revenue.data?.mrr ?? 0,
        activeOrgs: totalOrgs,
        totalSOPs,
        sopsThisMonth,
        totalUsers,
        conversionRate: revenue.data?.conversionRate ?? 0,
        avgSOPsPerOrg: totalOrgs > 0 ? Math.round((totalSOPs / totalOrgs) * 10) / 10 : 0,
        paidOrgs: revenue.data?.summary.paidOrgs ?? 0,
      });
    } catch {
      // Silently fail — loading state will remain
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
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Admin Overview
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Platform-wide metrics and performance indicators
        </p>
      </div>

      <AdminKPIGrid data={kpis} loading={loading} />

      <RevenueChart
        revenueHistory={revenueData?.revenueHistory ?? []}
        planDistribution={revenueData?.planDistribution ?? {}}
        loading={loading}
      />
    </div>
  );
}
