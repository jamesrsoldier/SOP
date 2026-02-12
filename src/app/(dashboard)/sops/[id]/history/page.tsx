'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, History } from 'lucide-react'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { VersionHistory } from '@/components/sops/VersionHistory'
import { useToast } from '@/hooks/useToast'
import type { SOP, SOPRevision } from '@/types/database'

export default function HistoryPage() {
  const params = useParams<{ id: string }>()
  const { addToast } = useToast()
  const sopId = params.id

  const [sop, setSop] = useState<SOP | null>(null)
  const [revisions, setRevisions] = useState<SOPRevision[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [sopRes, revRes] = await Promise.all([
        fetch(`/api/sops/${sopId}`),
        fetch(`/api/sops/${sopId}/revisions`),
      ])

      if (sopRes.ok) {
        const sopJson = await sopRes.json()
        setSop(sopJson.data as SOP)
      }

      if (revRes.ok) {
        const revJson = await revRes.json()
        setRevisions(revJson.data as SOPRevision[])
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load history'
      addToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [sopId, addToast])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <Skeleton variant="line" rows={1} height={24} width="30%" />
        <Skeleton variant="card" height={300} />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <Link
        href={`/sops/${sopId}`}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to SOP
      </Link>

      <div className="flex items-center gap-3">
        <History className="h-6 w-6 text-[var(--text-tertiary)]" />
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Version History</h1>
      </div>

      {sop && (
        <p className="text-sm text-[var(--text-secondary)]">
          Current version: <span className="font-medium">v{sop.version}</span>
        </p>
      )}

      <VersionHistory
        revisions={revisions}
        currentContent={sop?.content ?? {
          purpose: '', scope: '', definitions: [], roles: [], raci: [],
          prerequisites: [], steps: [], exceptions: [],
          qualityAssurance: { successCriteria: [], reviewSchedule: '', auditChecklist: [] },
          closing: '',
        }}
      />
    </div>
  )
}
