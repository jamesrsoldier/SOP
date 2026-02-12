'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ChecklistView } from '@/components/sops/ChecklistView'
import { useToast } from '@/hooks/useToast'
import type { SOPOutput } from '@/types/database'
import type { ChecklistItem } from '@/types/sop'

export default function ChecklistPage() {
  const params = useParams<{ id: string }>()
  const { addToast } = useToast()
  const sopId = params.id

  const [output, setOutput] = useState<SOPOutput | null>(null)
  const [sopTitle, setSopTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  const fetchChecklist = useCallback(async () => {
    try {
      setLoading(true)
      // Fetch SOP title
      const sopRes = await fetch(`/api/sops/${sopId}`)
      if (sopRes.ok) {
        const sopJson = await sopRes.json()
        setSopTitle(sopJson.data.title)
      }
      // Fetch existing checklist output
      const res = await fetch(`/api/sops/${sopId}/outputs?type=checklist`)
      if (!res.ok) throw new Error('Failed to fetch checklist')
      const json = await res.json()
      const outputs = json.data as SOPOutput[]
      if (outputs.length > 0) {
        setOutput(outputs[0])
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load checklist'
      addToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [sopId, addToast])

  useEffect(() => {
    fetchChecklist()
  }, [fetchChecklist])

  const handleGenerate = async () => {
    try {
      setGenerating(true)
      const res = await fetch(`/api/sops/${sopId}/outputs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ outputType: 'checklist' }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to generate checklist')
      }
      const json = await res.json()
      setOutput(json.data as SOPOutput)
      addToast('Checklist generated successfully', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate checklist'
      addToast(message, 'error')
    } finally {
      setGenerating(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <Skeleton variant="line" rows={1} height={24} width="30%" />
        <Skeleton variant="card" height={400} />
      </div>
    )
  }

  const checklistData = output?.content as { items?: ChecklistItem[] } | undefined
  const items = checklistData?.items

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <Link
        href={`/sops/${sopId}`}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to SOP
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Checklist</h1>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleGenerate}
          loading={generating}
        >
          <RefreshCw className="h-4 w-4" />
          {output ? 'Regenerate' : 'Generate'}
        </Button>
      </div>

      {generating && (
        <div className="flex items-center justify-center gap-3 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-8">
          <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
          <p className="text-sm text-[var(--text-secondary)]">Generating checklist from SOP steps...</p>
        </div>
      )}

      {!generating && items && items.length > 0 && (
        <ChecklistView items={items} sopTitle={sopTitle} />
      )}

      {!generating && !items && (
        <EmptyState
          icon={RefreshCw}
          headline="No checklist yet"
          description="Generate a quick-reference checklist from your SOP steps."
          actionLabel="Generate Checklist"
          onAction={handleGenerate}
        />
      )}
    </div>
  )
}
