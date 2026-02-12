'use client';

import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';

interface SectionEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onRegenerate?: () => void;
}

function SectionEditor({ label, value, onChange, onRegenerate }: SectionEditorProps) {
  const charCount = value.length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{label}</h3>
        {onRegenerate && (
          <Button variant="ghost" size="sm" onClick={onRegenerate}>
            <RefreshCw className="h-3.5 w-3.5" />
            Regenerate
          </Button>
        )}
      </div>

      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Enter ${label.toLowerCase()}...`}
        rows={5}
      />

      <div className="flex justify-end">
        <span className="text-xs text-[var(--text-tertiary)]">
          {charCount.toLocaleString()} character{charCount !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
}

export { SectionEditor };
