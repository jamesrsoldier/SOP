'use client';

import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface WelcomeStepProps {
  userName: string;
  onNext: () => void;
}

function WelcomeStep({ userName, onNext }: WelcomeStepProps) {
  const displayName = userName ? userName.split(' ')[0] : 'there';

  return (
    <div className="flex flex-col items-center text-center">
      {/* Sparkles icon area */}
      <div className="relative mb-8">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-950/30">
          <Sparkles className="h-12 w-12 text-brand-500 dark:text-brand-400" />
        </div>
        {/* Decorative dots */}
        <div className="absolute -right-1 -top-1 h-3 w-3 animate-pulse rounded-full bg-brand-400" />
        <div className="absolute -bottom-1 -left-2 h-2 w-2 animate-pulse rounded-full bg-brand-300 [animation-delay:500ms]" />
        <div className="absolute -right-3 bottom-4 h-2 w-2 animate-pulse rounded-full bg-brand-200 [animation-delay:1000ms]" />
      </div>

      {/* Greeting */}
      <h1 className="mb-3 text-3xl font-bold text-[var(--text-primary)]">
        Welcome{displayName !== 'there' ? `, ${displayName}` : ''}!
      </h1>

      <h2 className="mb-4 text-xl font-semibold text-brand-600 dark:text-brand-400">
        Let&apos;s set up SOPForge for your team
      </h2>

      <p className="mx-auto mb-8 max-w-md text-[var(--text-secondary)]">
        SOPForge transforms your team&apos;s knowledge into clear, professional
        Standard Operating Procedures. Just describe how things work, and
        we&apos;ll create structured SOPs, flowcharts, and training materials
        automatically.
      </p>

      {/* Quick highlights */}
      <div className="mb-8 grid w-full max-w-sm gap-3">
        {[
          { label: 'Describe any process in your own words' },
          { label: 'Get professional SOPs generated instantly' },
          { label: 'Share with your team and track compliance' },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-3 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-3 text-left"
          >
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600 dark:bg-brand-900 dark:text-brand-400">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <span className="text-sm text-[var(--text-primary)]">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      <Button size="lg" onClick={onNext} className="min-w-[200px]">
        Let&apos;s Get Started
      </Button>
    </div>
  );
}

export { WelcomeStep };
