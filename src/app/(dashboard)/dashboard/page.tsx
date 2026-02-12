import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  FileText,
  Send,
  Clock,
  FolderOpen,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { SOP } from '@/types/database';

interface StatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}

function StatCard({ label, value, icon, color }: StatCardProps) {
  return (
    <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold text-[var(--text-primary)]">
            {value}
          </p>
        </div>
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-primary)] bg-[var(--bg-primary)] px-6 py-16">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-950/50">
        <FileText className="h-8 w-8 text-brand-600 dark:text-brand-400" />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">
        No SOPs yet
      </h3>
      <p className="mb-6 max-w-sm text-center text-sm text-[var(--text-secondary)]">
        Create your first Standard Operating Procedure to get started. You can
        record audio, paste text, or use our guided wizard.
      </p>
      <Link
        href="/sops/new"
        className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
      >
        <Plus className="h-4 w-4" />
        Create Your First SOP
      </Link>
    </div>
  );
}

const statusColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  review:
    'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
  published:
    'bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300',
  archived: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
};

export default async function DashboardPage() {
  const supabase = await getSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch user profile to get org_id
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('org_id')
    .eq('id', user.id)
    .single();

  if (!profile?.org_id) {
    redirect('/onboarding');
  }

  const orgId = profile.org_id;

  // Fetch counts in parallel
  const [totalResult, publishedResult, reviewResult, deptResult, recentResult] =
    await Promise.all([
      supabase
        .from('sops')
        .select('id', { count: 'exact', head: true })
        .eq('org_id', orgId),
      supabase
        .from('sops')
        .select('id', { count: 'exact', head: true })
        .eq('org_id', orgId)
        .eq('status', 'published'),
      supabase
        .from('sops')
        .select('id', { count: 'exact', head: true })
        .eq('org_id', orgId)
        .eq('status', 'review'),
      supabase
        .from('departments')
        .select('id', { count: 'exact', head: true })
        .eq('org_id', orgId),
      supabase
        .from('sops')
        .select('id, title, status, updated_at, department_id')
        .eq('org_id', orgId)
        .order('updated_at', { ascending: false })
        .limit(5),
    ]);

  const totalSOPs = totalResult.count ?? 0;
  const publishedSOPs = publishedResult.count ?? 0;
  const reviewSOPs = reviewResult.count ?? 0;
  const totalDepts = deptResult.count ?? 0;
  const recentSOPs = (recentResult.data ?? []) as Pick<
    SOP,
    'id' | 'title' | 'status' | 'updated_at' | 'department_id'
  >[];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Overview of your SOPs and organization
          </p>
        </div>
        <Link
          href="/sops/new"
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          Create New SOP
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total SOPs"
          value={totalSOPs}
          icon={<FileText className="h-6 w-6 text-brand-600" />}
          color="bg-brand-50 dark:bg-brand-950/50"
        />
        <StatCard
          label="Published"
          value={publishedSOPs}
          icon={<Send className="h-6 w-6 text-blue-600 dark:text-blue-400" />}
          color="bg-blue-50 dark:bg-blue-950/50"
        />
        <StatCard
          label="In Review"
          value={reviewSOPs}
          icon={
            <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
          }
          color="bg-amber-50 dark:bg-amber-950/50"
        />
        <StatCard
          label="Departments"
          value={totalDepts}
          icon={
            <FolderOpen className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          }
          color="bg-purple-50 dark:bg-purple-950/50"
        />
      </div>

      {/* Recent SOPs or empty state */}
      {totalSOPs === 0 ? (
        <EmptyState />
      ) : (
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)]">
          <div className="flex items-center justify-between border-b border-[var(--border-primary)] px-6 py-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Recent SOPs
            </h2>
            <Link
              href="/sops"
              className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-[var(--border-secondary)]">
            {recentSOPs.map((sop) => (
              <Link
                key={sop.id}
                href={`/sops/${sop.id}`}
                className="flex items-center justify-between px-6 py-4 transition-colors hover:bg-[var(--bg-secondary)]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                    {sop.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
                    Updated{' '}
                    {new Date(sop.updated_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <span
                  className={`ml-4 inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusColors[sop.status] ?? statusColors.draft}`}
                >
                  {sop.status}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
