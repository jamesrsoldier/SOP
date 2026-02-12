'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { SOPPreview } from '@/components/sops/SOPPreview'
import { useToast } from '@/hooks/useToast'
import type { SOP } from '@/types/database'

export default function PreviewPage() {
  const params = useParams<{ id: string }>()
  const { addToast } = useToast()
  const sopId = params.id

  const [sop, setSop] = useState<SOP | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchSop = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/sops/${sopId}`)
      if (!res.ok) throw new Error('Failed to fetch SOP')
      const json = await res.json()
      setSop(json.data as SOP)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load SOP'
      addToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [sopId, addToast])

  useEffect(() => {
    fetchSop()
  }, [fetchSop])

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <Skeleton variant="line" rows={1} height={24} width="30%" />
        <Skeleton variant="card" height={600} />
      </div>
    )
  }

  if (!sop) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <EmptyState
          icon={ArrowLeft}
          headline="SOP not found"
          description="The SOP you are looking for does not exist."
          actionLabel="Back to Library"
          actionHref="/sops"
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6 print:p-0 print:max-w-none">
      <div className="print:hidden">
        <Link
          href={`/sops/${sopId}`}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to SOP
        </Link>
      </div>

      <SOPPreview sop={sop} />
    </div>
  )
}
