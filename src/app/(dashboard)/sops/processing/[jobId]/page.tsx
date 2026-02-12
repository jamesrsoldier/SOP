'use client';

import { useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ProcessingStatus } from '@/components/sops/ProcessingStatus';
import { ProcessSelector } from '@/components/sops/ProcessSelector';
import type { IdentifiedProcess } from '@/types/sop';

// ============================================================
// Types
// ============================================================

interface IdentificationResult {
  processes: IdentifiedProcess[];
  clarification_needed: string | null;
  suggestedDepartmentId?: string;
  rawInput?: string;
}

// ============================================================
// Page Component
// ============================================================

export default function ProcessingPage() {
  const params = useParams<{ jobId: string }>();
  const router = useRouter();
  const jobId = params.jobId;

  const [identificationResult, setIdentificationResult] =
    useState<IdentificationResult | null>(null);

  const handleIdentificationComplete = useCallback(
    (resultData: Record<string, unknown>) => {
      const result = resultData as unknown as IdentificationResult;
      setIdentificationResult(result);
    },
    []
  );

  const handleIdentificationError = useCallback(() => {
    // Error display is handled by the ProcessingStatus component itself
  }, []);

  const handleGenerationStarted = useCallback(
    (sopId: string) => {
      router.push('/sops/' + sopId + '/edit');
    },
    [router]
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Navigation */}
      <div>
        <Link
          href="/sops/new"
          className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to input methods
        </Link>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Processing Your Input
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {identificationResult
            ? 'Review the identified processes and select which SOPs to generate.'
            : 'We are analyzing your input to identify processes.'}
        </p>
      </div>

      {/* Processing status card */}
      <ProcessingStatus
        jobId={jobId}
        onComplete={handleIdentificationComplete}
        onError={handleIdentificationError}
      />

      {/* Process selection -- shown once identification completes */}
      {identificationResult && identificationResult.processes.length > 0 && (
        <ProcessSelector
          processes={identificationResult.processes}
          clarificationNeeded={identificationResult.clarification_needed}
          rawInput={identificationResult.rawInput ?? ''}
          jobId={jobId}
          suggestedDepartmentId={identificationResult.suggestedDepartmentId}
          onGenerationStarted={handleGenerationStarted}
        />
      )}

      {/* Empty state -- identification completed but found no processes */}
      {identificationResult && identificationResult.processes.length === 0 && (
        <div className="rounded-xl border border-dashed border-[var(--border-primary)] bg-[var(--bg-primary)] px-6 py-12 text-center">
          <h3 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">
            No Processes Identified
          </h3>
          <p className="mb-4 text-sm text-[var(--text-secondary)]">
            We could not identify any standard operating processes from your
            input. Try providing more detailed information about your workflow.
          </p>
          <Link
            href="/sops/new"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Try Again
          </Link>
        </div>
      )}
    </div>
  );
}
