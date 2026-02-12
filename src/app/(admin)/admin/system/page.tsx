'use client';

import { useState, useEffect, useCallback } from 'react';
import { SystemHealthCard } from '@/components/admin/SystemHealthCard';
import { RotateCcw, ClipboardList } from 'lucide-react';
import { format } from 'date-fns';

interface SystemData {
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
}

interface AuditLogEntry {
  id: string;
  admin_user_id: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  created_at: string;
}

export default function AdminSystemPage() {
  const [data, setData] = useState<SystemData | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/system');
      const json = (await res.json()) as {
        data?: SystemData & { recentAuditLogs?: AuditLogEntry[] };
      };
      if (json.data) {
        setData({
          counts: json.data.counts,
          recentFailedJobs: json.data.recentFailedJobs,
          systemStatus: json.data.systemStatus,
        });
        setAuditLogs(json.data.recentAuditLogs ?? []);
      }
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function handleResetUsage() {
    if (!confirm('Reset usage counters for all organizations? This cannot be undone.')) return;
    setResetting(true);
    try {
      await fetch('/api/admin/system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset_usage_counters' }),
      });
      await fetchData();
    } catch {
      // silent fail
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">System</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          System health, admin actions, and audit logs
        </p>
      </div>

      {/* System Health */}
      <SystemHealthCard
        counts={data?.counts ?? { organizations: 0, users: 0, sops: 0, processingJobs: 0 }}
        recentFailedJobs={data?.recentFailedJobs ?? []}
        systemStatus={data?.systemStatus ?? { database: 'healthy', dbLatencyMs: 0, timestamp: '' }}
        loading={loading}
      />

      {/* Admin Actions */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
        <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">
          Admin Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleResetUsage}
            disabled={resetting}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-tertiary)] disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" />
            {resetting ? 'Resetting...' : 'Reset Usage Counters'}
          </button>
        </div>
      </div>

      {/* Audit Log */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
        <div className="mb-4 flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-[var(--text-tertiary)]" />
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Recent Audit Log
          </h2>
        </div>
        {auditLogs.length === 0 ? (
          <p className="py-4 text-center text-sm text-[var(--text-tertiary)]">
            No audit log entries yet
          </p>
        ) : (
          <div className="space-y-2">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-lg bg-[var(--bg-secondary)] p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded bg-[var(--bg-tertiary)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                    {log.action}
                  </span>
                  {log.target_type && (
                    <span className="text-xs text-[var(--text-tertiary)]">
                      {log.target_type}
                      {log.target_id ? ` : ${log.target_id.slice(0, 8)}...` : ''}
                    </span>
                  )}
                </div>
                <span className="text-xs text-[var(--text-tertiary)]">
                  {format(new Date(log.created_at), 'MMM d, HH:mm:ss')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
