'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { SOPPrerequisite } from '@/types/sop';

interface PrerequisiteEditorProps {
  prerequisites: SOPPrerequisite[];
  onChange: (prerequisites: SOPPrerequisite[]) => void;
}

function PrerequisiteEditor({ prerequisites, onChange }: PrerequisiteEditorProps) {
  const handleUpdate = (index: number, field: keyof SOPPrerequisite, value: string) => {
    const updated = prerequisites.map((prereq, i) =>
      i === index ? { ...prereq, [field]: value } : prereq
    );
    onChange(updated);
  };

  const handleAdd = () => {
    onChange([...prerequisites, { type: '', description: '' }]);
  };

  const handleRemove = (index: number) => {
    onChange(prerequisites.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Prerequisites</h3>
        <Button variant="ghost" size="sm" onClick={handleAdd}>
          <Plus className="h-4 w-4" />
          Add Prerequisite
        </Button>
      </div>

      {prerequisites.length === 0 && (
        <p className="text-sm text-[var(--text-tertiary)] italic">No prerequisites added yet.</p>
      )}

      {prerequisites.map((prereq, index) => (
        <div key={index} className="flex items-start gap-3">
          <Input
            placeholder="Type (e.g. Access, Tool, Knowledge)"
            value={prereq.type}
            onChange={(e) => handleUpdate(index, 'type', e.target.value)}
            wrapperClassName="flex-[1]"
          />
          <Input
            placeholder="Description"
            value={prereq.description}
            onChange={(e) => handleUpdate(index, 'description', e.target.value)}
            wrapperClassName="flex-[2]"
          />
          <button
            type="button"
            onClick={() => handleRemove(index)}
            className="mt-2 rounded-lg p-1.5 text-[var(--text-tertiary)] transition-colors hover:bg-red-50 hover:text-danger dark:hover:bg-red-900/20"
            aria-label={`Remove prerequisite: ${prereq.type || 'untitled'}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export { PrerequisiteEditor };
