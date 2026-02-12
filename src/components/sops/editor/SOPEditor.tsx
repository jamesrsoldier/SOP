'use client';

import { useState, useCallback, useRef } from 'react';
import {
  Save,
  RefreshCw,
  Send,
  Archive,
  Eye,
  FileText,
  Users,
  Table2,
  ListChecks,
  Footprints,
  AlertTriangle,
  ShieldCheck,
  BookOpen,
  ClipboardList,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils/cn';
import { SectionEditor } from './SectionEditor';
import { DefinitionEditor } from './DefinitionEditor';
import { RoleEditor } from './RoleEditor';
import { RACIMatrixEditor } from './RACIMatrixEditor';
import { PrerequisiteEditor } from './PrerequisiteEditor';
import { StepList } from './StepList';
import { ExceptionEditor } from './ExceptionEditor';
import { QualityAssuranceEditor } from './QualityAssuranceEditor';
import { ClarificationBanner } from './ClarificationBanner';
import type { SOP, SOPContent, SOPStatus, ClarificationItem } from '@/types/database';

interface SOPEditorProps {
  sop: SOP;
  onSave: (content: SOPContent) => Promise<void>;
  onRegenerate: (sectionName: string) => Promise<Record<string, unknown>>;
  onPublish: (status: SOPStatus) => Promise<void>;
  clarifications: ClarificationItem[];
  onResolveClarification: (id: string, answer: string) => void;
  saving?: boolean;
}

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: FileText },
  { id: 'definitions', label: 'Definitions', icon: BookOpen },
  { id: 'roles', label: 'Roles', icon: Users },
  { id: 'raci', label: 'RACI', icon: Table2 },
  { id: 'prerequisites', label: 'Prerequisites', icon: ClipboardList },
  { id: 'steps', label: 'Steps', icon: Footprints },
  { id: 'exceptions', label: 'Exceptions', icon: AlertTriangle },
  { id: 'quality', label: 'Quality Assurance', icon: ShieldCheck },
  { id: 'closing', label: 'Closing', icon: ListChecks },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

const STATUS_CONFIG: Record<
  SOPStatus,
  { label: string; variant: 'default' | 'warning' | 'success' | 'info' }
> = {
  draft: { label: 'Draft', variant: 'default' },
  review: { label: 'In Review', variant: 'warning' },
  published: { label: 'Published', variant: 'success' },
  archived: { label: 'Archived', variant: 'info' },
};

