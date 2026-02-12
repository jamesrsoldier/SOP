'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  FileText,
  FileDown,
  FileCode,
  ListChecks,
  Download,
  Loader2,
  CheckCircle,
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/hooks/useToast'
import type { SOP } from '@/types/database'

type ExportFormat = 'docx' | 'pdf' | 'markdown' | 'checklist-pdf'

interface FormatOption {
  id: ExportFormat
  label: string
  description: string
  icon: React.ElementType
  extension: string
}

const FORMAT_OPTIONS: FormatOption[] = [
  {
    id: 'docx',
    label: 'Word Document',
    description: 'Professional DOCX with cover page, table of contents, and branding',
    icon: FileText,
    extension: '.docx',
  },
  {
    id: 'pdf',
    label: 'PDF Document',
    description: 'Print-optimized PDF with hyperlinked table of contents',
    icon: FileDown,
    extension: '.pdf',
  },
  {
    id: 'markdown',
    label: 'Markdown',
    description: 'Clean markdown compatible with Notion, GitHub, and other tools',
    icon: FileCode,
    extension: '.md',
  },
  {
    id: 'checklist-pdf',
    label: 'Checklist PDF',
    description: 'Single-page quick-reference checklist with checkboxes',
    icon: ListChecks,
    extension: '.pdf',
  },
]

function openPrintableHTML(html: string, filename: string) {
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    // Fallback: download as HTML if popup blocked
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename.replace(/\.pdf$/, '.html')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    return
  }

  printWindow.document.write(html)
  printWindow.document.close()
  printWindow.document.title = filename

  // Wait for content to load, then trigger print
  printWindow.onload = () => {
    printWindow.print()
  }
}

export default function ExportPage() {
  const params = useParams<{ id: string }>()
  const { addToast } = useToast()

  const [sop, setSop] = useState<SOP | null>(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState<ExportFormat | null>(null)
  const [exported, setExported] = useState<Set<ExportFormat>>(new Set())

  const sopId = params.id

  const fetchSop = useCallback(async () => {
    try {
      const res = await fetch(`/api/sops/${sopId}`)
      if (!res.ok) throw new Error('Failed to fetch SOP')
      const json = await res.json()
      setSop(json.data as SOP)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load SOP'
      addToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [sopId, addToast])

  useEffect(() => {
    fetchSop()
  }, [fetchSop])

  async function handleExport(format: ExportFormat) {
    if (!sop) return
    setExporting(format)

    try {
      const res = await fetch(`/api/sops/${sopId}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Export failed')
      }

      if (format === 'docx' || format === 'markdown') {
        // Binary/text download
        const blob = await res.blob()
        const formatOption = FORMAT_OPTIONS.find((f) => f.id === format)
        const safeName = sop.title.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-')
        const filename = `${safeName}-SOP${formatOption?.extension || ''}`
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
      } else {
        // PDF / Checklist PDF — returns HTML for print
        const json = await res.json()
        const { html, filename } = json.data
        openPrintableHTML(html, filename)
      }

      setExported((prev) => new Set([...prev, format]))
      addToast(`${FORMAT_OPTIONS.find((f) => f.id === format)?.label} exported successfully`, 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Export failed'
      addToast(message, 'error')
    } finally {
      setExporting(null)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <Skeleton variant="line" rows={1} height={32} width="40%" />
        <Skeleton variant="card" height={120} />
        <Skeleton variant="card" height={120} />
      </div>
    )
  }

  if (!sop) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <p className="text-[var(--text-secondary)]">SOP not found.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <Link
        href={`/sops/${sopId}`}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to SOP
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Export SOP</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Download &ldquo;{sop.title}&rdquo; in your preferred format
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {FORMAT_OPTIONS.map((format) => {
          const Icon = format.icon
          const isExporting = exporting === format.id
          const isExported = exported.has(format.id)

          return (
            <Card key={format.id} padding="md" className="flex flex-col">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-950/50">
                  <Icon className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-[var(--text-primary)]">{format.label}</h3>
                  <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                    {format.description}
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <Button
                  variant={isExported ? 'ghost' : 'secondary'}
                  size="sm"
                  className="w-full"
                  loading={isExporting}
                  disabled={exporting !== null && exporting !== format.id}
                  onClick={() => handleExport(format.id)}
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : isExported ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-brand-600" />
                      Download Again
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      Download {format.extension}
                    </>
                  )}
                </Button>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
