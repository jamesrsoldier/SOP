'use client';

import { useCallback } from 'react';
import { Palette, Check } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { FileUpload } from '@/components/ui/FileUpload';

const COLOR_PRESETS = [
  { name: 'Emerald', value: '#10B981' },
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Purple', value: '#8B5CF6' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Yellow', value: '#EAB308' },
];

interface BrandingData {
  logoFile: File | null;
  primaryColor: string;
}

interface BrandingStepProps {
  data: BrandingData;
  onChange: (data: BrandingData) => void;
}

function BrandingStep({ data, onChange }: BrandingStepProps) {
  const handleFileSelect = useCallback(
    (file: File) => {
      onChange({ ...data, logoFile: file });
    },
    [data, onChange]
  );

  const handleColorChange = useCallback(
    (color: string) => {
      onChange({ ...data, primaryColor: color });
    },
    [data, onChange]
  );

  return (
    <div className="flex flex-col items-center">
      {/* Icon */}
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-950/30">
        <Palette className="h-8 w-8 text-brand-500 dark:text-brand-400" />
      </div>

      <h2 className="mb-2 text-2xl font-bold text-[var(--text-primary)]">
        Customize your brand
      </h2>
      <p className="mb-8 text-sm text-[var(--text-secondary)]">
        Your SOPs will use these brand settings. You can always change this
        later.
      </p>

      <div className="w-full max-w-md space-y-8">
        {/* Logo upload */}
        <div>
          <label className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
            Company Logo
          </label>
          <FileUpload
            accept="image/*"
            maxSize={5 * 1024 * 1024}
            onFile={handleFileSelect}
            label="Upload your logo"
            description="PNG, JPG, or SVG up to 5MB"
          />
        </div>

        {/* Color picker */}
        <div>
          <label className="mb-3 block text-sm font-medium text-[var(--text-primary)]">
            Primary Brand Color
          </label>

          {/* Preset swatches */}
          <div className="mb-4 flex flex-wrap gap-3">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => handleColorChange(preset.value)}
                className={cn(
                  'group relative flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all',
                  data.primaryColor.toLowerCase() ===
                    preset.value.toLowerCase()
                    ? 'border-[var(--text-primary)] scale-110'
                    : 'border-transparent hover:scale-105'
                )}
                title={preset.name}
                aria-label={`Select ${preset.name} color`}
              >
                <span
                  className="h-full w-full rounded-full"
                  style={{ backgroundColor: preset.value }}
                />
                {data.primaryColor.toLowerCase() ===
                  preset.value.toLowerCase() && (
                  <Check className="absolute h-4 w-4 text-white drop-shadow-md" />
                )}
              </button>
            ))}
          </div>

          {/* Custom color input */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                type="color"
                value={data.primaryColor}
                onChange={(e) => handleColorChange(e.target.value)}
                className="h-10 w-10 cursor-pointer rounded-lg border border-[var(--border-primary)] bg-transparent p-0.5"
                aria-label="Custom color picker"
              />
            </div>
            <input
              type="text"
              value={data.primaryColor}
              onChange={(e) => {
                const val = e.target.value;
                if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                  handleColorChange(val);
                }
              }}
              placeholder="#10B981"
              className="w-28 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-2 text-sm font-mono text-[var(--text-primary)] uppercase focus:outline-none focus:ring-2 focus:ring-brand-500"
              aria-label="Color hex value"
            />
            <span className="text-xs text-[var(--text-tertiary)]">
              Custom
            </span>
          </div>
        </div>

        {/* Preview card */}
        <div>
          <label className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
            Preview
          </label>
          <div className="overflow-hidden rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)]">
            {/* Preview header */}
            <div
              className="px-4 py-3"
              style={{ backgroundColor: data.primaryColor }}
            >
              <div className="flex items-center gap-2">
                {data.logoFile ? (
                  <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded bg-white/20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={URL.createObjectURL(data.logoFile)}
                      alt="Logo preview"
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded bg-white/20">
                    <span className="text-sm font-bold text-white">S</span>
                  </div>
                )}
                <span className="text-sm font-semibold text-white">
                  Your SOP Document
                </span>
              </div>
            </div>
            {/* Preview body */}
            <div className="p-4">
              <div
                className="mb-2 h-2.5 w-3/4 rounded"
                style={{
                  backgroundColor: data.primaryColor,
                  opacity: 0.2,
                }}
              />
              <div className="mb-1.5 h-2 w-full rounded bg-gray-200 dark:bg-gray-700" />
              <div className="mb-1.5 h-2 w-5/6 rounded bg-gray-200 dark:bg-gray-700" />
              <div className="h-2 w-2/3 rounded bg-gray-200 dark:bg-gray-700" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { BrandingStep };
export type { BrandingData };
