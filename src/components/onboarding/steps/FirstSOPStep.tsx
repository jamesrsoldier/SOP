'use client';

import { FileText } from 'lucide-react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';

interface FirstSOPStepProps {
  braindump: string;
  onChange: (text: string) => void;
  onNext: () => void;
  onSkip: () => void;
}

function FirstSOPStep({ braindump, onChange, onNext, onSkip }: FirstSOPStepProps) {
  return (
    <div className="flex flex-col items-center">
      {/* Icon */}
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-950/30">
        <FileText className="h-8 w-8 text-brand-500 dark:text-brand-400" />
      </div>

      <h2 className="mb-2 text-2xl font-bold text-[var(--text-primary)]">
        Try it out!
      </h2>
      <p className="mb-8 max-w-md text-sm text-[var(--text-secondary)]">
        Describe any process your team follows, in your own words. Don&apos;t
        worry about formatting &mdash; just brain dump. We&apos;ll turn it into
        a polished SOP later.
      </p>

      <div className="w-full max-w-md space-y-6">
        <Textarea
          label="Describe a process"
          placeholder={`Example: "When a new customer signs up, first we send them a welcome email from the support inbox. Then the account manager reaches out within 24 hours to schedule an onboarding call. During the call we walk them through the dashboard, set up their first project, and assign them a dedicated support rep..."`}
          value={braindump}
          onChange={(e) => onChange(e.target.value)}
          rows={8}
          helperText="This is optional. You can always create SOPs from the dashboard."
        />

        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" onClick={onSkip}>
            Skip for Now
          </Button>
          <Button onClick={onNext} disabled={!braindump.trim()}>
            Save &amp; Continue
          </Button>
        </div>
      </div>
    </div>
  );
}

export { FirstSOPStep };
