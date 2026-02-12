'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus, ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StepEditor } from './StepEditor';
import type { SOPStep } from '@/types/database';

interface StepListProps {
  steps: SOPStep[];
  onChange: (steps: SOPStep[]) => void;
  roles: string[];
}

interface SortableStepProps {
  step: SOPStep;
  onChange: (step: SOPStep) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  roles: string[];
  isMobile: boolean;
  isFirst: boolean;
  isLast: boolean;
}

function SortableStep({
  step,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
  roles,
  isMobile,
  isFirst,
  isLast,
}: SortableStepProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: step.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-start gap-2">
      {isMobile ? (
        <div className="flex flex-col gap-1 pt-2">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={isFirst}
            className="rounded p-0.5 text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-secondary)] disabled:opacity-30"
            aria-label="Move step up"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={isLast}
            className="rounded p-0.5 text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-secondary)] disabled:opacity-30"
            aria-label="Move step down"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="mt-3 cursor-grab rounded p-1 text-[var(--text-tertiary)] transition-colors hover:bg-[var(--bg-secondary)] active:cursor-grabbing"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-5 w-5" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <StepEditor
          step={step}
          onChange={onChange}
          onDelete={onDelete}
          roles={roles}
        />
      </div>
    </div>
  );
}

function StepList({ steps, onChange, roles }: StepListProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const oldIndex = steps.findIndex((s) => s.id === active.id);
      const newIndex = steps.findIndex((s) => s.id === over.id);
      const reordered = arrayMove(steps, oldIndex, newIndex).map((s, i) => ({
        ...s,
        order: i + 1,
      }));
      onChange(reordered);
    },
    [steps, onChange]
  );

  const handleStepChange = useCallback(
    (index: number, updatedStep: SOPStep) => {
      const updated = steps.map((s, i) => (i === index ? updatedStep : s));
      onChange(updated);
    },
    [steps, onChange]
  );

  const handleDelete = useCallback(
    (index: number) => {
      const updated = steps
        .filter((_, i) => i !== index)
        .map((s, i) => ({ ...s, order: i + 1 }));
      onChange(updated);
    },
    [steps, onChange]
  );

  const handleMoveUp = useCallback(
    (index: number) => {
      if (index === 0) return;
      const reordered = arrayMove(steps, index, index - 1).map((s, i) => ({
        ...s,
        order: i + 1,
      }));
      onChange(reordered);
    },
    [steps, onChange]
  );

  const handleMoveDown = useCallback(
    (index: number) => {
      if (index >= steps.length - 1) return;
      const reordered = arrayMove(steps, index, index + 1).map((s, i) => ({
        ...s,
        order: i + 1,
      }));
      onChange(reordered);
    },
    [steps, onChange]
  );

  const handleAddStep = () => {
    const newStep: SOPStep = {
      id: crypto.randomUUID(),
      order: steps.length + 1,
      type: 'action',
      title: '',
      instruction: '',
      role: '',
      tool: '',
      timing: '',
      qualityCheck: '',
      screenshotPlaceholder: '',
      notes: '',
      branches: [],
    };
    onChange([...steps, newStep]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          Steps ({steps.length})
        </h3>
      </div>

      {steps.length === 0 ? (
        <p className="text-sm text-[var(--text-tertiary)] italic">
          No steps added yet. Click the button below to add one.
        </p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={steps.map((s) => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {steps.map((step, index) => (
                <SortableStep
                  key={step.id}
                  step={step}
                  onChange={(updated) => handleStepChange(index, updated)}
                  onDelete={() => handleDelete(index)}
                  onMoveUp={() => handleMoveUp(index)}
                  onMoveDown={() => handleMoveDown(index)}
                  roles={roles}
                  isMobile={isMobile}
                  isFirst={index === 0}
                  isLast={index === steps.length - 1}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <Button variant="secondary" size="sm" onClick={handleAddStep} className="w-full">
        <Plus className="h-4 w-4" />
        Add Step
      </Button>
    </div>
  );
}

export { StepList };
