'use client';

import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Image,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import type { SOPStep, SOPStepType } from '@/types/database';
import type { StepBranch } from '@/types/sop';

interface StepEditorProps {
  step: SOPStep;
  onChange: (step: SOPStep) => void;
  onDelete: () => void;
  roles: string[];
}

const STEP_TYPE_BADGE: Record<
  SOPStepType,
  { label: string; variant: 'default' | 'info' | 'warning' | 'success' }
> = {
  action: { label: 'Action', variant: 'default' },
  decision: { label: 'Decision', variant: 'warning' },
  parallel_start: { label: 'Parallel Start', variant: 'info' },
  parallel_end: { label: 'Parallel End', variant: 'info' },
};

function StepEditor({ step, onChange, onDelete, roles }: StepEditorProps) {
  const [expanded, setExpanded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const update = <K extends keyof SOPStep>(field: K, value: SOPStep[K]) => {
    onChange({ ...step, [field]: value });
  };

  const handleBranchUpdate = (index: number, field: keyof StepBranch, value: string) => {
    const updated = step.branches.map((b, i) =>
      i === index ? { ...b, [field]: value } : b
    );
    update('branches', updated);
  };

  const handleAddBranch = () => {
    update('branches', [...step.branches, { condition: '', targetStepId: '' }]);
  };

  const handleRemoveBranch = (index: number) => {
    update('branches', step.branches.filter((_, i) => i !== index));
  };

  const badgeInfo = STEP_TYPE_BADGE[step.type];
  const roleListId = 'role-list-' + step.id;

  return (
    <Card padding="sm" className="transition-shadow">
      {/* Collapsed header */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-3 text-left"
      >
        {expanded ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
        )}
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--text-primary)]">
          {step.order}. {step.title || 'Untitled Step'}
        </span>
        <Badge variant={badgeInfo.variant} size="sm">
          {badgeInfo.label}
        </Badge>
        {step.screenshotPlaceholder && (
          <Image className="h-4 w-4 text-brand-500" aria-label="Has screenshot placeholder" />
        )}
      </button>

      {/* Expanded form */}
      {expanded && (
        <div className="mt-4 space-y-4 border-t border-[var(--border-primary)] pt-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Title"
              value={step.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="Step title"
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[var(--text-primary)]">Type</label>
              <select
                value={step.type}
                onChange={(e) => update('type', e.target.value as SOPStepType)}
                className="w-full rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
              >
                <option value="action">Action</option>
                <option value="decision">Decision</option>
                <option value="parallel_start">Parallel Start</option>
                <option value="parallel_end">Parallel End</option>
              </select>
            </div>
          </div>

          <Textarea
            label="Instruction"
            value={step.instruction}
            onChange={(e) => update('instruction', e.target.value)}
            placeholder="Detailed instructions for this step..."
            rows={3}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[var(--text-primary)]">Role</label>
              <input
                type="text"
                list={roleListId}
                value={step.role}
                onChange={(e) => update('role', e.target.value)}
                placeholder="Assigned role"
                className="w-full rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
              />
              <datalist id={roleListId}>
                {roles.map((role) => (
                  <option key={role} value={role} />
                ))}
              </datalist>
            </div>
            <Input
              label="Tool"
              value={step.tool}
              onChange={(e) => update('tool', e.target.value)}
              placeholder="Tool or system used"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Timing"
              value={step.timing}
              onChange={(e) => update('timing', e.target.value)}
              placeholder="e.g. 5 minutes"
            />
            <Input
              label="Quality Check"
              value={step.qualityCheck}
              onChange={(e) => update('qualityCheck', e.target.value)}
              placeholder="How to verify this step"
            />
          </div>

          <Textarea
            label="Notes"
            value={step.notes}
            onChange={(e) => update('notes', e.target.value)}
            placeholder="Additional notes..."
            rows={2}
          />

          {step.screenshotPlaceholder && (
            <div className="flex items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-sm dark:border-brand-800 dark:bg-brand-900/20">
              <Image className="h-4 w-4 text-brand-600" />
              <span className="text-brand-700 dark:text-brand-300">
                Screenshot: {step.screenshotPlaceholder}
              </span>
            </div>
          )}

          {/* Decision branches */}
          {step.type === 'decision' && (
            <div className="space-y-3 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[var(--text-primary)]">Branches</h4>
                <Button variant="ghost" size="sm" onClick={handleAddBranch}>
                  <Plus className="h-3.5 w-3.5" />
                  Add Branch
                </Button>
              </div>
              {step.branches.length === 0 && (
                <p className="text-sm text-[var(--text-tertiary)] italic">No branches defined.</p>
              )}
              {step.branches.map((branch, index) => (
                <div key={index} className="flex items-start gap-2">
                  <Input
                    placeholder="Condition (e.g. If approved)"
                    value={branch.condition}
                    onChange={(e) => handleBranchUpdate(index, 'condition', e.target.value)}
                    wrapperClassName="flex-1"
                  />
                  <Input
                    placeholder="Target step ID"
                    value={branch.targetStepId}
                    onChange={(e) => handleBranchUpdate(index, 'targetStepId', e.target.value)}
                    wrapperClassName="flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveBranch(index)}
                    className="mt-2 rounded-lg p-1.5 text-[var(--text-tertiary)] transition-colors hover:bg-red-50 hover:text-danger dark:hover:bg-red-900/20"
                    aria-label="Remove branch"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Delete */}
          <div className="flex justify-end border-t border-[var(--border-primary)] pt-3">
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-danger">Delete this step?</span>
                <Button variant="danger" size="sm" onClick={onDelete}>
                  Confirm
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                className="text-danger hover:text-danger"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Step
              </Button>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}

export { StepEditor };
