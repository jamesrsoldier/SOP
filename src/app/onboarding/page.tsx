'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { Stepper } from '@/components/ui/Stepper';
import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard';

// ============================================================
// Step labels for the Stepper
// ============================================================

const STEP_LABELS = [
  { label: 'Welcome' },
  { label: 'Company' },
  { label: 'Branding' },
  { label: 'Departments' },
  { label: 'First SOP' },
  { label: 'Ready!' },
];

// ============================================================
// Page Component
// ============================================================

export default function OnboardingPage() {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [orgId, setOrgId] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [skipping, setSkipping] = useState(false);

  // Fetch user info on mount
  useEffect(() => {
    async function fetchUser() {
      try {
        const supabase = getSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push('/login');
          return;
        }

        // Get profile
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('full_name, org_id')
          .eq('id', user.id)
          .single();

        if (profile) {
          setUserName(profile.full_name ?? '');
          setOrgId(profile.org_id ?? '');
        }
      } catch {
        // If we can't get user info, continue with empty state
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [router]);

  // Skip to dashboard handler
  async function handleSkip() {
    setSkipping(true);
    try {
      if (orgId) {
        const supabase = getSupabaseBrowserClient();
        await supabase
          .from('organizations')
          .update({
            onboarding_completed: true,
            onboarding_completed_at: new Date().toISOString(),
            onboarding_step: 'completed',
          })
          .eq('id', orgId);
      }
      router.push('/dashboard');
    } catch {
      router.push('/dashboard');
    }
  }

  const handleStepChange = useCallback((step: number) => {
    setCurrentStep(step);
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-secondary)]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          <p className="text-sm text-[var(--text-secondary)]">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-secondary)]">
      {/* Top bar */}
      <header className="border-b border-[var(--border-primary)] bg-[var(--bg-primary)] px-4 py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
              <span className="text-sm font-bold text-white">S</span>
            </div>
            <span className="text-lg font-bold text-[var(--text-primary)]">
              SOPForge
            </span>
          </div>
          <button
            onClick={handleSkip}
            disabled={skipping}
            className="text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-50"
          >
            {skipping ? 'Redirecting...' : 'Skip to Dashboard'}
          </button>
        </div>
      </header>

      {/* Stepper */}
      <div className="border-b border-[var(--border-primary)] bg-[var(--bg-primary)] px-4 py-5">
        <div className="mx-auto max-w-2xl">
          <Stepper steps={STEP_LABELS} currentStep={currentStep} />
        </div>
      </div>

      {/* Wizard content */}
      <OnboardingWizard
        userName={userName}
        orgId={orgId}
        onStepChange={handleStepChange}
      />

      {/* Footer skip link */}
      <div className="border-t border-[var(--border-primary)] bg-[var(--bg-primary)] px-4 py-3 text-center">
        <Link
          href="/dashboard"
          onClick={(e) => {
            e.preventDefault();
            handleSkip();
          }}
          className="text-xs text-[var(--text-tertiary)] underline transition-colors hover:text-[var(--text-secondary)]"
        >
          Skip onboarding and go to dashboard
        </Link>
      </div>
    </div>
  );
}
