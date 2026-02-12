'use client'

import { useState } from 'react'
import { Copy, Check, Link2, Trash2, Loader2, ExternalLink } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/hooks/useToast'
import type { SOPStatus } from '@/types/database'

interface ShareDialogProps {
  sopId: string
  sopStatus: SOPStatus
  existingShareId: string | null
  open: boolean
  onClose: () => void
  onShareChanged: (shareId: string | null) => void
}

export function ShareDialog({
  sopId,
  sopStatus,
  existingShareId,
  open,
  onClose,
  onShareChanged,
}: ShareDialogProps) {
  const { addToast } = useToast()
  const [shareId, setShareId] = useState<string | null>(existingShareId)
  const [creating, setCreating] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [copied, setCopied] = useState(false)

  const isPublished = sopStatus === 'published'
  const shareUrl = shareId && typeof window !== 'undefined'
    ? `${window.location.origin}/share/${shareId}`
    : null

  async function createShareLink() {
    setCreating(true)
    try {
      const res = await fetch(`/api/sops/${sopId}/share`, { method: 'POST' })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to create share link')
      }
      const json = await res.json()
      const newShareId = json.data.shareId as string
      setShareId(newShareId)
      onShareChanged(newShareId)
      addToast('Share link created', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create share link'
      addToast(message, 'error')
    } finally {
      setCreating(false)
    }
  }

  async function removeShareLink() {
    setRemoving(true)
    try {
      const res = await fetch(`/api/sops/${sopId}/share`, { method: 'DELETE' })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to remove share link')
      }
      setShareId(null)
      onShareChanged(null)
      addToast('Share link removed', 'info')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to remove share link'
      addToast(message, 'error')
    } finally {
      setRemoving(false)
    }
  }

  async function copyToClipboard() {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      addToast('Link copied to clipboard', 'success')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      addToast('Failed to copy link', 'error')
    }
  }

  return (
    <Modal isOpen={open} onClose={onClose} title="Share SOP" size="md">
      <div className="space-y-4">
        {!isPublished ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
            <p className="text-sm text-amber-800 dark:text-amber-200">
              Only published SOPs can be shared. Change this SOP&apos;s status to
              &ldquo;Published&rdquo; first.
            </p>
          </div>
        ) : shareId && shareUrl ? (
          <>
            <p className="text-sm text-[var(--text-secondary)]">
              Anyone with this link can view this SOP (read-only). No login required.
            </p>
            <div className="flex items-center gap-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-3">
              <Link2 className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
              <span className="flex-1 truncate text-sm font-mono text-[var(--text-primary)]">
                {shareUrl}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={copyToClipboard}
                className="shrink-0"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-brand-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open link
              </Button>
              <Button
                variant="danger"
                size="sm"
                loading={removing}
                onClick={removeShareLink}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove link
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-[var(--text-secondary)]">
              Create a public share link so anyone can view this SOP without logging in.
            </p>
            <Button
              variant="primary"
              size="md"
              className="w-full"
              loading={creating}
              onClick={createShareLink}
            >
              {creating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating link...
                </>
              ) : (
                <>
                  <Link2 className="h-4 w-4" />
                  Create Share Link
                </>
              )}
            </Button>
          </>
        )}
      </div>
    </Modal>
  )
}
