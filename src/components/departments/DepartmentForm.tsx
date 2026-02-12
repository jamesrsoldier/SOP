'use client'

import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Folder,
  Users,
  Headphones,
  Calculator,
  Megaphone,
  Monitor,
  Package,
  Wrench,
  Shield,
  Book,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import type { Department } from '@/types/database'

// ============================================================
// Schema
// ============================================================

const departmentFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be 100 characters or less'),
  description: z.string().max(500, 'Description must be 500 characters or less').optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color'),
  icon: z.string().min(1, 'Icon is required'),
})

export type DepartmentFormData = z.infer<typeof departmentFormSchema>

// ============================================================
// Icon options
// ============================================================

const iconOptions = [
  { value: 'folder', label: 'Folder', Icon: Folder },
  { value: 'users', label: 'Users', Icon: Users },
  { value: 'headphones', label: 'Headphones', Icon: Headphones },
  { value: 'calculator', label: 'Calculator', Icon: Calculator },
  { value: 'megaphone', label: 'Megaphone', Icon: Megaphone },
  { value: 'monitor', label: 'Monitor', Icon: Monitor },
  { value: 'package', label: 'Package', Icon: Package },
  { value: 'wrench', label: 'Wrench', Icon: Wrench },
  { value: 'shield', label: 'Shield', Icon: Shield },
  { value: 'book', label: 'Book', Icon: Book },
]

const iconSelectOptions = iconOptions.map((opt) => ({
  value: opt.value,
  label: opt.label,
}))

// ============================================================
// Props
// ============================================================

export interface DepartmentFormProps {
  department?: Department | null
  onSubmit: (data: DepartmentFormData) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

// ============================================================
// Component
// ============================================================

export function DepartmentForm({
  department,
  onSubmit,
  onCancel,
  loading = false,
}: DepartmentFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<DepartmentFormData>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: {
      name: department?.name ?? '',
      description: department?.description ?? '',
      color: department?.color ?? '#3B82F6',
      icon: department?.icon ?? 'folder',
    },
  })

  const watchedColor = watch('color')
  const watchedIcon = watch('icon')
  const SelectedIcon = iconOptions.find((opt) => opt.value === watchedIcon)?.Icon ?? Folder

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Name */}
      <Input
        label="Department name"
        placeholder="e.g. Engineering, Marketing, Operations"
        error={errors.name?.message}
        {...register('name')}
      />

      {/* Description */}
      <Textarea
        label="Description"
        placeholder="What does this department handle?"
        rows={3}
        error={errors.description?.message}
        {...register('description')}
      />

      {/* Color picker */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[var(--text-primary)]">
          Color
        </label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            className="h-10 w-14 cursor-pointer rounded-lg border border-[var(--border-primary)] bg-transparent p-1"
            {...register('color')}
          />
          <Input
            placeholder="#3B82F6"
            className="max-w-[140px]"
            error={errors.color?.message}
            {...register('color')}
          />
          {/* Color preview */}
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${watchedColor}15` }}
          >
            <SelectedIcon className="h-5 w-5" style={{ color: watchedColor }} />
          </div>
        </div>
      </div>

      {/* Icon select */}
      <Select
        label="Icon"
        options={iconSelectOptions}
        error={errors.icon?.message}
        {...register('icon')}
      />

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {department ? 'Update Department' : 'Create Department'}
        </Button>
      </div>
    </form>
  )
}
