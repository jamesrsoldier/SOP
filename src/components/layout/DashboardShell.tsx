'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import type { UserRole } from '@/types/database';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';

export interface DashboardUser {
  id: string;
  email: string;
  avatarUrl: string | null;
  fullName: string;
  role: UserRole;
}

interface DashboardShellProps {
  user: DashboardUser;
  orgName: string;
  children: ReactNode;
}

export function DashboardShell({ user, orgName, children }: DashboardShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-secondary)]">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex">
        <Sidebar
          user={user}
          orgName={orgName}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        />
      </div>

      {/* Mobile navigation overlay */}
      <MobileNav
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        user={user}
        orgName={orgName}
      />

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          user={user}
          onMenuClick={() => setMobileNavOpen(true)}
        />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