function SOPEditor({
  sop,
  onSave,
  onRegenerate,
  onPublish,
  clarifications,
  onResolveClarification,
  saving = false,
}: SOPEditorProps) {
  const [content, setContent] = useState<SOPContent>(sop.content);
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const roleNames = content.roles.map((r) => r.name).filter(Boolean);

  const handleSave = useCallback(async () => {
    await onSave(content);
  }, [content, onSave]);

  const handleRegenerate = useCallback(
    async (sectionName: string) => {
      await onRegenerate(sectionName);
    },
    [onRegenerate]
  );

  const scrollToSection = useCallback((id: SectionId) => {
    setActiveSection(id);
    const el = sectionRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const setSectionRef = useCallback((id: string) => {
    return (el: HTMLDivElement | null) => {
      sectionRefs.current[id] = el;
    };
  }, []);

  const statusInfo = STATUS_CONFIG[sop.status];
  const unresolvedCount = clarifications.filter((c) => !c.resolved).length;

  return (
    <div className="flex h-full flex-col">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-primary)] bg-[var(--bg-primary)] px-4 py-3 lg:px-6">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold text-[var(--text-primary)] truncate max-w-xs lg:max-w-md">
            {sop.title}
          </h1>
          <Badge variant={statusInfo.variant} size="sm">
            {statusInfo.label}
          </Badge>
          {unresolvedCount > 0 && (
            <Badge variant="warning" size="sm">
              {unresolvedCount} clarification{unresolvedCount !== 1 ? 's' : ''}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          {sop.status === 'draft' && (
            <Button variant="secondary" size="sm" onClick={() => onPublish('review')}>
              <Send className="h-3.5 w-3.5" />
              Submit for Review
            </Button>
          )}
          {sop.status === 'review' && (
            <Button variant="secondary" size="sm" onClick={() => onPublish('published')}>
              <Eye className="h-3.5 w-3.5" />
              Publish
            </Button>
          )}
          {(sop.status === 'published' || sop.status === 'review') && (
            <Button variant="ghost" size="sm" onClick={() => onPublish('archived')}>
              <Archive className="h-3.5 w-3.5" />
              Archive
            </Button>
          )}
          <Button variant="primary" size="sm" onClick={handleSave} loading={saving}>
            <Save className="h-3.5 w-3.5" />
            Save
          </Button>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar navigation - hidden on mobile */}
        <nav className="hidden w-56 shrink-0 border-r border-[var(--border-primary)] bg-[var(--bg-secondary)] p-3 lg:block overflow-y-auto">
          <ul className="space-y-1">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <li key={section.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(section.id)}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {section.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile section selector */}
        <div className="border-b border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-2 lg:hidden">
          <select
            value={activeSection}
            onChange={(e) => scrollToSection(e.target.value as SectionId)}
            className="w-full rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {SECTIONS.map((section) => (
              <option key={section.id} value={section.id}>
                {section.label}
              </option>
            ))}
          </select>
        </div>

        {/* Editor content area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="mx-auto max-w-3xl space-y-8">
            {/* Clarification banner */}
            {clarifications.length > 0 && (
              <ClarificationBanner
                clarifications={clarifications}
                onResolve={onResolveClarification}
              />
            )}

            {/* Overview: Purpose & Scope */}
            <div ref={setSectionRef('overview')}>
              <Card padding="md">
                <div className="space-y-6">
                  <SectionEditor
                    label="Purpose"
                    value={content.purpose}
                    onChange={(v) => setContent((prev) => ({ ...prev, purpose: v }))}
                    onRegenerate={() => handleRegenerate('purpose')}
                  />
                  <SectionEditor
                    label="Scope"
                    value={content.scope}
                    onChange={(v) => setContent((prev) => ({ ...prev, scope: v }))}
                    onRegenerate={() => handleRegenerate('scope')}
                  />
                </div>
              </Card>
            </div>

            {/* Definitions */}
            <div ref={setSectionRef('definitions')}>
              <Card padding="md">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">Definitions</h2>
                  <Button variant="ghost" size="sm" onClick={() => handleRegenerate('definitions')}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Regenerate
                  </Button>
                </div>
                <DefinitionEditor
                  definitions={content.definitions}
                  onChange={(v) => setContent((prev) => ({ ...prev, definitions: v }))}
                />
              </Card>
            </div>

            {/* Roles */}
            <div ref={setSectionRef('roles')}>
              <Card padding="md">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">Roles</h2>
                  <Button variant="ghost" size="sm" onClick={() => handleRegenerate('roles')}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Regenerate
                  </Button>
                </div>
                <RoleEditor
                  roles={content.roles}
                  onChange={(v) => setContent((prev) => ({ ...prev, roles: v }))}
                />
              </Card>
            </div>

            {/* RACI Matrix */}
            <div ref={setSectionRef('raci')}>
              <Card padding="md">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">RACI Matrix</h2>
                  <Button variant="ghost" size="sm" onClick={() => handleRegenerate('raci')}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Regenerate
                  </Button>
                </div>
                <RACIMatrixEditor
                  raci={content.raci}
                  onChange={(v) => setContent((prev) => ({ ...prev, raci: v }))}
                />
              </Card>
            </div>

            {/* Prerequisites */}
            <div ref={setSectionRef('prerequisites')}>
              <Card padding="md">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">Prerequisites</h2>
                  <Button variant="ghost" size="sm" onClick={() => handleRegenerate('prerequisites')}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Regenerate
                  </Button>
                </div>
                <PrerequisiteEditor
                  prerequisites={content.prerequisites}
                  onChange={(v) => setContent((prev) => ({ ...prev, prerequisites: v }))}
                />
              </Card>
            </div>

            {/* Steps */}
            <div ref={setSectionRef('steps')}>
              <Card padding="md">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">Process Steps</h2>
                  <Button variant="ghost" size="sm" onClick={() => handleRegenerate('steps')}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Regenerate
                  </Button>
                </div>
                <StepList
                  steps={content.steps}
                  onChange={(v) => setContent((prev) => ({ ...prev, steps: v }))}
                  roles={roleNames}
                />
              </Card>
            </div>

            {/* Exceptions */}
            <div ref={setSectionRef('exceptions')}>
              <Card padding="md">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">Exceptions</h2>
                  <Button variant="ghost" size="sm" onClick={() => handleRegenerate('exceptions')}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Regenerate
                  </Button>
                </div>
                <ExceptionEditor
                  exceptions={content.exceptions}
                  onChange={(v) => setContent((prev) => ({ ...prev, exceptions: v }))}
                />
              </Card>
            </div>

            {/* Quality Assurance */}
            <div ref={setSectionRef('quality')}>
              <Card padding="md">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">Quality Assurance</h2>
                  <Button variant="ghost" size="sm" onClick={() => handleRegenerate('qualityAssurance')}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Regenerate
                  </Button>
                </div>
                <QualityAssuranceEditor
                  qualityAssurance={content.qualityAssurance}
                  onChange={(v) => setContent((prev) => ({ ...prev, qualityAssurance: v }))}
                />
              </Card>
            </div>

            {/* Closing */}
            <div ref={setSectionRef('closing')}>
              <Card padding="md">
                <SectionEditor
                  label="Closing"
                  value={content.closing}
                  onChange={(v) => setContent((prev) => ({ ...prev, closing: v }))}
                  onRegenerate={() => handleRegenerate('closing')}
                />
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { SOPEditor };
