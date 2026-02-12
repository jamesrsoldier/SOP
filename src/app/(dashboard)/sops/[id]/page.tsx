'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  FileSearch,
  Pencil,
  Download,
  Share2,
  GitBranch,
  ListChecks,
  User,
  Clock,
  RefreshCw,
  Calendar,
  Tag,
  AlertTriangle,
  Eye,
  HelpCircle,
  History,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ShareDialog } from '@/components/sops/ShareDialog';
import { useToast } from '@/hooks/useToast';
import type { SOP, SOPStatus, SOPContent, SOPStep } from '@/types/database';

const STATUS_CONFIG: Record<
  SOPStatus,
  { label: string; variant: 'default' | 'warning' | 'success' | 'info' }
> = {
  draft: { label: 'Draft', variant: 'default' },
  review: { label: 'In Review', variant: 'warning' },
  published: { label: 'Published', variant: 'success' },
  archived: { label: 'Archived', variant: 'info' },
};

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '--';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function SOPDetailPage() {
  const params = useParams<{ id: string }>();
  const { addToast } = useToast();

  const [sop, setSop] = useState<SOP | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);

  const sopId = params.id;

  const fetchSop = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/sops/${sopId}`);
      if (!res.ok) {
        if (res.status === 404) { setNotFound(true); return; }
        throw new Error('Failed to fetch SOP');
      }
      const json = await res.json();
      setSop(json.data as SOP);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load SOP';
      addToast(message, 'error');
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [sopId, addToast]);

  useEffect(() => {
    fetchSop();
  }, [fetchSop]);

  // ---- Loading state ----
  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 p-6">
        <Skeleton variant="line" rows={1} height={32} width="40%" />
        <Skeleton variant="card" height={120} />
        <Skeleton variant="card" height={200} />
        <Skeleton variant="card" height={150} />
      </div>
    );
  }

  // ---- Not found state ----
  if (notFound || !sop) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <Link
          href="/sops"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to SOP Library
        </Link>
        <EmptyState
          icon={FileSearch}
          headline="SOP not found"
          description="The SOP you are looking for does not exist or you do not have access to it."
          actionLabel="Go to SOP Library"
          actionHref="/sops"
        />
      </div>
    );
  }

  const statusInfo = STATUS_CONFIG[sop.status];
  const content = sop.content;
  const isEditable = sop.status === 'draft' || sop.status === 'review';

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Navigation */}
      <Link
        href="/sops"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to SOP Library
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              {sop.title}
            </h1>
            <Badge variant={statusInfo.variant} size="md">
              {statusInfo.label}
            </Badge>
          </div>
          {sop.document_id && (
            <p className="text-sm text-[var(--text-secondary)]">
              Document ID: {sop.document_id}
            </p>
          )}
          <p className="text-sm text-[var(--text-tertiary)]">
            Version {sop.version} &middot; Last updated {formatDate(sop.updated_at)}
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {isEditable && (
            <Button variant="primary" size="sm" href={`/sops/${sopId}/edit`}>
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Button>
          )}
          <Button variant="secondary" size="sm" href={`/sops/${sopId}/preview`}>
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Button>
          <Button variant="secondary" size="sm" href={`/sops/${sopId}/export`}>
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setShowShareDialog(true)}>
            <Share2 className="h-3.5 w-3.5" />
            Share
          </Button>
          <Button variant="ghost" size="sm" href={`/sops/${sopId}/flowchart`}>
            <GitBranch className="h-3.5 w-3.5" />
            Flowchart
          </Button>
          <Button variant="ghost" size="sm" href={`/sops/${sopId}/checklist`}>
            <ListChecks className="h-3.5 w-3.5" />
            Checklist
          </Button>
          <Button variant="ghost" size="sm" href={`/sops/${sopId}/quiz`}>
            <HelpCircle className="h-3.5 w-3.5" />
            Quiz
          </Button>
          <Button variant="ghost" size="sm" href={`/sops/${sopId}/history`}>
            <History className="h-3.5 w-3.5" />
            History
          </Button>
        </div>
      </div>

      {/* Metadata */}
      <Card padding="md">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {sop.process_owner && (
            <div className="flex items-start gap-2">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
              <div>
                <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider">Owner</p>
                <p className="text-sm text-[var(--text-primary)]">{sop.process_owner}</p>
              </div>
            </div>
          )}
          {sop.process_frequency && (
            <div className="flex items-start gap-2">
              <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
              <div>
                <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider">Frequency</p>
                <p className="text-sm text-[var(--text-primary)]">{sop.process_frequency}</p>
              </div>
            </div>
          )}
          {sop.estimated_duration && (
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
              <div>
                <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider">Duration</p>
                <p className="text-sm text-[var(--text-primary)]">{sop.estimated_duration}</p>
              </div>
            </div>
          )}
          {sop.review_date && (
            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
              <div>
                <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider">Review Date</p>
                <p className="text-sm text-[var(--text-primary)]">{formatDate(sop.review_date)}</p>
              </div>
            </div>
          )}
        </div>
        {sop.tags.length > 0 && (
          <div className="mt-4 flex items-center gap-2 border-t border-[var(--border-primary)] pt-4">
            <Tag className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
            <div className="flex flex-wrap gap-1.5">
              {sop.tags.map((tag) => (
                <Badge key={tag} variant="default" size="sm">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Purpose & Scope */}
      {(content.purpose || content.scope) && (
        <Card padding="md">
          {content.purpose && (
            <div className="mb-6">
              <h2 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">Purpose</h2>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                {content.purpose}
              </p>
            </div>
          )}
          {content.scope && (
            <div>
              <h2 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">Scope</h2>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                {content.scope}
              </p>
            </div>
          )}
        </Card>
      )}

      {/* Definitions */}
      {content.definitions.length > 0 && (
        <Card padding="md">
          <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">Definitions</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border-primary)]">
                  <th className="pb-2 pr-4 text-left font-medium text-[var(--text-tertiary)]">Term</th>
                  <th className="pb-2 text-left font-medium text-[var(--text-tertiary)]">Definition</th>
                </tr>
              </thead>
              <tbody>
                {content.definitions.map((def, i) => (
                  <tr key={i} className="border-b border-[var(--border-primary)] last:border-0">
                    <td className="py-2.5 pr-4 font-medium text-[var(--text-primary)]">{def.term}</td>
                    <td className="py-2.5 text-[var(--text-secondary)]">{def.definition}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Roles */}
      {content.roles.length > 0 && (
        <Card padding="md">
          <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">Roles & Responsibilities</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border-primary)]">
                  <th className="pb-2 pr-4 text-left font-medium text-[var(--text-tertiary)]">Role</th>
                  <th className="pb-2 text-left font-medium text-[var(--text-tertiary)]">Description</th>
                </tr>
              </thead>
              <tbody>
                {content.roles.map((role, i) => (
                  <tr key={i} className="border-b border-[var(--border-primary)] last:border-0">
                    <td className="py-2.5 pr-4 font-medium text-[var(--text-primary)]">{role.name}</td>
                    <td className="py-2.5 text-[var(--text-secondary)]">{role.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* RACI Matrix */}
      {content.raci.length > 0 && (
        <Card padding="md">
          <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">RACI Matrix</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border-primary)]">
                  <th className="pb-2 pr-3 text-left font-medium text-[var(--text-tertiary)]">Activity</th>
                  <th className="pb-2 pr-3 text-left font-medium text-[var(--text-tertiary)]">Responsible</th>
                  <th className="pb-2 pr-3 text-left font-medium text-[var(--text-tertiary)]">Accountable</th>
                  <th className="pb-2 pr-3 text-left font-medium text-[var(--text-tertiary)]">Consulted</th>
                  <th className="pb-2 text-left font-medium text-[var(--text-tertiary)]">Informed</th>
                </tr>
              </thead>
              <tbody>
                {content.raci.map((entry, i) => (
                  <tr key={i} className="border-b border-[var(--border-primary)] last:border-0">
                    <td className="py-2.5 pr-3 font-medium text-[var(--text-primary)]">{entry.activity}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{entry.responsible}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{entry.accountable}</td>
                    <td className="py-2.5 pr-3 text-[var(--text-secondary)]">{entry.consulted}</td>
                    <td className="py-2.5 text-[var(--text-secondary)]">{entry.informed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Prerequisites */}
      {content.prerequisites.length > 0 && (
        <Card padding="md">
          <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">Prerequisites</h2>
          <ul className="space-y-2">
            {content.prerequisites.map((prereq, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <Badge variant="default" size="sm" className="mt-0.5 shrink-0">
                  {prereq.type}
                </Badge>
                <span className="text-[var(--text-secondary)]">{prereq.description}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Process Steps */}
      {content.steps.length > 0 && (
        <Card padding="md">
          <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">Process Steps</h2>
          <ol className="space-y-4">
            {content.steps
              .sort((a: SOPStep, b: SOPStep) => a.order - b.order)
              .map((step: SOPStep, i: number) => {
                const isDecision = step.type === 'decision';
                return (
                  <li
                    key={step.id}
                    className={[
                      'relative rounded-lg border p-4',
                      isDecision
                        ? 'border-amber-300 bg-amber-50/50 dark:border-amber-700 dark:bg-amber-950/20'
                        : 'border-[var(--border-primary)] bg-[var(--bg-primary)]',
                    ].join(' ')}
                  >
                    <div className="flex items-start gap-3">
                      {/* Step number */}
                      <span
                        className={[
                          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                          isDecision
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                            : 'bg-brand-100 text-brand-800 dark:bg-brand-900 dark:text-brand-200',
                        ].join(' ')}
                      >
                        {isDecision ? '?' : i + 1}
                      </span>

                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-medium text-[var(--text-primary)]">
                            {step.title}
                          </h3>
                          {isDecision && (
                            <Badge variant="warning" size="sm">Decision</Badge>
                          )}
                        </div>

                        <p className="whitespace-pre-wrap text-sm text-[var(--text-secondary)]">
                          {step.instruction}
                        </p>

                        {/* Step metadata badges */}
                        <div className="flex flex-wrap gap-2 pt-1">
                          {step.role && (
                            <Badge variant="info" size="sm">
                              {step.role}
                            </Badge>
                          )}
                          {step.tool && (
                            <Badge variant="default" size="sm">
                              {step.tool}
                            </Badge>
                          )}
                          {step.timing && (
                            <Badge variant="default" size="sm">
                              {step.timing}
                            </Badge>
                          )}
                        </div>

                        {/* Quality check */}
                        {step.qualityCheck && (
                          <p className="mt-1 text-xs text-brand-600 dark:text-brand-400">
                            Quality check: {step.qualityCheck}
                          </p>
                        )}

                        {/* Notes */}
                        {step.notes && (
                          <p className="mt-1 text-xs italic text-[var(--text-tertiary)]">
                            Note: {step.notes}
                          </p>
                        )}

                        {/* Decision branches */}
                        {isDecision && step.branches.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {step.branches.map((branch, bi) => (
                              <div key={bi} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                                <AlertTriangle className="h-3 w-3 shrink-0 text-amber-500" />
                                <span className="font-medium">{branch.condition}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
          </ol>
        </Card>
      )}

      {/* Exceptions */}
      {content.exceptions.length > 0 && (
        <Card padding="md">
          <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">Exceptions & Edge Cases</h2>
          <div className="space-y-4">
            {content.exceptions.map((exc, i) => (
              <div key={i} className="rounded-lg border border-[var(--border-primary)] p-3">
                <h3 className="mb-1 text-sm font-medium text-[var(--text-primary)]">
                  {exc.scenario}
                </h3>
                <p className="mb-1 text-sm text-[var(--text-secondary)]">
                  <span className="font-medium">Resolution:</span> {exc.resolution}
                </p>
                {exc.escalation && (
                  <p className="text-xs text-[var(--text-tertiary)]">
                    <span className="font-medium">Escalation:</span> {exc.escalation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Quality Assurance */}
      {content.qualityAssurance && (
        <Card padding="md">
          <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">Quality Assurance</h2>
          <div className="space-y-4">
            {content.qualityAssurance.successCriteria.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-medium text-[var(--text-primary)]">Success Criteria</h3>
                <ul className="list-disc space-y-1 pl-5">
                  {content.qualityAssurance.successCriteria.map((item, i) => (
                    <li key={i} className="text-sm text-[var(--text-secondary)]">{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {content.qualityAssurance.reviewSchedule && (
              <div>
                <h3 className="mb-1 text-sm font-medium text-[var(--text-primary)]">Review Schedule</h3>
                <p className="text-sm text-[var(--text-secondary)]">{content.qualityAssurance.reviewSchedule}</p>
              </div>
            )}
            {content.qualityAssurance.auditChecklist.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-medium text-[var(--text-primary)]">Audit Checklist</h3>
                <ul className="list-disc space-y-1 pl-5">
                  {content.qualityAssurance.auditChecklist.map((item, i) => (
                    <li key={i} className="text-sm text-[var(--text-secondary)]">{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Closing */}
      {content.closing && (
        <Card padding="md">
          <h2 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">Closing</h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
            {content.closing}
          </p>
        </Card>
      )}

      {/* Share Dialog */}
      <ShareDialog
        sopId={sopId}
        sopStatus={sop.status}
        existingShareId={sop.share_id}
        open={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        onShareChanged={(shareId) => {
          setSop((prev) => prev ? { ...prev, share_id: shareId } : prev);
        }}
      />
    </div>
  );
}
