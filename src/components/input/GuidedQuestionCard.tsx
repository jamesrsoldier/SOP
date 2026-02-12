'use client'

import { Mic } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Tooltip } from '@/components/ui/Tooltip'
import { cn } from '@/lib/utils/cn'

// ============================================================
// Types
// ============================================================

export interface GuidedQuestion {
  id: string
  question: string
  helperText: string
  type: 'text' | 'textarea' | 'select'
  options?: { value: string; label: string }[]
  rows?: number
}

export interface GuidedQuestionCardProps {
  question: GuidedQuestion
  answer: string
  onAnswerChange: (answer: string) => void
  questionNumber: number
  totalQuestions: number
}

// ============================================================
// Component
// ============================================================

function GuidedQuestionCard({
  question,
  answer,
  onAnswerChange,
  questionNumber,
  totalQuestions,
}: GuidedQuestionCardProps) {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6 shadow-sm sm:p-8">
        {/* Question number indicator */}
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm font-medium text-brand-600 dark:text-brand-400">
            Question {questionNumber} of {totalQuestions}
          </span>
          <Tooltip content="Voice input coming soon" position="left">
            <button
              type="button"
              disabled
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium',
                'border border-[var(--border-primary)] bg-[var(--bg-secondary)]',
                'text-[var(--text-tertiary)] opacity-50 cursor-not-allowed',
              )}
              aria-label="Voice input (coming soon)"
            >
              <Mic className="h-4 w-4" />
              Voice
            </button>
          </Tooltip>
        </div>

        {/* Question text */}
        <h2 className="mb-2 text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
          {question.question}
        </h2>
        <p className="mb-6 text-sm text-[var(--text-secondary)]">
          {question.helperText}
        </p>

        {/* Input field based on question type */}
        {question.type === 'text' && (
          <Input
            value={answer}
            onChange={(e) => onAnswerChange(e.target.value)}
            placeholder="Type your answer here..."
            autoFocus
          />
        )}

        {question.type === 'textarea' && (
          <Textarea
            value={answer}
            onChange={(e) => onAnswerChange(e.target.value)}
            placeholder="Type your answer here..."
            rows={question.rows ?? 4}
            autoFocus
          />
        )}

        {question.type === 'select' && question.options && (
          <Select
            value={answer}
            onChange={(e) => onAnswerChange(e.target.value)}
            options={question.options}
            placeholder="Select an option..."
          />
        )}
      </div>
    </div>
  )
}

export { GuidedQuestionCard }
