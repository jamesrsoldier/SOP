'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { FlowchartView } from '@/components/sops/FlowchartView'
import { useToast } from '@/hooks/useToast'
import type { SOPOutput } from '@/types/database'
import type { FlowchartOutput } from '@/types/sop'

export default function FlowchartPage() {
  const params = useParams<{ id: string }>()
  const { addToast } = useToast()
  const sopId = params.id

  const [output, setOutput] = useState<SOPOutput | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  const fetchFlowchart = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/sops/${sopId}/outputs?type=flowchart`)
      if (!res.ok) throw new Error('Failed to fetch flowchart')
      const json = await res.json()
      const outputs = json.data as SOPOutput[]
      if (outputs.length > 0) {
        setOutput(outputs[0])
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load flowchart'
      addToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [sopId, addToast])

  useEffect(() => {
    fetchFlowchart()
  }, [fetchFlowchart])

  const handleGenerate = async () => {
    try {
      setGenerating(true)
      const res = await fetch(`/api/sops/${sopId}/outputs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ outputType: 'flowchart' }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to generate flowchart')
      }
      const json = await res.json()
      setOutput(json.data as SOPOutput)
      addToast('Flowchart generated successfully', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate flowchart'
      addToast(message, 'error')
    } finally {
      setGenerating(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-6">
        <Skeleton variant="line" rows={1} height={24} width="30%" />
        <Skeleton variant="card" height={400} />
      </div>
    )
  }

  const flowchartData = output?.content as FlowchartOutput | undefined

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <Link
        href={`/sops/${sopId}`}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to SOP
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Flowchart</h1>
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
          <p className="text-sm text-[var(--text-secondary)]">Generating flowchart from SOP steps...</p>
        </div>
      )}

      {!generating && flowchartData?.mermaidCode && (
        <FlowchartView
          mermaidCode={flowchartData.mermaidCode}
          description={flowchartData.description}
        />
      )}

      {!generating && !flowchartData?.mermaidCode && (
        <EmptyState
          icon={RefreshCw}
          headline="No flowchart yet"
          description="Generate an interactive flowchart from your SOP steps."
          actionLabel="Generate Flowchart"
          onAction={handleGenerate}
        />
      )}
    </div>
  )
}
