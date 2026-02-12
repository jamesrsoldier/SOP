'use client'

import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  GripVertical,
  Trash2,
  Plus,
  Clock,
  ChevronUp,
  ChevronDown,
  CheckCircle,
  Circle,
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import type { SOP, OnboardingPathItem } from '@/types/database'

interface PathBuilderProps {
  sops: SOP[]
  initialSequence: OnboardingPathItem[]
  onChange: (sequence: OnboardingPathItem[]) => void
}

function SortableSOPItem({
  item,
  sop,
  index,
  onRemove,
  onUpdate,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: {
  item: OnboardingPathItem
  sop: SOP | undefined
  index: number
  onRemove: () => void
  onUpdate: (updates: Partial<OnboardingPathItem>) => void
  onMoveUp: () => void
  onMoveDown: () => void
  isFirst: boolean
  isLast: boolean
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.sopId })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] p-3"
    >
      {/* Drag handle (hidden on mobile, replaced by arrows) */}
      <button
        type="button"
        className="hidden cursor-grab touch-none text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] sm:block"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-5 w-5" />
      </button>

      {/* Mobile arrows */}
      <div className="flex flex-col gap-0.5 sm:hidden">
        <button
          type="button"
          disabled={isFirst}
          onClick={onMoveUp}
          className="rounded p-0.5 text-[var(--text-tertiary)] hover:bg-[var(--bg-secondary)] disabled:opacity-30"
        >
          <ChevronUp className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={isLast}
          onClick={onMoveDown}
          className="rounded p-0.5 text-[var(--text-tertiary)] hover:bg-[var(--bg-secondary)] disabled:opacity-30"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>

      {/* Order number */}
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800 dark:bg-brand-900 dark:text-brand-200">
        {index + 1}
      </span>

      {/* SOP info */}
      <div className="flex-1 min-w-0">
        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
          {sop?.title || 'Unknown SOP'}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <Clock className="h-3 w-3" />
            <input
              type="number"
              min={0}
              max={480}
              value={item.estimatedMinutes}
              onChange={(e) => onUpdate({ estimatedMinutes: parseInt(e.target.value) || 0 })}
              className="w-14 rounded border border-[var(--border-primary)] bg-[var(--bg-primary)] px-1.5 py-0.5 text-xs text-[var(--text-primary)]"
            />
            min
          </label>
          <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={item.isRequired}
              onChange={(e) => onUpdate({ isRequired: e.target.checked })}
              className="rounded border-[var(--border-primary)]"
            />
            Required
          </label>
        </div>
      </div>

      {/* Remove */}
      <button
        type="button"
        onClick={onRemove}
        className="shrink-0 rounded p-1.5 text-[var(--text-tertiary)] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}

