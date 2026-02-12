'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { GuidedInterviewForm } from '@/components/input/GuidedInterviewForm'
import { useToast } from '@/hooks/useToast'
import type { Department } from '@/types/database'

export default function GuidedInterviewPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [departments, setDepartments] = useState<Department[]>([])
  const [loadingDepts, setLoadingDepts] = useState(true)

  // Fetch departments on mount
  useEffect(() => {
    async function fetchDepartments() {
      try {
        const res = await fetch('/api/departments')
        if (!res.ok) throw new Error('Failed to fetch departments')
        const data = await res.json()
        setDepartments(data.departments ?? [])
      } catch {
        // Silently fail - departments are optional
      } finally {
        setLoadingDepts(false)
      }
    }
    fetchDepartments()
  }, [])

  const handleSubmit = async (data: {
    answers: Record<string, string>
    processName: string
    department: string
  }) => {
    // Concatenate all answers into a structured text blob
    const sections = [
      data.answers.processName && `Process Name: ${data.answers.processName}`,
      data.answers.department && `Department: ${data.answers.department}`,
      data.answers.trigger && `Trigger/Start Event:\n${data.answers.trigger}`,
      data.answers.roles && `Roles Involved:\n${data.answers.roles}`,
      data.answers.steps && `Step-by-Step Process:\n${data.answers.steps}`,
      data.answers.tools && `Tools & Systems:\n${data.answers.tools}`,
      data.answers.mistakes && `Common Mistakes:\n${data.answers.mistakes}`,
      data.answers.success && `Success Criteria:\n${data.answers.success}`,
      data.answers.exceptions && `Exceptions & Special Cases:\n${data.answers.exceptions}`,
      data.answers.frequency && `Frequency & Ownership:\n${data.answers.frequency}`,
    ]
      .filter(Boolean)
      .join('\n\n---\n\n')

    try {
      const res = await fetch('/api/process/identify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawInput: sections,
          inputType: 'guided' as const,
          processName: data.processName,
          departmentId: data.department,
        }),
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => null)
        throw new Error(errorData?.error ?? 'Failed to process input')
      }

      const result = await res.json()

      addToast('Processing started successfully!', 'success')

      if (result.jobId) {
        router.push(`/sops/processing/${result.jobId}`)
      } else if (result.sopId) {
        router.push(`/sops/${result.sopId}/edit`)
      } else {
        router.push('/sops')
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong'
      addToast(message, 'error')
      throw err
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/sops/new"
          className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to input methods
        </Link>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Guided Interview
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Answer 10 questions and we will build a professional SOP for you.
        </p>
      </div>

      {loadingDepts ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      ) : (
        <GuidedInterviewForm onSubmit={handleSubmit} departments={departments} />
      )}
    </div>
  )
}
