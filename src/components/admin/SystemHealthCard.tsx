'use client';

import { cn } from '@/lib/utils/cn';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  Building2,
  Users,
  FileText,
  Cpu,
  AlertTriangle,
} from 'lucide-react';
import { format } from 'date-fns';

interface SystemHealthProps {
  counts: {
    organizations: number;
    users: number;
    sops: number;
    processingJobs: number;
  };
  recentFailedJobs: Array<{
    id: string;
    job_type: string;
    error_message: string | null;
    created_at: string;
  }>;
  systemStatus: {
    database: 'healthy' | 'degraded' | 'down';
    dbLatencyMs: number;
    timestamp: string;
  };
  loading?: boolean;
}

const statusConfig = {
  healthy: { label: 'Healthy', dotClass: 'bg-green-500', textClass: 'text-green-600 dark:text-green-400' },
  degraded: { label: 'Degraded', dotClass: 'bg-yellow-500', textClass: 'text-yellow-600 dark:text-yellow-400' },
  down: { label: 'Down', dotClass: 'bg-red-500', textClass: 'text-red-600 dark:text-red-400' },
};

export function SystemHealthCard({
  counts,
  recentFailedJobs,
  systemStatus,
  loading,
}: SystemHealthProps) {
  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-[100px] rounded-xl" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[100px] rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-[200px] rounded-xl" />
      </div>
    );
  }

  const config = statusConfig[systemStatus.database];

  return (
    <div className="space-y-6">
      {/* System Status */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn('h-3 w-3 rounded-full', config.dotClass)} />
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                System Status
              </h3>
              <p className={cn('text-sm font-medium', config.textClass)}>
                {config.label}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-[var(--text-tertiary)]">DB Latency</p>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {systemStatus.dbLatencyMs}ms
            </p>
          </div>
        </div>
      </div>

      {/* Count Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-950/30">
              <Building2 className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            </div>
            <div>
              <p className="text-xs text-[var(--text-tertiary)]">Organizations</p>
              <p className="text-xl font-bold text-[var(--text-primary)]">
                {counts.organizations}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/30">
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-[var(--text-tertiary)]">Users</p>
              <p className="text-xl font-bold text-[var(--text-primary)]">
                {counts.users}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-950/30">
              <FileText className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-[var(--text-tertiary)]">SOPs</p>
              <p className="text-xl font-bold text-[var(--text-primary)]">
                {counts.sops}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 dark:bg-orange-950/30">
              <Cpu className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-xs text-[var(--text-tertiary)]">Jobs</p>
              <p className="text-xl font-bold text-[var(--text-primary)]">
                {counts.processingJobs}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Failed Jobs */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
        <h3 className="mb-4 text-sm font-semibold text-[var(--text-primary)]">
          Recent Failed Jobs (24h)
        </h3>
        {recentFailedJobs.length === 0 ? (
          <p className="py-4 text-center text-sm text-[var(--text-tertiary)]">
            No failed jobs in the last 24 hours
          </p>
        ) : (
          <div className="space-y-2">
            {recentFailedJobs.slice(0, 10).map((job) => (
              <div
                key={job.id}
                className="flex items-start gap-3 rounded-lg bg-[var(--bg-secondary)] p-3"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-400">
                      {job.job_type}
                    </span>
                    <span className="text-xs text-[var(--text-tertiary)]">
                      {format(new Date(job.created_at), 'MMM d, HH:mm')}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-[var(--text-secondary)]">
                    {job.error_message ?? 'Unknown error'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
