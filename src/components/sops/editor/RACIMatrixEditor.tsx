'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { RACIEntry } from '@/types/sop';

interface RACIMatrixEditorProps {
  raci: RACIEntry[];
  onChange: (raci: RACIEntry[]) => void;
}

const RACI_FIELDS: { key: keyof RACIEntry; label: string }[] = [
  { key: 'activity', label: 'Activity' },
  { key: 'responsible', label: 'Responsible' },
  { key: 'accountable', label: 'Accountable' },
  { key: 'consulted', label: 'Consulted' },
  { key: 'informed', label: 'Informed' },
];

function RACIMatrixEditor({ raci, onChange }: RACIMatrixEditorProps) {
  const handleUpdate = (index: number, field: keyof RACIEntry, value: string) => {
    const updated = raci.map((entry, i) =>
      i === index ? { ...entry, [field]: value } : entry
    );
    onChange(updated);
  };

  const handleAdd = () => {
    onChange([
      ...raci,
      { activity: '', responsible: '', accountable: '', consulted: '', informed: '' },
    ]);
  };

  const handleRemove = (index: number) => {
    onChange(raci.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">RACI Matrix</h3>
        <Button variant="ghost" size="sm" onClick={handleAdd}>
          <Plus className="h-4 w-4" />
          Add Row
        </Button>
      </div>

      {raci.length === 0 ? (
        <p className="text-sm text-[var(--text-tertiary)] italic">No RACI entries added yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[var(--border-primary)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]">
                {RACI_FIELDS.map((field) => (
                  <th
                    key={field.key}
                    className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                  >
                    {field.label}
                  </th>
                ))}
                <th className="w-10 px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {raci.map((entry, index) => (
                <tr
                  key={index}
                  className="border-b border-[var(--border-primary)] last:border-b-0"
                >
                  {RACI_FIELDS.map((field) => (
                    <td key={field.key} className="px-1 py-1">
                      <input
                        type="text"
                        value={entry[field.key]}
                        onChange={(e) => handleUpdate(index, field.key, e.target.value)}
                        placeholder={field.label}
                        className="w-full rounded border-0 bg-transparent px-2 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-500"
                      />
                    </td>
                  ))}
                  <td className="px-1 py-1 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemove(index)}
                      className="rounded-lg p-1.5 text-[var(--text-tertiary)] transition-colors hover:bg-red-50 hover:text-danger dark:hover:bg-red-900/20"
                      aria-label={`Remove row: ${entry.activity || 'untitled'}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export { RACIMatrixEditor };