export function PathBuilder({ sops, initialSequence, onChange }: PathBuilderProps) {
  const [sequence, setSequence] = useState<OnboardingPathItem[]>(initialSequence)
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedSopId, setSelectedSopId] = useState('')

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const sopMap = new Map(sops.map((s) => [s.id, s]))
  const usedSopIds = new Set(sequence.map((s) => s.sopId))
  const availableSops = sops.filter(
    (s) => !usedSopIds.has(s.id) && s.status === 'published'
  )

  function updateSequence(newSequence: OnboardingPathItem[]) {
    const reordered = newSequence.map((item, i) => ({ ...item, order: i }))
    setSequence(reordered)
    onChange(reordered)
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = sequence.findIndex((s) => s.sopId === active.id)
    const newIndex = sequence.findIndex((s) => s.sopId === over.id)
    updateSequence(arrayMove(sequence, oldIndex, newIndex))
  }

  function addSOP() {
    if (!selectedSopId) return
    const newItem: OnboardingPathItem = {
      sopId: selectedSopId,
      order: sequence.length,
      estimatedMinutes: 15,
      isRequired: true,
    }
    updateSequence([...sequence, newItem])
    setSelectedSopId('')
    setShowAddModal(false)
  }

  function removeSOP(sopId: string) {
    updateSequence(sequence.filter((s) => s.sopId !== sopId))
  }

  function updateItem(sopId: string, updates: Partial<OnboardingPathItem>) {
    updateSequence(
      sequence.map((s) => (s.sopId === sopId ? { ...s, ...updates } : s))
    )
  }

  function moveItem(index: number, direction: 'up' | 'down') {
    const newIndex = direction === 'up' ? index - 1 : index + 1
    if (newIndex < 0 || newIndex >= sequence.length) return
    updateSequence(arrayMove(sequence, index, newIndex))
  }

  const totalMinutes = sequence.reduce((sum, item) => sum + item.estimatedMinutes, 0)

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)]">
          <span>{sequence.length} SOP{sequence.length !== 1 ? 's' : ''}</span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {totalMinutes} min total
          </span>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowAddModal(true)}
          disabled={availableSops.length === 0}
        >
          <Plus className="h-4 w-4" />
          Add SOP
        </Button>
      </div>

      {/* Sortable list */}
      {sequence.length > 0 ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sequence.map((s) => s.sopId)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {sequence.map((item, i) => (
                <SortableSOPItem
                  key={item.sopId}
                  item={item}
                  sop={sopMap.get(item.sopId)}
                  index={i}
                  onRemove={() => removeSOP(item.sopId)}
                  onUpdate={(updates) => updateItem(item.sopId, updates)}
                  onMoveUp={() => moveItem(i, 'up')}
                  onMoveDown={() => moveItem(i, 'down')}
                  isFirst={i === 0}
                  isLast={i === sequence.length - 1}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <Card padding="lg" className="text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            No SOPs added yet. Add published SOPs to build the onboarding sequence.
          </p>
        </Card>
      )}

      {/* Add SOP Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false)
          setSelectedSopId('')
        }}
        title="Add SOP to Path"
        size="md"
      >
        <div className="space-y-4">
          {availableSops.length > 0 ? (
            <>
              <Select
                label="Select a published SOP"
                value={selectedSopId}
                onChange={(e) => setSelectedSopId(e.target.value)}
                options={[
                  { label: 'Choose an SOP...', value: '' },
                  ...availableSops.map((s) => ({ label: s.title, value: s.id })),
                ]}
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setShowAddModal(false)
                    setSelectedSopId('')
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!selectedSopId}
                  onClick={addSOP}
                >
                  Add to Path
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">
              All published SOPs are already in this path, or no published SOPs exist.
            </p>
          )}
        </div>
      </Modal>
    </div>
  )
}

// Progress tracker for viewing a path
export function PathProgress({
  sequence,
  sops,
  completedSopIds = [],
}: {
  sequence: OnboardingPathItem[]
  sops: SOP[]
  completedSopIds?: string[]
}) {
  const sopMap = new Map(sops.map((s) => [s.id, s]))
  const completed = new Set(completedSopIds)
  const totalMinutes = sequence.reduce((sum, item) => sum + item.estimatedMinutes, 0)
  const completedMinutes = sequence
    .filter((item) => completed.has(item.sopId))
    .reduce((sum, item) => sum + item.estimatedMinutes, 0)

  const progressPercent = sequence.length > 0
    ? Math.round((completed.size / sequence.length) * 100)
    : 0

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-[var(--text-primary)]">
            {progressPercent}% Complete
          </span>
          <span className="text-xs text-[var(--text-secondary)]">
            {completed.size}/{sequence.length} SOPs &middot; {completedMinutes}/{totalMinutes} min
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-[var(--bg-tertiary)]">
          <div
            className="h-2 rounded-full bg-brand-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* SOP list */}
      <ol className="space-y-2">
        {sequence.map((item, i) => {
          const sop = sopMap.get(item.sopId)
          const isCompleted = completed.has(item.sopId)

          return (
            <li
              key={item.sopId}
              className={`flex items-center gap-3 rounded-lg border p-3 ${
                isCompleted
                  ? 'border-brand-200 bg-brand-50/50 dark:border-brand-800 dark:bg-brand-950/20'
                  : 'border-[var(--border-primary)] bg-[var(--bg-primary)]'
              }`}
            >
              {isCompleted ? (
                <CheckCircle className="h-5 w-5 shrink-0 text-brand-600" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-[var(--text-tertiary)]" />
              )}
              <div className="flex-1 min-w-0">
                <p
                  className={`truncate text-sm font-medium ${
                    isCompleted
                      ? 'text-brand-700 dark:text-brand-300'
                      : 'text-[var(--text-primary)]'
                  }`}
                >
                  {i + 1}. {sop?.title || 'Unknown SOP'}
                </p>
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>{item.estimatedMinutes} min</span>
                  {item.isRequired && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
                      Required
                    </span>
                  )}
                </div>
              </div>
              {!isCompleted && sop && (
                <Button variant="ghost" size="sm" href={`/sops/${sop.id}`}>
                  Start
                </Button>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
