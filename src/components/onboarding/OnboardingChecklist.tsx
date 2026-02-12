'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Circle,
  X,
  ChevronDown,
  ChevronUp,
  Building2,
  FolderOpen,
  Image,
  FileText,
  GitBranch,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { ProgressBar } from '@/components/ui/ProgressBar';

// ============================================================
// Types
// ============================================================

interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
  href?: string;
  icon: React.ElementType;
}

// ============================================================
// Component
// ============================================================

function OnboardingChecklist() {
  const router = useRouter();
  const [items, setItems] = useState<ChecklistItem[]>([
    {
      id: 'company',
      label: 'Company profile',
      completed: false,
      href: '/settings',
      icon: Building2,
    },
    {
      id: 'departments',
      label: 'Departments',
      completed: false,
      href: '/departments',
      icon: FolderOpen,
    },
    {
      id: 'logo',
      label: 'Logo uploaded',
      completed: false,
      href: '/settings',
      icon: Image,
    },
    {
      id: 'first_sop',
      label: 'First SOP created',
      completed: false,
      href: '/sops/new',
      icon: FileText,
    },
    {
      id: 'flowchart',
      label: 'Generated flowchart',
      completed: false,
      icon: GitBranch,
    },
    {
      id: 'invite',
      label: 'Invite team member',
      completed: false,
      href: '/settings/team',
      icon: Users,
    },
  ]);
  const [dismissed, setDismissed] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch checklist status from Supabase
  useEffect(() => {
    async function fetchStatus() {
      try {
        const supabase = getSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setLoading(false);
          return;
        }

        const { data: profile } = await supabase
          .from('user_profiles')
          .select('org_id')
          .eq('id', user.id)
          .single();

        if (!profile?.org_id) {
          setLoading(false);
          return;
        }

        const orgId = profile.org_id;

        // Fetch org details
        const { data: org } = await supabase
          .from('organizations')
          .select('name, logo_url, onboarding_completed')
          .eq('id', orgId)
          .single();

        // If onboarding already dismissed, check localStorage
        const dismissedKey = `onboarding_checklist_dismissed_${orgId}`;
        if (typeof window !== 'undefined' && localStorage.getItem(dismissedKey) === 'true') {
          setDismissed(true);
          setLoading(false);
          return;
        }

        // Fetch departments count
        const { count: deptCount } = await supabase
          .from('departments')
          .select('*', { count: 'exact', head: true })
          .eq('org_id', orgId);

        // Fetch SOPs count
        const { count: sopCount } = await supabase
          .from('sops')
          .select('*', { count: 'exact', head: true })
          .eq('org_id', orgId);

        // Check for flowcharts
        const { count: flowchartCount } = await supabase
          .from('sops')
          .select('*', { count: 'exact', head: true })
          .eq('org_id', orgId)
          .not('flowchart_svg', 'is', null);

        // Fetch team members count
        const { count: memberCount } = await supabase
          .from('user_profiles')
          .select('*', { count: 'exact', head: true })
          .eq('org_id', orgId);

        setItems((prev) =>
          prev.map((item) => {
            switch (item.id) {
              case 'company':
                return {
                  ...item,
                  completed: !!(org?.name && org.name.trim().length > 0),
                };
              case 'departments':
                return { ...item, completed: (deptCount ?? 0) > 0 };
              case 'logo':
                return {
                  ...item,
                  completed: !!(org?.logo_url && org.logo_url.length > 0),
                };
              case 'first_sop':
                return { ...item, completed: (sopCount ?? 0) > 0 };
              case 'flowchart':
                return { ...item, completed: (flowchartCount ?? 0) > 0 };
              case 'invite':
                return { ...item, completed: (memberCount ?? 0) > 1 };
              default:
                return item;
            }
          })
        );
      } catch {
        // Silently fail — checklist is non-critical
      } finally {
        setLoading(false);
      }
    }

    fetchStatus();
  }, []);

  const handleDismiss = useCallback(async () => {
    setDismissed(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('org_id')
          .eq('id', user.id)
          .single();
        if (profile?.org_id && typeof window !== 'undefined') {
          localStorage.setItem(
            `onboarding_checklist_dismissed_${profile.org_id}`,
            'true'
          );
        }
      }
    } catch {
      // Non-critical
    }
  }, []);

  const handleItemClick = useCallback(
    (href?: string) => {
      if (href) {
        router.push(href);
      }
    },
    [router]
  );

  // Don't render if dismissed or loading
  if (dismissed || loading) return null;

  const completedCount = items.filter((i) => i.completed).length;
  const totalCount = items.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  // If all items completed, don't show
  if (completedCount === totalCount) return null;

  return (
    <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="flex flex-1 items-center gap-2 text-left"
        >
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Getting Started
          </h3>
          <span className="text-xs text-[var(--text-tertiary)]">
            {completedCount}/{totalCount}
          </span>
          {collapsed ? (
            <ChevronDown className="ml-auto h-4 w-4 text-[var(--text-tertiary)]" />
          ) : (
            <ChevronUp className="ml-auto h-4 w-4 text-[var(--text-tertiary)]" />
          )}
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          className="ml-2 rounded p-1 text-[var(--text-tertiary)] transition-colors hover:bg-gray-100 hover:text-[var(--text-primary)] dark:hover:bg-gray-800"
          aria-label="Dismiss checklist"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="px-4 pb-3">
        <ProgressBar value={progressPercent} />
      </div>

      {/* Checklist items */}
      {!collapsed && (
        <div className="border-t border-[var(--border-primary)] px-2 py-2">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleItemClick(item.href)}
                disabled={item.completed || !item.href}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                  item.completed
                    ? 'text-[var(--text-tertiary)]'
                    : item.href
                      ? 'text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                      : 'text-[var(--text-secondary)] cursor-default'
                )}
              >
                {item.completed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-500" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
                )}
                <Icon className="h-4 w-4 shrink-0" />
                <span className={cn(item.completed && 'line-through')}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export { OnboardingChecklist };
