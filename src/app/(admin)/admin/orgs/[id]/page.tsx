'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  Users,
  FileText,
  Save,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';
import { format } from 'date-fns';
import type { Organization, UserProfile, ProcessingJob } from '@/types/database';

interface OrgDetail {
  organization: Organization;
  users: Array<Pick<UserProfile, 'id' | 'full_name' | 'avatar_url' | 'role' | 'is_superadmin' | 'created_at'>>;
  sopCounts: {
    draft: number;
    review: number;
    published: number;
    archived: number;
    total: number;
  };
  recentJobs: Array<Pick<ProcessingJob, 'id' | 'job_type' | 'status' | 'progress' | 'progress_message' | 'error_message' | 'started_at' | 'completed_at' | 'created_at'>>;
}

export default function AdminOrgDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<OrgDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editPlan, setEditPlan] = useState('');
  const [editStatus, setEditStatus] = useState('');

  const fetchOrg = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/orgs/${params.id}`);
      const json = (await res.json()) as { data?: OrgDetail };
      if (json.data) {
        setData(json.data);
        setEditPlan(json.data.organization.subscription_plan);
        setEditStatus(json.data.organization.subscription_status);
      }
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    fetchOrg();
  }, [fetchOrg]);

  async function handleSave() {
    if (!data) return;
    setSaving(true);
    try {
      await fetch(`/api/admin/orgs/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription_plan: editPlan,
          subscription_status: editStatus,
        }),
      });
      await fetchOrg();
    } catch {
      // silent fail
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48 rounded-lg" />
        <Skeleton className="h-[200px] rounded-xl" />
        <Skeleton className="h-[300px] rounded-xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-12 text-center text-[var(--text-secondary)]">
        Organization not found.
      </div>
    );
  }

  const org = data.organization;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push('/admin/orgs')}
          className="rounded-lg p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{org.name}</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Created {format(new Date(org.created_at), 'MMMM d, yyyy')}
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[var(--text-tertiary)]" />
            <span className="text-sm text-[var(--text-secondary)]">Users</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{data.users.length}</p>
        </div>
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[var(--text-tertiary)]" />
            <span className="text-sm text-[var(--text-secondary)]">Total SOPs</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{data.sopCounts.total}</p>
        </div>
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[var(--text-tertiary)]" />
            <span className="text-sm text-[var(--text-secondary)]">Used This Month</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{org.sops_used_this_month}</p>
        </div>
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[var(--text-tertiary)]" />
            <span className="text-sm text-[var(--text-secondary)]">Published</span>
          </div>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{data.sopCounts.published}</p>
        </div>
      </div>

      {/* Subscription Management */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
        <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">
          Subscription
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">
              Plan
            </label>
            <select
              value={editPlan}
              onChange={(e) => setEditPlan(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-brand-500 focus:outline-none"
            >
              <option value="free">Free</option>
              <option value="starter">Starter</option>
              <option value="growth">Growth</option>
              <option value="enterprise">Enterprise</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">
              Status
            </label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-brand-500 focus:outline-none"
            >
              <option value="active">Active</option>
              <option value="past_due">Past Due</option>
              <option value="canceled">Canceled</option>
              <option value="trialing">Trialing</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          {org.stripe_customer_id && (
            <span className="text-xs text-[var(--text-tertiary)]">
              Stripe: {org.stripe_customer_id}
            </span>
          )}
        </div>
      </div>

      {/* Team Members */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
        <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">
          Team Members ({data.users.length})
        </h2>
        {data.users.length === 0 ? (
          <p className="text-sm text-[var(--text-tertiary)]">No users in this organization</p>
        ) : (
          <div className="space-y-2">
            {data.users.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between rounded-lg bg-[var(--bg-secondary)] p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-medium text-brand-700 dark:bg-brand-900 dark:text-brand-300">
                    {(u.full_name || 'U')
                      .split(' ')
                      .filter(Boolean)
                      .map((n) => n[0])
                      .join('')
                      .toUpperCase()
                      .slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {u.full_name ?? 'Unknown'}
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)]">
                      Joined {format(new Date(u.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[var(--bg-tertiary)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                    {u.role}
                  </span>
                  {u.is_superadmin && (
                    <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                      superadmin
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SOP Status Breakdown */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
        <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">
          SOP Status Breakdown
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(['draft', 'review', 'published', 'archived'] as const).map((status) => (
            <div key={status} className="rounded-lg bg-[var(--bg-secondary)] p-3 text-center">
              <p className="text-2xl font-bold text-[var(--text-primary)]">
                {data.sopCounts[status]}
              </p>
              <p className="text-xs capitalize text-[var(--text-secondary)]">{status}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Jobs */}
      {data.recentJobs.length > 0 && (
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5">
          <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">
            Recent Processing Jobs
          </h2>
          <div className="space-y-2">
            {data.recentJobs.slice(0, 10).map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between rounded-lg bg-[var(--bg-secondary)] p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded bg-[var(--bg-tertiary)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                    {job.job_type}
                  </span>
                  <span className="text-xs text-[var(--text-tertiary)]">
                    {format(new Date(job.created_at), 'MMM d, HH:mm')}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    job.status === 'completed'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                      : job.status === 'failed'
                        ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                        : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                  }`}
                >
                  {job.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
