'use client';

import { useState, useCallback } from 'react';
import { FolderOpen, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { DEPARTMENTS_SUGGESTIONS } from '@/lib/utils/constants';

interface DepartmentsStepProps {
  industry: string;
  selectedDepartments: string[];
  onChange: (departments: string[]) => void;
}

function DepartmentsStep({
  industry,
  selectedDepartments,
  onChange,
}: DepartmentsStepProps) {
  const [customInput, setCustomInput] = useState('');

  // Get suggestions for the selected industry, fall back to General
  const key = industry && industry in DEPARTMENTS_SUGGESTIONS ? industry : 'General';
  const suggestions = DEPARTMENTS_SUGGESTIONS[key] ?? DEPARTMENTS_SUGGESTIONS['General'];

  const toggleDepartment = useCallback(
    (dept: string) => {
      if (selectedDepartments.includes(dept)) {
        onChange(selectedDepartments.filter((d) => d !== dept));
      } else {
        onChange([...selectedDepartments, dept]);
      }
    },
    [selectedDepartments, onChange]
  );

  const addCustomDepartment = useCallback(() => {
    const trimmed = customInput.trim();
    if (trimmed && !selectedDepartments.includes(trimmed)) {
      onChange([...selectedDepartments, trimmed]);
      setCustomInput('');
    }
  }, [customInput, selectedDepartments, onChange]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addCustomDepartment();
      }
    },
    [addCustomDepartment]
  );

  const removeDepartment = useCallback(
    (dept: string) => {
      onChange(selectedDepartments.filter((d) => d !== dept));
    },
    [selectedDepartments, onChange]
  );

  // Determine which departments are custom (not in current suggestions)
  const customDepartments = selectedDepartments.filter(
    (d) => !suggestions.includes(d)
  );

  return (
    <div className="flex flex-col items-center">
      {/* Icon */}
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-950/30">
        <FolderOpen className="h-8 w-8 text-brand-500 dark:text-brand-400" />
      </div>

      <h2 className="mb-2 text-2xl font-bold text-[var(--text-primary)]">
        Set up your departments
      </h2>
      <p className="mb-2 text-sm text-[var(--text-secondary)]">
        Select the departments that match your organization. SOPs will be
        organized by department.
      </p>
      {industry && industry !== 'Other' && (
        <p className="mb-6 text-xs text-[var(--text-tertiary)]">
          Showing suggestions for <span className="font-medium">{industry}</span>
        </p>
      )}
      {(!industry || industry === 'Other') && (
        <p className="mb-6 text-xs text-[var(--text-tertiary)]">
          Showing general suggestions
        </p>
      )}

      <div className="w-full max-w-md space-y-6">
        {/* Suggested departments as checkboxes */}
        <div>
          <label className="mb-3 block text-sm font-medium text-[var(--text-primary)]">
            Suggested Departments
          </label>
          <div className="grid grid-cols-2 gap-2">
            {suggestions.map((dept) => {
              const isChecked = selectedDepartments.includes(dept);
              return (
                <label
                  key={dept}
                  className={cn(
                    'flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm transition-colors',
                    isChecked
                      ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/30 dark:text-brand-300 dark:border-brand-600'
                      : 'border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleDepartment(dept)}
                    className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                  />
                  {dept}
                </label>
              );
            })}
          </div>
        </div>

        {/* Custom department input */}
        <div>
          <label className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
            Add Custom Department
          </label>
          <div className="flex gap-2">
            <Input
              placeholder="e.g. Research & Development"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={handleKeyDown}
              wrapperClassName="flex-1"
            />
            <Button
              variant="secondary"
              onClick={addCustomDepartment}
              disabled={!customInput.trim()}
              className="shrink-0"
            >
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
        </div>

        {/* Custom departments list */}
        {customDepartments.length > 0 && (
          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
              Custom Departments
            </label>
            <div className="flex flex-wrap gap-2">
              {customDepartments.map((dept) => (
                <span
                  key={dept}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-700 dark:bg-brand-900 dark:text-brand-300"
                >
                  {dept}
                  <button
                    type="button"
                    onClick={() => removeDepartment(dept)}
                    className="rounded-full p-0.5 transition-colors hover:bg-brand-200 dark:hover:bg-brand-800"
                    aria-label={`Remove ${dept}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Summary */}
        <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-3">
          <p className="text-sm text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">
              {selectedDepartments.length}
            </span>{' '}
            department{selectedDepartments.length !== 1 ? 's' : ''} selected
          </p>
        </div>
      </div>
    </div>
  );
}

export { DepartmentsStep };
