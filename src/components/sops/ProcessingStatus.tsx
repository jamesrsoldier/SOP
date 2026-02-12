'use client';

import { Check, X, Loader2, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useJobStatus, STAGE_META } from '@/hooks/useJobStatus';
import type { JobStage } from '@/hooks/useJobStatus';

interface ProcessingStatusProps {
  jobId: string;
  onComplete?: (resultData: Record<string, unknown>) => void;
  onError?: (error: string) => void;
  className?: string;
}

const STAGE_ORDER: JobStage[] = [
  'uploading',
  'transcribing',
  'identifying',
  'generating',
  'finalizing',
  'complete',
];

function formatEstimate(seconds: number): string {
  if (seconds < 60) return 'Less than a minute remaining';
  const mins = Math.ceil(seconds / 60);
  return 'About ' + mins + (mins === 1 ? ' minute' : ' minutes') + ' remaining';
}

function ProcessingStatus({ jobId, onComplete, onError, className }: ProcessingStatusProps) {
  const { status, estimatedTimeRemaining, retry } = useJobStatus(jobId, {
    onComplete,
    onError,
  });

  const isComplete = status?.stage === 'complete';
  const isError = status?.stage === 'error';
  const progress = status?.progress ?? 0;
  const currentStage = status?.stage ?? 'uploading';

  return (
    <div className={cn('rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6', className)}>
      {/* Header with animated indicator */}
      <div className="mb-6 flex items-center gap-3">
        {isComplete ? (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                        <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
          </div>
        ) : isError ? (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <X className="h-5 w-5 text-red-600 dark:text-red-400" />
          </div>
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-900/30">
            <Loader2 className="h-5 w-5 animate-spin text-brand-600 dark:text-brand-400" />
          </div>
        )}

        <div className="flex-1">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            {isComplete ? 'Processing Complete!' : isError ? 'Processing Failed' : 'Processing Your Recording'}
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            {isError ? (status?.error ?? 'An unknown error occurred') : (STAGE_META[currentStage]?.message ?? 'Processing...')}
          </p>
        </div>

        {!isComplete && !isError && (
          <span className="text-lg font-semibold text-brand-600 dark:text-brand-400">
            {Math.round(progress)}%
          </span>
        )}
      </div>

      {/* Progress bar */}
      {!isError && (
        <div className="mb-4">
          <ProgressBar value={progress} color="brand" size="md" animated />
        </div>
      )}

      {/* Stage steps */}
      {!isError && (
        <div className="mb-4 space-y-2">
          {STAGE_ORDER.map((stage) => {
            const meta = STAGE_META[stage];
            const stageIndex = STAGE_ORDER.indexOf(stage);
            const currentIndex = STAGE_ORDER.indexOf(currentStage);
            const isDone = stageIndex < currentIndex || isComplete;
            const isCurrent = stage === currentStage && !isComplete;

            return (
              <div key={stage} className="flex items-center gap-2 text-sm">
                {isDone ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : isCurrent ? (
                  <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
                ) : (
                  <div className="h-4 w-4 rounded-full border border-[var(--border-primary)]" />
                )}
                <span
                  className={cn(
                    isDone && 'text-green-600 dark:text-green-400',
                    isCurrent && 'font-medium text-[var(--text-primary)]',
                    !isDone && !isCurrent && 'text-[var(--text-tertiary)]'
                  )}
                >
                  {meta.message.replace('...', '')}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Estimated time remaining */}
      {!isComplete && !isError && estimatedTimeRemaining !== null && estimatedTimeRemaining > 0 && (
        <p className="mb-4 text-center text-xs text-[var(--text-tertiary)]">
          {formatEstimate(estimatedTimeRemaining)}
        </p>
      )}

      {/* Error retry button */}
      {isError && (
        <div className="flex justify-center">
          <Button variant="secondary" onClick={retry}>
            <RotateCcw className="h-4 w-4" />
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}

export { ProcessingStatus };
