'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { SOPDefinition } from '@/types/sop';

interface DefinitionEditorProps {
  definitions: SOPDefinition[];
  onChange: (definitions: SOPDefinition[]) => void;
}

function DefinitionEditor({ definitions, onChange }: DefinitionEditorProps) {
  const handleUpdate = (index: number, field: keyof SOPDefinition, value: string) => {
    const updated = definitions.map((def, i) =>
      i === index ? { ...def, [field]: value } : def
    );
    onChange(updated);
  };

  const handleAdd = () => {
    onChange([...definitions, { term: '', definition: '' }]);
  };

  const handleRemove = (index: number) => {
    onChange(definitions.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Definitions</h3>
        <Button variant="ghost" size="sm" onClick={handleAdd}>
          <Plus className="h-4 w-4" />
          Add Definition
        </Button>
      </div>

      {definitions.length === 0 && (
        <p className="text-sm text-[var(--text-tertiary)] italic">No definitions added yet.</p>
      )}

      {definitions.map((def, index) => (
        <div key={index} className="flex items-start gap-3">
          <Input
            placeholder="Term"
            value={def.term}
            onChange={(e) => handleUpdate(index, 'term', e.target.value)}
            wrapperClassName="flex-[1]"
          />
          <Input
            placeholder="Definition"
            value={def.definition}
            onChange={(e) => handleUpdate(index, 'definition', e.target.value)}
            wrapperClassName="flex-[2]"
          />
          <button
            type="button"
            onClick={() => handleRemove(index)}
            className="mt-2 rounded-lg p-1.5 text-[var(--text-tertiary)] transition-colors hover:bg-red-50 hover:text-danger dark:hover:bg-red-900/20"
            aria-label={`Remove definition: ${def.term || 'untitled'}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export { DefinitionEditor };
