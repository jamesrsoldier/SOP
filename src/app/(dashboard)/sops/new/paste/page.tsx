'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { TextPasteInput } from '@/components/input/TextPasteInput'
import { useToast } from '@/hooks/useToast'
import type { Department } from '@/types/database'

export default function PasteInputPage() {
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
    rawInput: string
    processName?: string
    departmentId?: string
  }) => {
    try {
      const res = await fetch('/api/process/identify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawInput: data.rawInput,
          inputType: 'text' as const,
          processName: data.processName,
          departmentId: data.departmentId,
        }),
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => null)
        throw new Error(errorData?.error ?? 'Failed to process input')
      }

      const result = await res.json()

      addToast('Processing started successfully!', 'success')

      // Redirect to processing status page or SOP editor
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
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/sops/new"
          className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to input methods
        </Link>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Paste Text
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Paste your process notes, brain dump, or rough documentation. Our AI will
          transform it into a structured SOP.
        </p>
      </div>

      {loadingDepts ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      ) : (
        <TextPasteInput onSubmit={handleSubmit} departments={departments} />
      )}
    </div>
  )
}
