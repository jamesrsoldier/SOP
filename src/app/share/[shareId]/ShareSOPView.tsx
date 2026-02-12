'use client'

import { SOPPreview } from '@/components/sops/SOPPreview'
import type { SOP } from '@/types/database'

interface ShareSOPViewProps {
  sop: SOP
}

export function ShareSOPView({ sop }: ShareSOPViewProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Shared SOP
            </p>
            <h1 className="text-lg font-semibold text-gray-900">{sop.title}</h1>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
            Published
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-8">
        <SOPPreview sop={sop} />
      </main>
      <footer className="border-t border-gray-200 px-6 py-4 text-center">
        <p className="text-xs text-gray-400">
          Powered by SOPForge
        </p>
      </footer>
    </div>
  )
}
