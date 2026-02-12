'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AlertTriangle, CheckSquare, Square, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useToast } from '@/hooks/useToast';
import type { IdentifiedProcess } from '@/types/sop';

// ============================================================
// Types
// ============================================================

interface ProcessSelectorProps {
  processes: IdentifiedProcess[];
  clarificationNeeded: string | null;
  rawInput: string;
  jobId: string;
  suggestedDepartmentId?: string;
  onGenerationStarted: (sopId: string) => void;
  className?: string;
}

type GenerationState =
  | { phase: 'idle' }
  | { phase: 'generating'; current: number; total: number }
  | { phase: 'done' };

const COMPLEXITY_BADGE_VARIANT: Record<
  IdentifiedProcess['complexity'],
  'success' | 'warning' | 'error'
> = {
  simple: 'success',
  moderate: 'warning',
  complex: 'error',
};

// ============================================================
// Component
// ============================================================

function ProcessSelector({
  processes,
  clarificationNeeded,
  rawInput,
  jobId,
  suggestedDepartmentId,
  onGenerationStarted,
  className,
}: ProcessSelectorProps) {
  const { addToast } = useToast();

  // Pre-select all if only 1 process
  const [selected, setSelected] = useState<Set<number>>(() => {
    return processes.length === 1 ? new Set([0]) : new Set<number>();
  });

  const [generationState, setGenerationState] = useState<GenerationState>({
    phase: 'idle',
  });
  const autoStartRef = useRef(false);

  const toggleSelection = useCallback((index: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelected(new Set(processes.map((_, i) => i)));
  }, [processes]);

  const deselectAll = useCallback(() => {
    setSelected(new Set());
  }, []);

  const generateSOPs = useCallback(async () => {
    const selectedProcesses = Array.from(selected).map((i) => processes[i]);
    if (selectedProcesses.length === 0) return;

    setGenerationState({
      phase: 'generating',
      current: 0,
      total: selectedProcesses.length,
    });
    let firstSopId: string | null = null;

    for (let i = 0; i < selectedProcesses.length; i++) {
      const process = selectedProcesses[i];
      setGenerationState({
        phase: 'generating',
        current: i + 1,
        total: selectedProcesses.length,
      });

      try {
        const res = await fetch('/api/process/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jobId,
            processName: process.process_name,
            department: process.department,
            rawInput,
            departmentId: suggestedDepartmentId,
          }),
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => null);
          const errorMsg =
            errorData?.error ??
            'Generation failed for "' + process.process_name + '"';
          addToast(errorMsg, 'error');
          continue;
        }

        const data: { sopId: string } = await res.json();

        if (!firstSopId) {
          firstSopId = data.sopId;
        }

        addToast(
          'SOP generated for "' + process.process_name + '"',
          'success'
        );
      } catch {
        addToast(
          'Network error generating "' + process.process_name + '"',
          'error'
        );
      }
    }

    setGenerationState({ phase: 'done' });

    if (firstSopId) {
      onGenerationStarted(firstSopId);
    }
  }, [
    selected,
    processes,
    jobId,
    rawInput,
    suggestedDepartmentId,
    onGenerationStarted,
    addToast,
  ]);

  // Auto-start generation if only 1 process (after first render)
  useEffect(() => {
    if (processes.length === 1 && !autoStartRef.current) {
      autoStartRef.current = true;
      generateSOPs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isGenerating = generationState.phase === 'generating';
  const canGenerate =
    selected.size > 0 && !isGenerating && generationState.phase !== 'done';
  const allSelected = selected.size === processes.length;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Clarification warning */}
      {clarificationNeeded && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/30">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-200">
              Clarification Needed
            </h4>
            <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
              {clarificationNeeded}
            </p>
          </div>
        </div>
      )}

      {/* Header and bulk selection */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            Identified Processes
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            {processes.length}{' '}
            {processes.length === 1 ? 'process' : 'processes'} found. Select
            which ones to generate SOPs for.
          </p>
        </div>
        {processes.length > 1 && (
          <button
            type="button"
            onClick={allSelected ? deselectAll : selectAll}
            className="text-sm font-medium text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
          >
            {allSelected ? 'Deselect All' : 'Select All'}
          </button>
        )}
      </div>

      {/* Process cards */}
      <div className="space-y-3">
        {processes.map((proc, index) => {
          const isSelected = selected.has(index);

          return (
            <Card
              key={proc.process_name + '-' + index}
              hover
              className={cn(
                'transition-all duration-150',
                isSelected && 'ring-2 ring-brand-500 border-brand-500',
                isGenerating && 'opacity-75 pointer-events-none'
              )}
              padding="md"
            >
              <button
                type="button"
                onClick={() => toggleSelection(index)}
                disabled={isGenerating}
                className="flex w-full items-start gap-4 text-left"
              >
                {/* Checkbox */}
                <div className="mt-0.5 shrink-0">
                  {isSelected ? (
                    <CheckSquare className="h-5 w-5 text-brand-500" />
                  ) : (
                    <Square className="h-5 w-5 text-[var(--text-tertiary)]" />
                  )}
                </div>

                {/* Process details */}
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-semibold text-[var(--text-primary)]">
                      {proc.process_name}
                    </h4>
                    <Badge
                      variant={COMPLEXITY_BADGE_VARIANT[proc.complexity]}
                    >
                      {proc.complexity}
                    </Badge>
                  </div>

                  <p className="mb-3 text-sm text-[var(--text-secondary)]">
                    {proc.description}
                  </p>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-tertiary)]">
                    <span>
                      <span className="font-medium text-[var(--text-secondary)]">
                        Department:
                      </span>{' '}
                      {proc.department}
                    </span>
                    <span>
                      <span className="font-medium text-[var(--text-secondary)]">
                        Trigger:
                      </span>{' '}
                      {proc.trigger}
                    </span>
                    <span>
                      <span className="font-medium text-[var(--text-secondary)]">
                        Est. Steps:
                      </span>{' '}
                      {proc.estimated_steps}
                    </span>
                  </div>
                </div>
              </button>
            </Card>
          );
        })}
      </div>

      {/* Generation progress */}
      {isGenerating && (
        <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
            <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
            Generating SOP {generationState.current} of{' '}
            {generationState.total}...
          </div>
          <ProgressBar
            value={
              (generationState.current / generationState.total) * 100
            }
            color="brand"
            size="sm"
            animated
          />
        </div>
      )}

      {/* Generate button */}
      {processes.length > 1 && (
        <div className="flex justify-end">
          <Button
            variant="primary"
            size="lg"
            disabled={!canGenerate}
            loading={isGenerating}
            onClick={generateSOPs}
          >
            <Sparkles className="h-4 w-4" />
            Generate{' '}
            {selected.size > 0 ? selected.size + ' ' : ''}
            SOP{selected.size !== 1 ? 's' : ''}
          </Button>
        </div>
      )}

    </div>
  );
}

export { ProcessSelector };
