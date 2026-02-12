'use client'

import Link from 'next/link'
import { Mic, Upload, MessageSquare, FileText, ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils/cn'

// ============================================================
// Input Method Definitions
// ============================================================

interface InputMethod {
  id: string
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  href: string
  color: string
  iconBg: string
  available: boolean
  badge?: string
}

const inputMethods: InputMethod[] = [
  {
    id: 'record',
    title: 'Record Audio',
    description: 'Describe a process by talking through it step by step',
    icon: Mic,
    href: '/sops/new/record',
    color: 'group-hover:border-red-300 dark:group-hover:border-red-700',
    iconBg: 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400',
    available: true,
  },
  {
    id: 'upload',
    title: 'Upload File',
    description: 'Upload audio, video, or an existing document',
    icon: Upload,
    href: '/sops/new/upload',
    color: 'group-hover:border-blue-300 dark:group-hover:border-blue-700',
    iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400',
    available: true,
  },
  {
    id: 'guided',
    title: 'Guided Interview',
    description: 'Answer 10 questions to build your SOP step by step',
    icon: MessageSquare,
    href: '/sops/new/guided',
    color: 'group-hover:border-purple-300 dark:group-hover:border-purple-700',
    iconBg: 'bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400',
    available: true,
  },
  {
    id: 'paste',
    title: 'Paste Text',
    description: 'Paste notes, brain dumps, or rough process descriptions',
    icon: FileText,
    href: '/sops/new/paste',
    color: 'group-hover:border-amber-300 dark:group-hover:border-amber-700',
    iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
    available: true,
  },
]

// ============================================================
// InputMethodSelector Component
// ============================================================

function InputMethodSelector() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {inputMethods.map((method) => {
          const Icon = method.icon
          const isDisabled = !method.available

          if (isDisabled) {
            return (
              <div
                key={method.id}
                className="relative rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6 opacity-50 cursor-not-allowed"
                aria-disabled="true"
              >
                <div
                  className={cn(
                    'mb-4 flex h-12 w-12 items-center justify-center rounded-xl',
                    method.iconBg,
                  )}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mb-1 text-lg font-semibold text-[var(--text-primary)]">
                  {method.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {method.description}
                </p>
                {method.badge && (
                  <Badge variant="default" size="sm" className="mt-3">
                    {method.badge}
                  </Badge>
                )}
              </div>
            )
          }

          return (
            <Link
              key={method.id}
              href={method.href}
              className={cn(
                'group relative rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6',
                'transition-all duration-200 hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600',
                method.color,
              )}
            >
              <div
                className={cn(
                  'mb-4 flex h-12 w-12 items-center justify-center rounded-xl',
                  method.iconBg,
                )}
              >
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mb-1 text-lg font-semibold text-[var(--text-primary)]">
                {method.title}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {method.description}
              </p>
              <ArrowRight
                className="absolute right-5 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-tertiary)] opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          )
        })}
      </div>

      {/* Improve Existing Documentation Link */}
      <div className="text-center">
        <Link
          href="/sops/new/upload"
          className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
        >
          <Upload className="h-4 w-4" />
          Improve Existing Documentation
        </Link>
      </div>
    </div>
  )
}

export { InputMethodSelector }
