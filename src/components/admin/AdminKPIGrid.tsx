'use client';

import {
  DollarSign,
  Building2,
  FileText,
  Users,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { Skeleton } from '@/components/ui/Skeleton';

export interface AdminKPIs {
  mrr: number;
  activeOrgs: number;
  totalSOPs: number;
  sopsThisMonth: number;
  totalUsers: number;
  conversionRate: number;
  avgSOPsPerOrg: number;
  paidOrgs: number;
}

interface AdminKPIGridProps {
  data: AdminKPIs | null;
  loading?: boolean;
}

function formatCurrency(value: number): string {
  return `$${value.toLocaleString()}`;
}

export function AdminKPIGrid({ data, loading }: AdminKPIGridProps) {
  if (loading || !data) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-[120px] rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        label="Monthly Recurring Revenue"
        value={formatCurrency(data.mrr)}
        icon={DollarSign}
        trend={data.mrr > 0 ? 'up' : 'neutral'}
        trendValue={`$${(data.mrr * 12).toLocaleString()} ARR`}
      />
      <StatCard
        label="Active Organizations"
        value={data.activeOrgs}
        icon={Building2}
      />
      <StatCard
        label="SOPs This Month"
        value={data.sopsThisMonth}
        icon={FileText}
      />
      <StatCard
        label="Total Users"
        value={data.totalUsers}
        icon={Users}
      />
      <StatCard
        label="Conversion Rate"
        value={`${data.conversionRate}%`}
        icon={TrendingUp}
        trend={data.conversionRate > 10 ? 'up' : data.conversionRate > 0 ? 'neutral' : 'down'}
        trendValue={`${data.paidOrgs} paid orgs`}
      />
      <StatCard
        label="Avg SOPs / Org"
        value={data.avgSOPsPerOrg.toFixed(1)}
        icon={BarChart3}
      />
      <StatCard
        label="Total SOPs"
        value={data.totalSOPs}
        icon={FileText}
      />
      <StatCard
        label="Paid Organizations"
        value={data.paidOrgs}
        icon={Building2}
        trend={data.paidOrgs > 0 ? 'up' : 'neutral'}
        trendValue={`of ${data.activeOrgs} total`}
      />
    </div>
  );
}
