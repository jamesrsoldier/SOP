import { Check } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface StepItem {
  label: string;
}

export interface StepperProps {
  steps: StepItem[];
  currentStep: number;
  className?: string;
}

function Stepper({ steps, currentStep, className }: StepperProps) {
  return (
    <nav aria-label="Progress" className={className}>
      <ol className="flex items-center">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          const isLast = index === steps.length - 1;

          return (
            <li
              key={index}
              className={cn('flex items-center', !isLast && 'flex-1')}
            >
              <div className="flex flex-col items-center gap-1.5">
                {/* Circle */}
                <div
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors',
                    isCompleted &&
                      'bg-brand-500 text-white',
                    isCurrent &&
                      'border-2 border-brand-500 bg-[var(--bg-primary)] text-brand-600 dark:text-brand-400',
                    !isCompleted &&
                      !isCurrent &&
                      'border-2 border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-tertiary)]'
                  )}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>

                {/* Label */}
                <span
                  className={cn(
                    'text-xs font-medium whitespace-nowrap',
                    isCurrent
                      ? 'text-brand-600 dark:text-brand-400'
                      : isCompleted
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-tertiary)]'
                  )}
                >
                  {step.label}
                </span>
              </div>

              {/* Connecting line */}
              {!isLast && (
                <div
                  className={cn(
                    'mx-3 mt-[-20px] h-0.5 flex-1',
                    isCompleted
                      ? 'bg-brand-500'
                      : 'bg-[var(--border-primary)]'
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export { Stepper };
