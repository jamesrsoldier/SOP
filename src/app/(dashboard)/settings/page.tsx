'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Save, Upload, Building2 } from 'lucide-react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/useToast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { Organization } from '@/types/database';

const settingsSchema = z.object({
  name: z.string().min(1, 'Company name is required'),
  industry: z.string().optional(),
  team_size: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  website: z.string().optional(),
  brand_primary: z.string().optional(),
});

type SettingsFormData = z.infer<typeof settingsSchema>;

const industryOptions = [
  { value: '', label: 'Select industry' },
  { value: 'technology', label: 'Technology' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'finance', label: 'Finance' },
  { value: 'education', label: 'Education' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'retail', label: 'Retail' },
  { value: 'hospitality', label: 'Hospitality' },
  { value: 'construction', label: 'Construction' },
  { value: 'consulting', label: 'Consulting' },
  { value: 'nonprofit', label: 'Non-profit' },
  { value: 'government', label: 'Government' },
  { value: 'other', label: 'Other' },
];

const teamSizeOptions = [
  { value: '', label: 'Select team size' },
  { value: '1', label: '1-5' },
  { value: '10', label: '6-10' },
  { value: '25', label: '11-25' },
  { value: '50', label: '26-50' },
  { value: '100', label: '51-100' },
  { value: '250', label: '101-250' },
  { value: '500', label: '250+' },
];

export default function SettingsPage() {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<SettingsFormData>({
    defaultValues: {
      name: '',
      industry: '',
      team_size: '',
      email: '',
      phone: '',
      website: '',
      brand_primary: '#10b981',
    },
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const supabase = getSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const { data: profile } = await supabase
          .from('user_profiles')
          .select('org_id')
          .eq('id', user.id)
          .single();

        if (!profile?.org_id) return;

        const { data: org } = await supabase
          .from('organizations')
          .select('*')
          .eq('id', profile.org_id)
          .single();

        if (org) {
          const organization = org as Organization;
          reset({
            name: organization.name || '',
            industry: organization.industry || '',
            team_size: organization.team_size
              ? String(organization.team_size)
              : '',
            email: organization.email || '',
            phone: organization.phone || '',
            website: organization.website || '',
            brand_primary:
              organization.brand_colors?.primary || '#10b981',
          });
        }
      } catch {
        addToast('Failed to load settings', 'error');
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, [reset, addToast]);

  async function onSubmit(data: SettingsFormData) {
    setSaving(true);

    try {
      const supabase = getSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        addToast('Not authenticated', 'error');
        return;
      }

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('org_id')
        .eq('id', user.id)
        .single();

      if (!profile?.org_id) {
        addToast('Organization not found', 'error');
        return;
      }

      const updateData: Record<string, unknown> = {
        name: data.name,
        industry: data.industry || null,
        team_size: data.team_size ? Number(data.team_size) : null,
        email: data.email || null,
        phone: data.phone || null,
        website: data.website || null,
        brand_colors: {
          primary: data.brand_primary || '#10b981',
          secondary: '#6ee7b7',
          accent: '#047857',
        },
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('organizations')
        .update(updateData)
        .eq('id', profile.org_id);

      if (error) {
        addToast(`Failed to save: ${error.message}`, 'error');
      } else {
        addToast('Settings saved successfully', 'success');
        reset(data);
      }
    } catch {
      addToast('Something went wrong', 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 rounded bg-[var(--bg-tertiary)]" />
          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6">
            <div className="space-y-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-4 w-24 rounded bg-[var(--bg-tertiary)]" />
                  <div className="h-10 w-full rounded bg-[var(--bg-tertiary)]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage your company profile and preferences
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Company profile card */}
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-950/50">
              <Building2 className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Company Profile
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                This information appears on your generated SOPs
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Company name"
                placeholder="Acme Corp"
                error={errors.name?.message}
                {...register('name')}
              />
            </div>

            <Select
              label="Industry"
              options={industryOptions}
              error={errors.industry?.message}
              {...register('industry')}
            />

            <Select
              label="Team size"
              options={teamSizeOptions}
              error={errors.team_size?.message}
              {...register('team_size')}
            />

            <Input
              label="Email"
              type="email"
              placeholder="hello@company.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Phone"
              type="tel"
              placeholder="+1 (555) 000-0000"
              error={errors.phone?.message}
              {...register('phone')}
            />

            <div className="sm:col-span-2">
              <Input
                label="Website"
                type="url"
                placeholder="https://company.com"
                error={errors.website?.message}
                {...register('website')}
              />
            </div>
          </div>
        </div>

        {/* Brand card */}
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6">
          <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">
            Branding
          </h2>

          {/* Logo upload placeholder */}
          <div className="mb-6">
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
              Company Logo
            </label>
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-dashed border-[var(--border-primary)] bg-[var(--bg-secondary)]">
                <Upload className="h-6 w-6 text-[var(--text-tertiary)]" />
              </div>
              <div>
                <p className="text-sm text-[var(--text-secondary)]">
                  Upload your company logo
                </p>
                <p className="text-xs text-[var(--text-tertiary)]">
                  PNG, JPG, or SVG up to 2MB
                </p>
              </div>
            </div>
          </div>

          {/* Brand color */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
              Primary brand color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                className="h-10 w-14 cursor-pointer rounded-lg border border-[var(--border-primary)] bg-transparent p-1"
                {...register('brand_primary')}
              />
              <Input
                placeholder="#10b981"
                className="max-w-[140px]"
                {...register('brand_primary')}
              />
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end">
          <Button type="submit" loading={saving} disabled={!isDirty} size="lg">
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
