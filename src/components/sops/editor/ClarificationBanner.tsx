'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { ClarificationItem } from '@/types/database';

interface ClarificationBannerProps {
  clarifications: ClarificationItem[];
  onResolve: (id: string, answer: string) => void;
}

function ClarificationBanner({ clarifications, onResolve }: ClarificationBannerProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  if (clarifications.length === 0) return null;

  const unresolved = clarifications.filter((c) => !c.resolved);
  const resolved = clarifications.filter((c) => c.resolved);

  const handleSubmit = (id: string) => {
    const answer = answers[id]?.trim();
    if (!answer) return;
    onResolve(id, answer);
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  return (
    <div className="space-y-3">
      {unresolved.length > 0 && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-900/20">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              {unresolved.length} Clarification{unresolved.length !== 1 ? 's' : ''} Needed
            </h3>
          </div>

          <div className="space-y-4">
            {unresolved.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-amber-200 bg-white p-3 dark:border-amber-800 dark:bg-amber-950/30"
              >
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {item.question}
                </p>
                {item.context && (
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Context: {item.context}
                  </p>
                )}
                <div className="mt-2 flex items-end gap-2">
                  <Input
                    placeholder="Type your answer..."
                    value={answers[item.id] ?? ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSubmit(item.id);
                    }}
                    wrapperClassName="flex-1"
                  />
                  <Button
                    size="sm"
                    onClick={() => handleSubmit(item.id)}
                    disabled={!answers[item.id]?.trim()}
                  >
                    <Send className="h-3.5 w-3.5" />
                    Resolve
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {resolved.length > 0 && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
          <div className="mb-2 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
            <h3 className="text-sm font-semibold text-green-800 dark:text-green-300">
              Resolved Clarifications
            </h3>
          </div>

          <div className="space-y-2">
            {resolved.map((item) => (
              <div key={item.id} className="text-sm">
                <p className="text-[var(--text-secondary)] line-through">{item.question}</p>
                <p className="text-green-700 dark:text-green-400">
                  Answer: {item.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export { ClarificationBanner };
