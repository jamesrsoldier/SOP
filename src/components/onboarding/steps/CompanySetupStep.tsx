'use client';

import { Building2 } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

const INDUSTRY_OPTIONS = [
  { value: '', label: 'Select your industry' },
  { value: 'Technology', label: 'Technology' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Retail', label: 'Retail' },
  { value: 'Manufacturing', label: 'Manufacturing' },
  { value: 'Education', label: 'Education' },
  { value: 'Legal', label: 'Legal' },
  { value: 'Real Estate', label: 'Real Estate' },
  { value: 'Hospitality', label: 'Hospitality' },
  { value: 'Construction', label: 'Construction' },
  { value: 'Consulting', label: 'Consulting' },
  { value: 'Other', label: 'Other' },
];

const TEAM_SIZE_OPTIONS = [
  { value: '', label: 'Select team size' },
  { value: '1', label: 'Just me' },
  { value: '2-5', label: '2-5 people' },
  { value: '6-10', label: '6-10 people' },
  { value: '11-25', label: '11-25 people' },
  { value: '26-50', label: '26-50 people' },
  { value: '51-100', label: '51-100 people' },
  { value: '100+', label: '100+ people' },
];

interface CompanySetupData {
  companyName: string;
  industry: string;
  teamSize: string;
}

interface CompanySetupStepProps {
  data: CompanySetupData;
  onChange: (data: CompanySetupData) => void;
}

function CompanySetupStep({ data, onChange }: CompanySetupStepProps) {
  return (
    <div className="flex flex-col items-center">
      {/* Icon */}
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-950/30">
        <Building2 className="h-8 w-8 text-brand-500 dark:text-brand-400" />
      </div>

      <h2 className="mb-2 text-2xl font-bold text-[var(--text-primary)]">
        Tell us about your company
      </h2>
      <p className="mb-8 text-sm text-[var(--text-secondary)]">
        This helps us tailor SOPForge to your organization
      </p>

      {/* Form fields */}
      <div className="w-full max-w-md space-y-5">
        <Input
          label="Company Name"
          placeholder="e.g. Acme Corp"
          value={data.companyName}
          onChange={(e) =>
            onChange({ ...data, companyName: e.target.value })
          }
          required
        />

        <Select
          label="Industry"
          options={INDUSTRY_OPTIONS}
          value={data.industry}
          onChange={(e) =>
            onChange({ ...data, industry: e.target.value })
          }
        />

        <Select
          label="Team Size"
          options={TEAM_SIZE_OPTIONS}
          value={data.teamSize}
          onChange={(e) =>
            onChange({ ...data, teamSize: e.target.value })
          }
        />
      </div>
    </div>
  );
}

export { CompanySetupStep };
export type { CompanySetupData };
