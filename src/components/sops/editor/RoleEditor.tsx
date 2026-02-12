'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { SOPRole } from '@/types/sop';

interface RoleEditorProps {
  roles: SOPRole[];
  onChange: (roles: SOPRole[]) => void;
}

function RoleEditor({ roles, onChange }: RoleEditorProps) {
  const handleUpdate = (index: number, field: keyof SOPRole, value: string) => {
    const updated = roles.map((role, i) =>
      i === index ? { ...role, [field]: value } : role
    );
    onChange(updated);
  };

  const handleAdd = () => {
    onChange([...roles, { name: '', description: '' }]);
  };

  const handleRemove = (index: number) => {
    onChange(roles.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Roles</h3>
        <Button variant="ghost" size="sm" onClick={handleAdd}>
          <Plus className="h-4 w-4" />
          Add Role
        </Button>
      </div>

      {roles.length === 0 && (
        <p className="text-sm text-[var(--text-tertiary)] italic">No roles added yet.</p>
      )}

      {roles.map((role, index) => (
        <div key={index} className="flex items-start gap-3">
          <Input
            placeholder="Role name"
            value={role.name}
            onChange={(e) => handleUpdate(index, 'name', e.target.value)}
            wrapperClassName="flex-[1]"
          />
          <Input
            placeholder="Description"
            value={role.description}
            onChange={(e) => handleUpdate(index, 'description', e.target.value)}
            wrapperClassName="flex-[2]"
          />
          <button
            type="button"
            onClick={() => handleRemove(index)}
            className="mt-2 rounded-lg p-1.5 text-[var(--text-tertiary)] transition-colors hover:bg-red-50 hover:text-danger dark:hover:bg-red-900/20"
            aria-label={`Remove role: ${role.name || 'untitled'}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export { RoleEditor };
