'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import type { QualityAssurance } from '@/types/sop';

interface QualityAssuranceEditorProps {
  qualityAssurance: QualityAssurance;
  onChange: (qa: QualityAssurance) => void;
}

function QualityAssuranceEditor({ qualityAssurance, onChange }: QualityAssuranceEditorProps) {
  const handleAddCriteria = () => {
    onChange({
      ...qualityAssurance,
      successCriteria: [...qualityAssurance.successCriteria, ''],
    });
  };

  const handleRemoveCriteria = (index: number) => {
    onChange({
      ...qualityAssurance,
      successCriteria: qualityAssurance.successCriteria.filter((_, i) => i !== index),
    });
  };

  const handleUpdateCriteria = (index: number, value: string) => {
    const updated = qualityAssurance.successCriteria.map((item, i) =>
      i === index ? value : item
    );
    onChange({ ...qualityAssurance, successCriteria: updated });
  };

  const handleAddChecklist = () => {
    onChange({
      ...qualityAssurance,
      auditChecklist: [...qualityAssurance.auditChecklist, ''],
    });
  };

  const handleRemoveChecklist = (index: number) => {
    onChange({
      ...qualityAssurance,
      auditChecklist: qualityAssurance.auditChecklist.filter((_, i) => i !== index),
    });
  };

  const handleUpdateChecklist = (index: number, value: string) => {
    const updated = qualityAssurance.auditChecklist.map((item, i) =>
      i === index ? value : item
    );
    onChange({ ...qualityAssurance, auditChecklist: updated });
  };

  return (
    <div className="space-y-6">
      {/* Success Criteria */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">Success Criteria</h4>
          <Button variant="ghost" size="sm" onClick={handleAddCriteria}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
        {qualityAssurance.successCriteria.length === 0 && (
          <p className="text-sm text-[var(--text-tertiary)] italic">No success criteria added.</p>
        )}
        {qualityAssurance.successCriteria.map((criteria, index) => (
          <div key={index} className="flex items-start gap-3">
            <Input
              placeholder="Success criteria"
              value={criteria}
              onChange={(e) => handleUpdateCriteria(index, e.target.value)}
              wrapperClassName="flex-1"
            />
            <button
              type="button"
              onClick={() => handleRemoveCriteria(index)}
              className="mt-2 rounded-lg p-1.5 text-[var(--text-tertiary)] transition-colors hover:bg-red-50 hover:text-danger dark:hover:bg-red-900/20"
              aria-label="Remove criteria"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Review Schedule */}
      <Textarea
        label="Review Schedule"
        placeholder="e.g. Quarterly review by process owner"
        value={qualityAssurance.reviewSchedule}
        onChange={(e) =>
          onChange({ ...qualityAssurance, reviewSchedule: e.target.value })
        }
        rows={2}
      />

      {/* Audit Checklist */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">Audit Checklist</h4>
          <Button variant="ghost" size="sm" onClick={handleAddChecklist}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
        {qualityAssurance.auditChecklist.length === 0 && (
          <p className="text-sm text-[var(--text-tertiary)] italic">No audit checklist items added.</p>
        )}
        {qualityAssurance.auditChecklist.map((item, index) => (
          <div key={index} className="flex items-start gap-3">
            <Input
              placeholder="Audit checklist item"
              value={item}
              onChange={(e) => handleUpdateChecklist(index, e.target.value)}
              wrapperClassName="flex-1"
            />
            <button
              type="button"
              onClick={() => handleRemoveChecklist(index)}
              className="mt-2 rounded-lg p-1.5 text-[var(--text-tertiary)] transition-colors hover:bg-red-50 hover:text-danger dark:hover:bg-red-900/20"
              aria-label="Remove checklist item"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export { QualityAssuranceEditor };
