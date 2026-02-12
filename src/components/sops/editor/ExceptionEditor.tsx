'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Card } from '@/components/ui/Card';
import type { SOPException } from '@/types/sop';

interface ExceptionEditorProps {
  exceptions: SOPException[];
  onChange: (exceptions: SOPException[]) => void;
}

function ExceptionEditor({ exceptions, onChange }: ExceptionEditorProps) {
  const handleUpdate = (index: number, field: keyof SOPException, value: string) => {
    const updated = exceptions.map((exc, i) =>
      i === index ? { ...exc, [field]: value } : exc
    );
    onChange(updated);
  };

  const handleAdd = () => {
    onChange([...exceptions, { scenario: '', resolution: '', escalation: '' }]);
  };

  const handleRemove = (index: number) => {
    onChange(exceptions.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Exceptions</h3>
        <Button variant="ghost" size="sm" onClick={handleAdd}>
          <Plus className="h-4 w-4" />
          Add Exception
        </Button>
      </div>

      {exceptions.length === 0 && (
        <p className="text-sm text-[var(--text-tertiary)] italic">No exceptions added yet.</p>
      )}

      {exceptions.map((exc, index) => (
        <Card key={index} padding="sm" className="relative">
          <button
            type="button"
            onClick={() => handleRemove(index)}
            className="absolute top-3 right-3 rounded-lg p-1.5 text-[var(--text-tertiary)] transition-colors hover:bg-red-50 hover:text-danger dark:hover:bg-red-900/20"
            aria-label={`Remove exception: ${exc.scenario || 'untitled'}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>

          <div className="space-y-3 pr-10">
            <Textarea
              label="Scenario"
              placeholder="Describe the exception scenario..."
              value={exc.scenario}
              onChange={(e) => handleUpdate(index, 'scenario', e.target.value)}
              rows={2}
            />
            <Textarea
              label="Resolution"
              placeholder="How should this be resolved?"
              value={exc.resolution}
              onChange={(e) => handleUpdate(index, 'resolution', e.target.value)}
              rows={2}
            />
            <Input
              label="Escalation"
              placeholder="Who to escalate to..."
              value={exc.escalation}
              onChange={(e) => handleUpdate(index, 'escalation', e.target.value)}
            />
          </div>
        </Card>
      ))}
    </div>
  );
}

export { ExceptionEditor };
