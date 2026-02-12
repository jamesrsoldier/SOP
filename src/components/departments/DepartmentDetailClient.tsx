'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Pencil,
  Trash2,
  FileText,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { useToast } from '@/hooks/useToast'
import { DepartmentForm, type DepartmentFormData } from './DepartmentForm'
import { getDepartmentIcon } from './DepartmentCard'
import { SOPCard } from '@/components/sops/SOPCard'
import type { Department, SOP, UserRole } from '@/types/database'

// ============================================================
// Props
// ============================================================

interface DepartmentDetailClientProps {
  department: Department
  sopCount: number
  sops?: SOP[]
  userRole: UserRole
}

// ============================================================
// Component
// ============================================================

export function DepartmentDetailClient({
  department: initialDepartment,
  sopCount,
  sops = [],
  userRole,
}: DepartmentDetailClientProps) {
  const router = useRouter()
  const { addToast } = useToast()

  const [department, setDepartment] = useState<Department>(initialDepartment)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const Icon = getDepartmentIcon(department.icon)

  // Update handler
  const handleUpdate = useCallback(
    async (data: DepartmentFormData) => {
      setSubmitting(true)
      try {
        const res = await fetch(`/api/departments/${department.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })

        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.error ?? 'Failed to update department')
        }

        const { department: updated } = await res.json()
        setDepartment(updated)
        setShowEditModal(false)
        addToast('Department updated successfully', 'success')
        router.refresh()
      } catch (err) {
        addToast(
          err instanceof Error ? err.message : 'Failed to update department',
          'error'
        )
      } finally {
        setSubmitting(false)
      }
    },
    [department.id, addToast, router]
  )

  // Delete handler
  const handleDelete = useCallback(async () => {
    try {
      const res = await fetch(`/api/departments/${department.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to delete department')
      }

      addToast('Department deleted successfully', 'success')
      router.push('/departments')
      router.refresh()
    } catch (err) {
      addToast(
        err instanceof Error ? err.message : 'Failed to delete department',
        'error'
      )
    }
  }, [department.id, addToast, router])

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Back button */}
      <Link
        href="/departments"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Departments
      </Link>

      {/* Department header */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            {/* Icon with color */}
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: `${department.color}15` }}
            >
              <Icon
                className="h-7 w-7"
                style={{ color: department.color }}
              />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">
                  {department.name}
                </h1>
                <div
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: department.color }}
                  title={department.color}
                />
              </div>
              {department.description && (
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {department.description}
                </p>
              )}
              <div className="mt-3 flex items-center gap-3">
                <Badge variant="default">
                  {sopCount} {sopCount === 1 ? 'SOP' : 'SOPs'}
                </Badge>
                <span className="text-xs text-[var(--text-tertiary)]">
                  Created{' '}
                  {new Date(department.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowEditModal(true)}
            >
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            {userRole === 'admin' && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setShowDeleteConfirm(true)}
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* SOPs section */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)]">
        <div className="flex items-center justify-between border-b border-[var(--border-primary)] px-6 py-4">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            SOPs in this Department
          </h2>
        </div>
        <div className="p-6">
          {sopCount === 0 ? (
            <EmptyState
              icon={FileText}
              title="No SOPs yet"
              description="SOPs assigned to this department will appear here. Create a new SOP and assign it to this department."
              actionLabel="Create SOP"
              onAction={() => router.push('/sops/new')}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {sops.map((sop) => (
                <SOPCard key={sop.id} sop={sop} department={department} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Department"
      >
        <DepartmentForm
          department={department}
          onSubmit={handleUpdate}
          onCancel={() => setShowEditModal(false)}
          loading={submitting}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Department"
        message={`Are you sure you want to delete "${department.name}"? SOPs in this department will be unassigned but not deleted.`}
        confirmText="Delete Department"
        variant="danger"
      />
    </div>
  )
}
