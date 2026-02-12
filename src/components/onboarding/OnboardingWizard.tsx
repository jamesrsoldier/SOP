'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/useToast';
import { DEPARTMENTS_SUGGESTIONS } from '@/lib/utils/constants';
import { Button } from '@/components/ui/Button';
import { WelcomeStep } from './steps/WelcomeStep';
import { CompanySetupStep } from './steps/CompanySetupStep';
import type { CompanySetupData } from './steps/CompanySetupStep';
import { BrandingStep } from './steps/BrandingStep';
import type { BrandingData } from './steps/BrandingStep';
import { DepartmentsStep } from './steps/DepartmentsStep';
import { FirstSOPStep } from './steps/FirstSOPStep';
import { ReadyStep } from './steps/ReadyStep';

// ============================================================
// Types
// ============================================================

export interface OnboardingData {
  company: CompanySetupData;
  branding: BrandingData;
  departments: string[];
  braindump: string;
}

interface OnboardingWizardProps {
  userName: string;
  orgId: string;
  onStepChange: (step: number) => void;
}

// ============================================================
// Default state factory
// ============================================================

function createDefaultData(): OnboardingData {
  return {
    company: {
      companyName: '',
      industry: '',
      teamSize: '',
    },
    branding: {
      logoFile: null,
      primaryColor: '#10B981',
    },
    departments: [],
    braindump: '',
  };
}

// ============================================================
// Constants
// ============================================================

const TOTAL_STEPS = 6;

// ============================================================
// Component
// ============================================================

