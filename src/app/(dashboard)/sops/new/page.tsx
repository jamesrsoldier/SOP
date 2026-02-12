import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { InputMethodSelector } from '@/components/input/InputMethodSelector'

export default function NewSOPPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/sops"
          className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to SOPs
        </Link>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Create New SOP
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Choose how you want to provide your process information
        </p>
      </div>

      <InputMethodSelector />
    </div>
  )
}
