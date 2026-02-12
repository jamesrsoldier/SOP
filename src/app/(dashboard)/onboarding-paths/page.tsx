'use client'

import { useState, useEffect, useCallback } from 'react'
import { Route, Plus, Clock, FileText, Trash2, Loader2 } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/hooks/useToast'
import type { OnboardingPath } from '@/types/database'

export default function OnboardingPathsPage() {
  const { addToast } = useToast()

  const [paths, setPaths] = useState<OnboardingPath[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const [newName, setNewName] = useState('')
  const [newDescription, setNewDescription] = useState('')

  const fetchPaths = useCallback(async () => {
    try {
      const res = await fetch('/api/onboarding-paths')
      if (!res.ok) throw new Error('Failed to fetch paths')
      const json = await res.json()
      setPaths(json.data as OnboardingPath[])
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load paths'
      addToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [addToast])

  useEffect(() => {
    fetchPaths()
  }, [fetchPaths])

  async function handleCreate() {
    if (!newName.trim()) return
    setCreating(true)
    try {
      const res = await fetch('/api/onboarding-paths', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          description: newDescription.trim() || undefined,
          sop_sequence: [],
        }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to create path')
      }
      const json = await res.json()
      setPaths((prev) => [json.data as OnboardingPath, ...prev])
      setNewName('')
      setNewDescription('')
      setShowCreate(false)
      addToast('Onboarding path created', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create path'
      addToast(message, 'error')
    } finally {
      setCreating(false)
    }
  }

  async function handleDelete(pathId: string) {
    setDeleting(pathId)
    try {
      const res = await fetch(`/api/onboarding-paths?id=${pathId}`, { method: 'DELETE' })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to delete path')
      }
      setPaths((prev) => prev.filter((p) => p.id !== pathId))
      addToast('Path deleted', 'info')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete path'
      addToast(message, 'error')
    } finally {
      setDeleting(null)
      setConfirmDelete(null)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6">
        <Skeleton variant="line" rows={1} height={32} width="40%" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton variant="card" height={140} />
          <Skeleton variant="card" height={140} />
          <Skeleton variant="card" height={140} />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Onboarding Paths
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Build guided SOP sequences for new team members
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" />
          New Path
        </Button>
      </div>

      {paths.length === 0 ? (
        <EmptyState
          icon={Route}
          headline="No onboarding paths yet"
          description="Build onboarding paths for new hires by sequencing your published SOPs."
          actionLabel="Create Path"
          onAction={() => setShowCreate(true)}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {paths.map((path) => (
            <Card key={path.id} padding="md" className="flex flex-col">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <a
                    href={`/onboarding-paths/${path.id}`}
                    className="text-base font-semibold text-[var(--text-primary)] hover:text-brand-600 transition-colors"
                  >
                    {path.name}
                  </a>
                  {path.description && (
                    <p className="mt-1 text-sm text-[var(--text-secondary)] line-clamp-2">
                      {path.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(path.id)}
                  className="shrink-0 rounded p-1.5 text-[var(--text-tertiary)] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                >
                  {deleting === path.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                <span className="flex items-center gap-1">
                  <FileText className="h-3.5 w-3.5" />
                  {path.sop_sequence.length} SOP{path.sop_sequence.length !== 1 ? 's' : ''}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {path.total_estimated_minutes} min
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => {
          setShowCreate(false)
          setNewName('')
          setNewDescription('')
        }}
        title="Create Onboarding Path"
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Path Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g., New Sales Rep Onboarding"
          />
          <Textarea
            label="Description (optional)"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="What is this onboarding path for?"
            rows={3}
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setShowCreate(false)
                setNewName('')
                setNewDescription('')
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={creating}
              disabled={!newName.trim()}
              onClick={handleCreate}
            >
              Create Path
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete Onboarding Path"
        message="This will permanently delete this onboarding path. This action cannot be undone."
        confirmText="Delete"
        variant="danger"
        onConfirm={() => { if (confirmDelete) handleDelete(confirmDelete) }}
      />
    </div>
  )
}
