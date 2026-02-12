'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils/cn'
import type { Department } from '@/types/database'

// ============================================================
// Props
// ============================================================

export interface DepartmentPickerProps {
  value: string | null
  onChange: (departmentId: string | null) => void
  className?: string
  placeholder?: string
  disabled?: boolean
}

// ============================================================
// Component
// ============================================================

export function DepartmentPicker({
  value,
  onChange,
  className,
  placeholder = 'Select a department',
  disabled = false,
}: DepartmentPickerProps) {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDepartments() {
      try {
        const res = await fetch('/api/departments')
        if (!res.ok) throw new Error('Failed to fetch departments')
        const data = await res.json()
        setDepartments(data.departments ?? [])
      } catch {
        // Silently fail — the select will just be empty
        setDepartments([])
      } finally {
        setLoading(false)
      }
    }

    fetchDepartments()
  }, [])

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="relative">
        <select
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value || null)}
          disabled={disabled || loading}
          className={cn(
            'w-full appearance-none rounded-lg border px-3 py-2 pr-10 text-sm transition-colors duration-150',
            'bg-[var(--bg-primary)] text-[var(--text-primary)]',
            'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1',
            'dark:focus:ring-offset-[var(--bg-primary)]',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'border-[var(--border-primary)] hover:border-gray-400 dark:hover:border-gray-500'
          )}
        >
          <option value="">{loading ? 'Loading...' : placeholder}</option>
          {departments.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.name}
            </option>
          ))}
        </select>

        {/* Color indicator for selected department */}
        {value && (
          <div className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2">
            <div
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor:
                  departments.find((d) => d.id === value)?.color ?? '#3B82F6',
              }}
            />
          </div>
        )}

        {/* Chevron */}
        <svg
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  )
}
