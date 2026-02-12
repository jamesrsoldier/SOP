'use client';

import { PartyPopper, ArrowRight, LayoutDashboard, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ReadyStepProps {
  companyName: string;
  departmentCount: number;
  onCreateSOP: () => void;
  onGoToDashboard: () => void;
  loading: boolean;
}

function ReadyStep({
  companyName,
  departmentCount,
  onCreateSOP,
  onGoToDashboard,
  loading,
}: ReadyStepProps) {
  return (
    <div className="flex flex-col items-center text-center">
      {/* Celebration area */}
      <div className="relative mb-8">
        {/* Animated confetti-like dots */}
        <div className="absolute -left-8 -top-4 h-3 w-3 animate-bounce rounded-full bg-yellow-400 [animation-delay:0ms]" />
        <div className="absolute -right-6 -top-2 h-2.5 w-2.5 animate-bounce rounded-full bg-brand-400 [animation-delay:200ms]" />
        <div className="absolute -left-10 top-8 h-2 w-2 animate-bounce rounded-full bg-purple-400 [animation-delay:400ms]" />
        <div className="absolute -right-8 top-6 h-2.5 w-2.5 animate-bounce rounded-full bg-blue-400 [animation-delay:300ms]" />
        <div className="absolute -bottom-2 -left-4 h-2 w-2 animate-bounce rounded-full bg-orange-400 [animation-delay:600ms]" />
        <div className="absolute -bottom-3 right-0 h-2.5 w-2.5 animate-bounce rounded-full bg-red-400 [animation-delay:500ms]" />

        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-950/30">
          <PartyPopper className="h-12 w-12 text-brand-500 dark:text-brand-400" />
        </div>
      </div>

      <h1 className="mb-3 text-3xl font-bold text-[var(--text-primary)]">
        You&apos;re All Set!
      </h1>
      <p className="mb-8 max-w-md text-[var(--text-secondary)]">
        Great job setting up SOPForge. Your workspace is ready, and you can
        start creating professional SOPs right away.
      </p>

      {/* Summary */}
      <div className="mb-8 w-full max-w-sm space-y-3">
        <div className="flex items-center gap-3 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-500" />
          <div className="text-left">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Company Profile
            </p>
            <p className="text-xs text-[var(--text-tertiary)]">
              {companyName || 'Your company'} is set up
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-500" />
          <div className="text-left">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Departments
            </p>
            <p className="text-xs text-[var(--text-tertiary)]">
              {departmentCount} department{departmentCount !== 1 ? 's' : ''}{' '}
              configured
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-500" />
          <div className="text-left">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Workspace Ready
            </p>
            <p className="text-xs text-[var(--text-tertiary)]">
              Everything is configured and good to go
            </p>
          </div>
        </div>
      </div>

      {/* CTAs */}
      <div className="flex flex-col items-center gap-3">
        <Button
          size="lg"
          onClick={onCreateSOP}
          loading={loading}
          className="min-w-[260px]"
        >
          Create Your First SOP
          <ArrowRight className="h-4 w-4" />
        </Button>

        <button
          type="button"
          onClick={onGoToDashboard}
          disabled={loading}
          className="flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-50"
        >
          <LayoutDashboard className="h-4 w-4" />
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}

export { ReadyStep };
