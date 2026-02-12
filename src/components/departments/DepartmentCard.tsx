'use client'

import { useRouter } from 'next/navigation'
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
  Pencil,
  type LucideProps,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { Badge } from '@/components/ui/Badge'
import type { Department } from '@/types/database'

// ============================================================
// Icon mapping
// ============================================================

const iconMap: Record<string, React.ComponentType<LucideProps>> = {
  folder: Folder,
  users: Users,
  headphones: Headphones,
  calculator: Calculator,
  megaphone: Megaphone,
  monitor: Monitor,
  package: Package,
  wrench: Wrench,
  shield: Shield,
  book: Book,
}

export function getDepartmentIcon(iconName: string): React.ComponentType<LucideProps> {
  return iconMap[iconName] ?? Folder
}

// ============================================================
// Props
// ============================================================

export interface DepartmentCardProps {
  department: Department
  sopCount?: number
  onEdit?: (department: Department) => void
}

// ============================================================
// Component
// ============================================================

export function DepartmentCard({ department, sopCount = 0, onEdit }: DepartmentCardProps) {
  const router = useRouter()
  const Icon = getDepartmentIcon(department.icon)

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => router.push(`/departments/${department.id}`)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          router.push(`/departments/${department.id}`)
        }
      }}
      className={cn(
        'group relative rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5',
        'transition-shadow duration-150 hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600',
        'cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2',
        'dark:focus:ring-offset-[var(--bg-primary)]'
      )}
      style={{ borderLeftColor: department.color, borderLeftWidth: '4px' }}
    >
      {/* Edit button */}
      {onEdit && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onEdit(department)
          }}
          className={cn(
            'absolute right-3 top-3 rounded-lg p-1.5',
            'text-[var(--text-tertiary)] transition-all',
            'opacity-0 group-hover:opacity-100',
            'hover:bg-gray-100 hover:text-[var(--text-primary)]',
            'dark:hover:bg-gray-800'
          )}
          aria-label={`Edit ${department.name}`}
        >
          <Pencil className="h-4 w-4" />
        </button>
      )}

      {/* Icon and title */}
      <div className="flex items-start gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${department.color}15` }}
        >
          <Icon
            className="h-5 w-5"
            style={{ color: department.color }}
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-[var(--text-primary)]">
            {department.name}
          </h3>
          {department.description && (
            <p className="mt-1 line-clamp-2 text-sm text-[var(--text-secondary)]">
              {department.description}
            </p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between">
        <Badge variant="default">
          {sopCount} {sopCount === 1 ? 'SOP' : 'SOPs'}
        </Badge>
        <div
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: department.color }}
          title={department.color}
        />
      </div>
    </div>
  )
}