function OnboardingWizard({ userName, orgId, onStepChange }: OnboardingWizardProps) {
  const router = useRouter();
  const { addToast } = useToast();

  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>(createDefaultData);
  const [saving, setSaving] = useState(false);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [isAnimating, setIsAnimating] = useState(false);
  const prefersReducedMotion = useRef(false);

  // Detect reduced motion preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotion.current = mq.matches;
    const handler = (e: MediaQueryListEvent) => {
      prefersReducedMotion.current = e.matches;
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Initialize departments based on industry when moving to department step
  useEffect(() => {
    if (currentStep === 3 && data.departments.length === 0) {
      const industry = data.company.industry;
      const key =
        industry && industry in DEPARTMENTS_SUGGESTIONS
          ? industry
          : 'General';
      const suggestions =
        DEPARTMENTS_SUGGESTIONS[key] ?? DEPARTMENTS_SUGGESTIONS['General'];
      setData((prev) => ({ ...prev, departments: [...suggestions] }));
    }
  }, [currentStep, data.company.industry, data.departments.length]);

  // Notify parent of step changes
  useEffect(() => {
    onStepChange(currentStep);
  }, [currentStep, onStepChange]);

  // ----------------------------------------
  // Navigation
  // ----------------------------------------

  const animateTransition = useCallback(
    (dir: 'forward' | 'backward', callback: () => void) => {
      if (prefersReducedMotion.current) {
        callback();
        return;
      }
      setDirection(dir);
      setIsAnimating(true);
      // Short timeout to let exit animation play
      setTimeout(() => {
        callback();
        setIsAnimating(false);
      }, 150);
    },
    []
  );

  const goNext = useCallback(() => {
    if (currentStep < TOTAL_STEPS - 1) {
      animateTransition('forward', () => setCurrentStep((s) => s + 1));
    }
  }, [currentStep, animateTransition]);

  const goBack = useCallback(() => {
    if (currentStep > 0) {
      animateTransition('backward', () => setCurrentStep((s) => s - 1));
    }
  }, [currentStep, animateTransition]);

  // ----------------------------------------
  // Data updaters
  // ----------------------------------------

  const updateCompany = useCallback((company: CompanySetupData) => {
    setData((prev) => ({ ...prev, company }));
  }, []);

  const updateBranding = useCallback((branding: BrandingData) => {
    setData((prev) => ({ ...prev, branding }));
  }, []);

  const updateDepartments = useCallback((departments: string[]) => {
    setData((prev) => ({ ...prev, departments }));
  }, []);

  const updateBraindump = useCallback((braindump: string) => {
    setData((prev) => ({ ...prev, braindump }));
  }, []);

  // ----------------------------------------
  // Validation
  // ----------------------------------------

  const canProceed = useCallback((): boolean => {
    switch (currentStep) {
      case 0: // Welcome
        return true;
      case 1: // Company Setup — name required
        return data.company.companyName.trim().length > 0;
      case 2: // Branding — always can proceed
        return true;
      case 3: // Departments — at least one
        return data.departments.length > 0;
      case 4: // First SOP — always can proceed (has skip)
        return true;
      case 5: // Ready
        return true;
      default:
        return true;
    }
  }, [currentStep, data.company.companyName, data.departments.length]);

  // ----------------------------------------
  // Save & Complete
  // ----------------------------------------

  const saveAndComplete = useCallback(
    async (navigateTo: 'sops' | 'dashboard') => {
      setSaving(true);
      try {
        const supabase = getSupabaseBrowserClient();

        // Update organization record
        const orgUpdate: Record<string, unknown> = {
          name: data.company.companyName || undefined,
          industry: data.company.industry || undefined,
          team_size: data.company.teamSize
            ? data.company.teamSize === '100+'
              ? 100
              : parseInt(data.company.teamSize.split('-')[0], 10)
            : undefined,
          brand_colors: {
            primary: data.branding.primaryColor,
            secondary: '#6B7280',
            accent: data.branding.primaryColor,
          },
          onboarding_completed: true,
          onboarding_step: 'completed',
          onboarding_completed_at: new Date().toISOString(),
        };

        await supabase
          .from('organizations')
          .update(orgUpdate)
          .eq('id', orgId);

        // Upload logo if provided
        if (data.branding.logoFile) {
          const ext = data.branding.logoFile.name.split('.').pop() ?? 'png';
          const filePath = `${orgId}/logo.${ext}`;

          const { error: uploadError } = await supabase.storage
            .from('logos')
            .upload(filePath, data.branding.logoFile, {
              upsert: true,
            });

          if (!uploadError) {
            const {
              data: { publicUrl },
            } = supabase.storage.from('logos').getPublicUrl(filePath);

            await supabase
              .from('organizations')
              .update({ logo_url: publicUrl })
              .eq('id', orgId);
          }
        }

        // Create departments
        if (data.departments.length > 0) {
          // First, remove existing departments to avoid duplicates
          await supabase
            .from('departments')
            .delete()
            .eq('org_id', orgId);

          const departmentRows = data.departments.map((name, index) => ({
            org_id: orgId,
            name,
            sort_order: index,
            color: data.branding.primaryColor,
            icon: 'folder',
          }));

          await supabase.from('departments').insert(departmentRows);
        }

        addToast('Onboarding complete! Welcome to SOPForge.', 'success');

        if (navigateTo === 'sops') {
          router.push('/sops/new');
        } else {
          router.push('/dashboard');
        }
      } catch (err) {
        console.error('Onboarding save error:', err);
        addToast(
          'Something went wrong saving your settings. Please try again.',
          'error'
        );
        setSaving(false);
      }
    },
    [data, orgId, router, addToast]
  );

  // ----------------------------------------
  // Render step content
  // ----------------------------------------

  function renderStep() {
    switch (currentStep) {
      case 0:
        return <WelcomeStep userName={userName} onNext={goNext} />;
      case 1:
        return (
          <CompanySetupStep data={data.company} onChange={updateCompany} />
        );
      case 2:
        return (
          <BrandingStep data={data.branding} onChange={updateBranding} />
        );
      case 3:
        return (
          <DepartmentsStep
            industry={data.company.industry}
            selectedDepartments={data.departments}
            onChange={updateDepartments}
          />
        );
      case 4:
        return (
          <FirstSOPStep
            braindump={data.braindump}
            onChange={updateBraindump}
            onNext={goNext}
            onSkip={goNext}
          />
        );
      case 5:
        return (
          <ReadyStep
            companyName={data.company.companyName}
            departmentCount={data.departments.length}
            onCreateSOP={() => saveAndComplete('sops')}
            onGoToDashboard={() => saveAndComplete('dashboard')}
            loading={saving}
          />
        );
      default:
        return null;
    }
  }

  // ----------------------------------------
  // Animation classes
  // ----------------------------------------

  const animationClass = prefersReducedMotion.current
    ? ''
    : cn(
        'transition-all duration-200 ease-out',
        isAnimating
          ? direction === 'forward'
            ? 'translate-x-4 opacity-0'
            : '-translate-x-4 opacity-0'
          : 'translate-x-0 opacity-100'
      );

  // ----------------------------------------
  // Should we show the bottom nav bar?
  // Steps 0 (Welcome), 4 (FirstSOP), and 5 (Ready) have their own nav
  // ----------------------------------------

  const showBottomNav =
    currentStep !== 0 && currentStep !== 4 && currentStep !== 5;

  return (
    <div className="flex flex-1 flex-col">
      {/* Step content */}
      <div className="flex flex-1 items-start justify-center px-4 py-8 sm:items-center sm:py-12">
        <div className={cn('w-full max-w-lg', animationClass)}>
          {renderStep()}
        </div>
      </div>

      {/* Bottom navigation — shown for steps 1,2,3 */}
      {showBottomNav && (
        <div className="border-t border-[var(--border-primary)] bg-[var(--bg-primary)] px-4 py-4">
          <div className="mx-auto flex max-w-lg items-center justify-between">
            <Button variant="ghost" onClick={goBack} disabled={saving}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            <Button
              onClick={goNext}
              disabled={!canProceed() || saving}
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export { OnboardingWizard };
