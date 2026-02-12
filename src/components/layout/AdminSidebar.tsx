'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Users,
  DollarSign,
  Activity,
  Server,
  ChevronsLeft,
  ChevronsRight,
  ArrowLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface AdminSidebarProps {
  user: { fullName: string; email: string };
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const navItems = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/orgs', label: 'Organizations', icon: Building2 },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/revenue', label: 'Revenue', icon: DollarSign },
  { href: '/admin/usage', label: 'Usage', icon: Activity },
  { href: '/admin/system', label: 'System', icon: Server },
];

export function AdminSidebar({
  user,
  collapsed,
  onToggleCollapse,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        'flex h-screen flex-col border-r border-[var(--border-primary)] bg-[var(--bg-primary)] transition-[width] duration-200',
        collapsed ? 'w-[68px]' : 'w-[260px]'
      )}
    >
      {/* Logo area */}
      <div className="flex h-16 items-center justify-between border-b border-[var(--border-primary)] px-4">
        {!collapsed && (
          <Link href="/admin" className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600">
              <span className="text-sm font-bold text-white">S</span>
            </div>
            <span className="text-lg font-bold text-[var(--text-primary)]">
              SOPForge
            </span>
            <span className="rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-700 dark:bg-brand-900 dark:text-brand-300">
              Admin
            </span>
          </Link>
        )}
        {collapsed && (
          <Link
            href="/admin"
            className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600"
          >
            <span className="text-sm font-bold text-white">S</span>
          </Link>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/admin' && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]',
                    collapsed && 'justify-center px-2'
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon
                    className={cn(
                      'h-5 w-5 shrink-0',
                      isActive
                        ? 'text-brand-600 dark:text-brand-400'
                        : 'text-[var(--text-tertiary)]'
                    )}
                  />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Back to App link */}
      <div className="border-t border-[var(--border-primary)] px-3 py-2">
        <Link
          href="/dashboard"
          className={cn(
            'flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]',
            collapsed && 'justify-center px-2'
          )}
          title={collapsed ? 'Back to App' : undefined}
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Back to App</span>}
        </Link>
      </div>

      {/* Collapse toggle */}
      <div className="border-t border-[var(--border-primary)] px-3 py-2">
        <button
          onClick={onToggleCollapse}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronsRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronsLeft className="h-4 w-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>

      {/* User section */}
      <div className="border-t border-[var(--border-primary)] p-3">
        <div
          className={cn(
            'flex items-center gap-3',
            collapsed && 'justify-center'
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-medium text-brand-700 dark:bg-brand-900 dark:text-brand-300">
            {user.fullName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()
              .slice(0, 2)}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                {user.fullName}
              </p>
              <p className="truncate text-xs text-[var(--text-tertiary)]">
                {user.email}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
