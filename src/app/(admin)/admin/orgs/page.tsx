'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Search } from 'lucide-react';
import { DataTable } from '@/components/ui/DataTable';
import type { DataTableColumn } from '@/components/ui/DataTable';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { format } from 'date-fns';

interface OrgRow {
  id: string;
  name: string;
  subscription_plan: string;
  subscription_status: string;
  sops_used_this_month: number;
  created_at: string;
  stats: {
    userCount: number;
    sopCount: number;
    totalViews: number;
  };
  [key: string]: unknown;
}

const planBadgeColors: Record<string, string> = {
  free: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  starter: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  growth: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  enterprise: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
};

const statusBadgeColors: Record<string, string> = {
  active: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  past_due: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
  canceled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  trialing: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
};

export default function AdminOrgsPage() {
  const router = useRouter();
  const [orgs, setOrgs] = useState<OrgRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrgs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (planFilter) params.set('plan', planFilter);
      if (statusFilter) params.set('status', statusFilter);

      const res = await fetch(`/api/admin/orgs?${params.toString()}`);
      const json = (await res.json()) as { data?: { organizations: OrgRow[] } };
      setOrgs(json.data?.organizations ?? []);
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, [search, planFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchOrgs, 300);
    return () => clearTimeout(timer);
  }, [fetchOrgs]);

  const columns: DataTableColumn<OrgRow>[] = [
    {
      key: 'name',
      header: 'Organization',
      sortable: true,
      render: (row) => (
        <span className="font-medium text-[var(--text-primary)]">{row.name}</span>
      ),
    },
    {
      key: 'subscription_plan',
      header: 'Plan',
      sortable: true,
      render: (row) => (
        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${planBadgeColors[row.subscription_plan] ?? ''}`}>
          {row.subscription_plan}
        </span>
      ),
    },
    {
      key: 'subscription_status',
      header: 'Status',
      sortable: true,
      render: (row) => (
        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusBadgeColors[row.subscription_status] ?? ''}`}>
          {row.subscription_status}
        </span>
      ),
    },
    {
      key: 'stats.userCount',
      header: 'Users',
      sortable: true,
      render: (row) => <span>{row.stats.userCount}</span>,
    },
    {
      key: 'stats.sopCount',
      header: 'SOPs',
      sortable: true,
      render: (row) => <span>{row.stats.sopCount}</span>,
    },
    {
      key: 'created_at',
      header: 'Created',
      sortable: true,
      render: (row) => (
        <span className="text-sm text-[var(--text-secondary)]">
          {format(new Date(row.created_at), 'MMM d, yyyy')}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Organizations</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage all organizations on the platform
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="text"
            placeholder="Search organizations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] py-2 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>
        <select
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-brand-500 focus:outline-none"
        >
          <option value="">All Plans</option>
          <option value="free">Free</option>
          <option value="starter">Starter</option>
          <option value="growth">Growth</option>
          <option value="enterprise">Enterprise</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-brand-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="past_due">Past Due</option>
          <option value="canceled">Canceled</option>
          <option value="trialing">Trialing</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <Skeleton className="h-[400px] rounded-xl" />
      ) : orgs.length === 0 ? (
        <EmptyState
          icon={Building2}
          headline="No organizations found"
          description="Try adjusting your search or filter criteria."
        />
      ) : (
        <DataTable
          columns={columns}
          data={orgs}
          pageSize={15}
          onRowClick={(row) => router.push(`/admin/orgs/${row.id}`)}
        />
      )}
    </div>
  );
}
