'use client'

import { useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { FolderOpen, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { SearchInput } from '@/components/ui/SearchInput'
import { useToast } from '@/hooks/useToast'
import { DepartmentCard } from './DepartmentCard'
import { DepartmentForm, type DepartmentFormData } from './DepartmentForm'
import type { Department } from '@/types/database'

// ============================================================
// Props
// ============================================================

interface DepartmentsListClientProps {
  initialDepartments: Department[]
  sopCounts: Record<string, number>
}

// ============================================================
// Component
// ============================================================

export function DepartmentsListClient({
  initialDepartments,
  sopCounts,
}: DepartmentsListClientProps) {
  const router = useRouter()
  const { addToast } = useToast()

  const [departments, setDepartments] = useState<Department[]>(initialDepartments)
  const [search, setSearch] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Filter departments by search
  const filtered = useMemo(() => {
    if (!search.trim()) return departments
    const q = search.toLowerCase()
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        (d.description && d.description.toLowerCase().includes(q))
    )
  }, [departments, search])

  // Create department
  const handleCreate = useCallback(
    async (data: DepartmentFormData) => {
      setSubmitting(true)
      try {
        const res = await fetch('/api/departments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })

        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.error ?? 'Failed to create department')
        }

        const { department } = await res.json()
        setDepartments((prev) => [...prev, department])
        setShowCreateModal(false)
        addToast('Department created successfully', 'success')
        router.refresh()
      } catch (err) {
        addToast(
          err instanceof Error ? err.message : 'Failed to create department',
          'error'
        )
      } finally {
        setSubmitting(false)
      }
    },
    [addToast, router]
  )

  // Update department
  const handleUpdate = useCallback(
    async (data: DepartmentFormData) => {
      if (!editingDepartment) return
      setSubmitting(true)
      try {
        const res = await fetch(`/api/departments/${editingDepartment.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })

        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.error ?? 'Failed to update department')
        }

        const { department } = await res.json()
        setDepartments((prev) =>
          prev.map((d) => (d.id === department.id ? department : d))
        )
        setEditingDepartment(null)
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
    [editingDepartment, addToast, router]
  )

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Departments
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Organize your SOPs by department
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4" />
          Add Department
        </Button>
      </div>

      {/* Search */}
      {departments.length > 0 && (
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search departments..."
          className="max-w-sm"
        />
      )}

      {/* Empty state */}
      {departments.length === 0 && (
        <EmptyState
          icon={FolderOpen}
          title="No departments yet"
          description="Organize SOPs by department to keep your documentation structured and easy to find."
          actionLabel="Add Department"
          onAction={() => setShowCreateModal(true)}
        />
      )}

      {/* Departments grid */}
      {departments.length > 0 && filtered.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            No departments match your search.
          </p>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dept) => (
            <DepartmentCard
              key={dept.id}
              department={dept}
              sopCount={sopCounts[dept.id] ?? 0}
              onEdit={setEditingDepartment}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Department"
      >
        <DepartmentForm
          onSubmit={handleCreate}
          onCancel={() => setShowCreateModal(false)}
          loading={submitting}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingDepartment}
        onClose={() => setEditingDepartment(null)}
        title="Edit Department"
      >
        {editingDepartment && (
          <DepartmentForm
            department={editingDepartment}
            onSubmit={handleUpdate}
            onCancel={() => setEditingDepartment(null)}
            loading={submitting}
          />
        )}
      </Modal>
    </div>
  )
}
