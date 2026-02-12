'use client'

import { useState, useEffect, useCallback } from 'react'
import { Loader2, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { useDebounce } from '@/hooks/useDebounce'
import { cn } from '@/lib/utils/cn'
import type { Department } from '@/types/database'

// ============================================================
// Constants
// ============================================================

const MAX_CHARS = 50_000
const WARN_CHARS = 40_000
const STORAGE_KEY = 'sopforge_paste_draft'

interface PasteDraft {
  rawInput: string
  processName: string
  departmentId: string
}

// ============================================================
// Props
// ============================================================

export interface TextPasteInputProps {
  onSubmit: (data: {
    rawInput: string
    processName?: string
    departmentId?: string
  }) => Promise<void>
  departments: Department[]
}

// ============================================================
// Component
// ============================================================

function TextPasteInput({ onSubmit, departments }: TextPasteInputProps) {
  const [rawInput, setRawInput] = useState('')
  const [processName, setProcessName] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [draftRestored, setDraftRestored] = useState(false)

  // Restore draft from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const draft: PasteDraft = JSON.parse(saved)
        if (draft.rawInput) setRawInput(draft.rawInput)
        if (draft.processName) setProcessName(draft.processName)
        if (draft.departmentId) setDepartmentId(draft.departmentId)
        setDraftRestored(true)
      }
    } catch {
      // Ignore parse errors
    }
  }, [])

  // Save draft to localStorage (debounced)
  const saveDraft = useCallback(() => {
    try {
      const draft: PasteDraft = { rawInput, processName, departmentId }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
    } catch {
      // Ignore storage errors
    }
  }, [rawInput, processName, departmentId])

  const debouncedSave = useDebounce(saveDraft, 500)

  useEffect(() => {
    debouncedSave()
  }, [rawInput, processName, departmentId, debouncedSave])

  // Clear the draft
  const handleClear = useCallback(() => {
    setRawInput('')
    setProcessName('')
    setDepartmentId('')
    setDraftRestored(false)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }, [])

  // Submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!rawInput.trim()) return

    setIsSubmitting(true)
    try {
      await onSubmit({
        rawInput: rawInput.trim(),
        processName: processName.trim() || undefined,
        departmentId: departmentId || undefined,
      })
      // Clear draft on successful submission
      try {
        localStorage.removeItem(STORAGE_KEY)
      } catch {
        // Ignore storage errors
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const charCount = rawInput.length
  const isOverLimit = charCount > MAX_CHARS
  const isNearLimit = charCount > WARN_CHARS && charCount <= MAX_CHARS

  const departmentOptions = departments.map((d) => ({
    value: d.id,
    label: d.name,
  }))

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Draft Restored Notice */}
      {draftRestored && rawInput.trim() && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-300">
          Draft restored from your previous session.
        </div>
      )}

      {/* Process Name */}
      <Input
        label="Process Name"
        placeholder="e.g., Employee Onboarding, Invoice Processing (optional - AI can detect this)"
        value={processName}
        onChange={(e) => setProcessName(e.target.value)}
        helperText="Leave blank and the AI will identify the process name automatically."
      />

      {/* Department Select */}
      <Select
        label="Department"
        placeholder="Select a department (optional)"
        options={departmentOptions}
        value={departmentId}
        onChange={(e) => setDepartmentId(e.target.value)}
        helperText="Helps categorize your SOP."
      />

      {/* Main Textarea */}
      <div className="space-y-1.5">
        <label
          htmlFor="raw-input"
          className="text-sm font-medium text-[var(--text-primary)]"
        >
          Process Description
        </label>
        <Textarea
          id="raw-input"
          rows={12}
          placeholder="Paste your process notes, brain dump, or rough documentation here..."
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          className={cn(
            isOverLimit && 'border-danger focus:ring-red-500',
            isNearLimit && !isOverLimit && 'border-amber-400 focus:ring-amber-500',
          )}
        />
        <div className="flex items-center justify-between">
          <div>
            {isOverLimit && (
              <p className="text-sm text-danger" role="alert">
                Text exceeds the maximum of {MAX_CHARS.toLocaleString()} characters.
              </p>
            )}
            {isNearLimit && !isOverLimit && (
              <p className="text-sm text-amber-600 dark:text-amber-400">
                Approaching character limit.
              </p>
            )}
          </div>
          <p
            className={cn(
              'text-sm',
              isOverLimit
                ? 'text-danger font-medium'
                : isNearLimit
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-[var(--text-tertiary)]',
            )}
          >
            {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between border-t border-[var(--border-primary)] pt-6">
        <Button
          type="button"
          variant="ghost"
          onClick={handleClear}
          disabled={isSubmitting || (!rawInput && !processName && !departmentId)}
        >
          <Trash2 className="h-4 w-4" />
          Clear
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={isSubmitting}
          disabled={!rawInput.trim() || isOverLimit}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            'Generate SOP'
          )}
        </Button>
      </div>
    </form>
  )
}

export { TextPasteInput }
