'use client';

import { useState } from 'react';
import { History, ChevronDown, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import type { SOPRevision, SOPContent } from '@/types/database';

interface VersionHistoryProps {
  revisions: SOPRevision[];
  currentContent: SOPContent;
}

/** Keys we compare between snapshots and current content. */
const COMPARABLE_KEYS: { key: keyof SOPContent; label: string }[] = [
  { key: 'purpose', label: 'Purpose' },
  { key: 'scope', label: 'Scope' },
  { key: 'closing', label: 'Closing' },
  { key: 'definitions', label: 'Definitions' },
  { key: 'roles', label: 'Roles' },
  { key: 'raci', label: 'RACI' },
  { key: 'prerequisites', label: 'Prerequisites' },
  { key: 'exceptions', label: 'Exceptions' },
  { key: 'qualityAssurance', label: 'Quality Assurance' },
];

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function computeDiffs(
  snapshot: SOPContent,
  current: SOPContent
): { label: string; detail?: string }[] {
  const diffs: { label: string; detail?: string }[] = [];

  for (const { key, label } of COMPARABLE_KEYS) {
    const oldVal = JSON.stringify(snapshot[key]);
    const newVal = JSON.stringify(current[key]);
    if (oldVal !== newVal) {
      diffs.push({ label: `Changed: ${label}` });
    }
  }

  // Steps comparison with count info
  const oldStepCount = snapshot.steps?.length ?? 0;
  const newStepCount = current.steps?.length ?? 0;
  const stepsContentChanged =
    JSON.stringify(snapshot.steps) !== JSON.stringify(current.steps);

  if (stepsContentChanged) {
    if (oldStepCount !== newStepCount) {
      diffs.push({
        label: 'Changed: Steps',
        detail: `Steps: ${oldStepCount} \u2192 ${newStepCount}`,
      });
    } else {
      diffs.push({ label: 'Changed: Steps' });
    }
  }

  return diffs;
}

export function VersionHistory({ revisions, currentContent }: VersionHistoryProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!revisions || revisions.length === 0) {
    return (
      <EmptyState
        icon={History}
        headline="No version history"
        description="Version history is created when an SOP is published."
      />
    );
  }

  const sorted = [...revisions].sort((a, b) => b.version - a.version);

  return (
    <Card padding="md" className="overflow-hidden">
      <div className="flex items-center gap-2 mb-4">
        <History className="h-5 w-5 text-[var(--text-secondary)]" />
        <h3 className="text-base font-semibold text-[var(--text-primary)]">
          Version History
        </h3>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-4 top-0 bottom-0 w-px bg-[var(--border-primary)]" />

        <ul className="space-y-4">
          {sorted.map((revision) => {
            const isExpanded = expandedId === revision.id;
            const diffs = computeDiffs(revision.content_snapshot, currentContent);

            return (
              <li key={revision.id} className="relative pl-10">
                {/* Version badge on the timeline */}
                <span className="absolute left-0 top-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-800 text-xs font-bold dark:bg-brand-900/50 dark:text-brand-300">
                  {revision.version}
                </span>

                <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        Version {revision.version}
                      </p>
                      {revision.change_summary && (
                        <p className="mt-0.5 text-sm text-[var(--text-secondary)] line-clamp-2">
                          {revision.change_summary}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-[var(--text-tertiary)]">
                        {formatDate(revision.created_at)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : revision.id)
                      }
                      className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors"
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" />
                          Hide diff
                        </>
                      ) : (
                        <>
                          <ChevronRight className="h-3.5 w-3.5" />
                          Show diff
                        </>
                      )}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 border-t border-[var(--border-primary)] pt-3 space-y-1.5">
                      {diffs.length === 0 ? (
                        <p className="text-xs text-[var(--text-tertiary)] italic">
                          No differences from current version.
                        </p>
                      ) : (
                        diffs.map((diff, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                            <span className="text-xs text-[var(--text-primary)]">
                              {diff.label}
                            </span>
                            {diff.detail && (
                              <Badge size="sm" variant="info" className="ml-1">
                                {diff.detail}
                              </Badge>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}
