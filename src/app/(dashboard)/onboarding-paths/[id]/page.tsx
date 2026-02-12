'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { PathBuilder } from '@/components/onboarding-paths/PathBuilder'
import { useToast } from '@/hooks/useToast'
import type { OnboardingPath, OnboardingPathItem, SOP } from '@/types/database'

export default function OnboardingPathDetailPage() {
  const params = useParams<{ id: string }>()
  const { addToast } = useToast()

  const [path, setPath] = useState<OnboardingPath | null>(null)
  const [sops, setSops] = useState<SOP[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [sequence, setSequence] = useState<OnboardingPathItem[]>([])

  const pathId = params.id

  const fetchData = useCallback(async () => {
    try {
      const [pathRes, sopsRes] = await Promise.all([
        fetch('/api/onboarding-paths'),
        fetch('/api/sops?limit=100'),
      ])

      if (pathRes.ok) {
        const pathJson = await pathRes.json()
        const allPaths = pathJson.data as OnboardingPath[]
        const found = allPaths.find((p) => p.id === pathId)
        if (found) {
          setPath(found)
          setName(found.name)
          setDescription(found.description || '')
          setSequence(found.sop_sequence)
        }
      }

      if (sopsRes.ok) {
        const sopsJson = await sopsRes.json()
        setSops(sopsJson.data as SOP[])
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load data'
      addToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [pathId, addToast])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`/api/onboarding-paths?id=${pathId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || undefined,
          sop_sequence: sequence,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to save')
      }

      const json = await res.json()
      setPath(json.data as OnboardingPath)
      addToast('Path saved', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save'
      addToast(message, 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 p-6">
        <Skeleton variant="line" rows={1} height={32} width="40%" />
        <Skeleton variant="card" height={120} />
        <Skeleton variant="card" height={300} />
      </div>
    )
  }

  if (!path) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <Link
          href="/onboarding-paths"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Paths
        </Link>
        <p className="text-[var(--text-secondary)]">Path not found.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <Link
          href="/onboarding-paths"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Paths
        </Link>
        <Button
          variant="primary"
          size="sm"
          loading={saving}
          onClick={handleSave}
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Path
            </>
          )}
        </Button>
      </div>

      {/* Path details */}
      <Card padding="md">
        <div className="space-y-4">
          <Input
            label="Path Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., New Sales Rep Onboarding"
          />
          <Textarea
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this onboarding path for?"
            rows={2}
          />
        </div>
      </Card>

      {/* SOP Sequence Builder */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">
          SOP Sequence
        </h2>
        <PathBuilder
          sops={sops}
          initialSequence={sequence}
          onChange={setSequence}
        />
      </div>
    </div>
  )
}
