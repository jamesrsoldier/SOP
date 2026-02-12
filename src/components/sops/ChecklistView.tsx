'use client';

import { useState } from 'react';
import { CheckSquare, Square, Printer } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { ChecklistItem } from '@/types/sop';

interface ChecklistViewProps {
  items: ChecklistItem[];
  sopTitle: string;
}

export function ChecklistView({ items, sopTitle }: ChecklistViewProps) {
  const [checkedItems, setCheckedItems] = useState<Set<number>>(new Set());

  function toggleItem(index: number) {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }

  const checkedCount = checkedItems.size;
  const totalCount = items.length;

  return (
    <Card
      className="print:shadow-none print:border-0"
      padding="lg"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          Quick-Reference Checklist
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => window.print()}
          className="print:hidden"
        >
          <Printer className="h-4 w-4" />
          Print
        </Button>
      </div>

      {/* Checklist title */}
      <p className="text-sm text-[var(--text-secondary)] mb-4">{sopTitle}</p>

      {/* Checklist items */}
      <ul className="space-y-1">
        {items.map((item, index) => {
          const isChecked = checkedItems.has(index);

          return (
            <li key={index}>
              <button
                type="button"
                onClick={() => toggleItem(index)}
                className={`
                  flex items-center w-full text-left rounded-lg px-3 py-2
                  transition-colors duration-100
                  hover:bg-[var(--bg-secondary)]
                  ${item.isSubstep ? 'ml-6' : ''}
                `}
              >
                {isChecked ? (
                  <CheckSquare className="h-5 w-5 shrink-0 text-brand-600" />
                ) : (
                  <Square className="h-5 w-5 shrink-0 text-[var(--text-tertiary)]" />
                )}

                <span
                  className={`
                    ml-3 text-sm flex-1
                    ${isChecked
                      ? 'line-through text-[var(--text-tertiary)]'
                      : 'text-[var(--text-primary)]'
                    }
                  `}
                >
                  {item.text}
                </span>

                {item.stepRef && (
                  <span className="ml-2 shrink-0 rounded bg-[var(--bg-secondary)] px-1.5 py-0.5 text-xs text-[var(--text-tertiary)] border border-[var(--border-primary)]">
                    {item.stepRef}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-[var(--border-primary)]">
        <p className="text-sm text-[var(--text-secondary)]">
          {checkedCount}/{totalCount} completed
        </p>
      </div>
    </Card>
  );
}
