'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, AlertCircle, FileText, ClipboardPaste } from 'lucide-react'
import { FileUploader } from '@/components/input/FileUploader'
import { useToast } from '@/hooks/useToast'

// ============================================================
// Constants
// ============================================================

const AUDIO_VIDEO_EXTS = ['mp3', 'wav', 'm4a', 'ogg', 'webm', 'mp4', 'mov']
const TEXT_EXTS = ['txt', 'md']
const DOCUMENT_EXTS = ['pdf', 'docx', 'doc']

const ACCEPTED_FORMATS = [
  '.mp3',
  '.wav',
  '.m4a',
  '.ogg',
  '.webm',
  '.mp4',
  '.mov',
  '.pdf',
  '.docx',
  '.doc',
  '.txt',
  '.md',
].join(',')

const MAX_FILE_SIZE = 500 * 1024 * 1024 // 500MB (largest allowed)

// ============================================================
// Helpers
// ============================================================

function getFileExtension(file: File): string {
  return file.name.split('.').pop()?.toLowerCase() ?? ''
}

function isAudioVideoFile(file: File): boolean {
  const ext = getFileExtension(file)
  return AUDIO_VIDEO_EXTS.includes(ext)
}

function isTextFile(file: File): boolean {
  const ext = getFileExtension(file)
  return TEXT_EXTS.includes(ext)
}

function isDocumentFile(file: File): boolean {
  const ext = getFileExtension(file)
  return DOCUMENT_EXTS.includes(ext)
}

async function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

// ============================================================
// Page Component
// ============================================================

export default function UploadInputPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [audioVideoWarning, setAudioVideoWarning] = useState(false)

  const handleFileSelected = useCallback((file: File) => {
    // Show warning if audio/video file is selected
    setAudioVideoWarning(isAudioVideoFile(file))
  }, [])

  const handleUpload = useCallback(
    async (file: File) => {
      // Block audio/video files - transcription not yet available
      if (isAudioVideoFile(file)) {
        addToast(
          'Audio/video transcription is not yet available. Please paste your content as text instead.',
          'error',
        )
        throw new Error('Audio/video transcription is not yet available.')
      }

      let rawInput: string

      if (isTextFile(file)) {
        // Plain text / markdown files - read directly on client
        rawInput = await readFileAsText(file)
      } else if (isDocumentFile(file)) {
        // PDF, DOCX, DOC - send to server for proper parsing
        const formData = new FormData()
        formData.append('file', file)
        const parseRes = await fetch('/api/parse-document', {
          method: 'POST',
          body: formData,
        })
        if (!parseRes.ok) {
          const errData = await parseRes.json().catch(() => null)
          throw new Error(errData?.error ?? 'Failed to parse document')
        }
        const parseResult = await parseRes.json()
        rawInput = parseResult.data.text
      } else {
        addToast('Unsupported file type.', 'error')
        throw new Error('Unsupported file type.')
      }

      if (!rawInput.trim()) {
        addToast(
          'The file appears to be empty or could not be read. Try pasting the content directly instead.',
          'error',
        )
        throw new Error('File content is empty.')
      }

      // POST to the identify endpoint
      try {
        const res = await fetch('/api/process/identify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rawInput,
            inputType: 'document' as const,
            processName: file.name.replace(/\.[^.]+$/, ''),
          }),
        })

        if (!res.ok) {
          const errorData = await res.json().catch(() => null)
          throw new Error(errorData?.error ?? 'Failed to process file')
        }

        const result = await res.json()

        addToast('File processed successfully! Generation started.', 'success')

        if (result.jobId) {
          router.push(`/sops/processing/${result.jobId}`)
        } else if (result.sopId) {
          router.push(`/sops/${result.sopId}/edit`)
        } else {
          router.push('/sops')
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Processing failed. Please try again.'
        addToast(message, 'error')
        throw err
      }
    },
    [router, addToast],
  )

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/sops/new"
          className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to input methods
        </Link>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Upload File
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Upload a document file (.txt, .md, .pdf, .docx) and our AI will process it
          into a structured SOP.
        </p>
      </div>

      {/* Audio/video warning banner */}
      {audioVideoWarning && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
              Audio/video transcription is not yet available
            </p>
            <p className="mt-1 text-sm text-amber-700 dark:text-amber-400">
              We are still working on audio and video transcription support.
              In the meantime, you can manually transcribe your recording and use the{' '}
              <Link
                href="/sops/new/paste"
                className="inline-flex items-center gap-1 font-medium underline underline-offset-2 hover:text-amber-900 dark:hover:text-amber-200"
              >
                <ClipboardPaste className="h-3.5 w-3.5" />
                Paste Text
              </Link>{' '}
              option instead.
            </p>
          </div>
        </div>
      )}

      {/* Info card for supported document types */}
      <div className="flex items-start gap-3 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-4">
        <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[var(--text-tertiary)]" />
        <div className="text-sm text-[var(--text-secondary)]">
          <p className="font-medium text-[var(--text-primary)]">Supported document formats</p>
          <p className="mt-1">
            Plain text (.txt), Markdown (.md), PDF (.pdf), and Word (.docx, .doc) files
            are supported. The file content will be extracted and processed into an SOP.
          </p>
        </div>
      </div>

      <FileUploader
        onFileSelected={handleFileSelected}
        onUpload={handleUpload}
        acceptedFormats={ACCEPTED_FORMATS}
        maxSize={MAX_FILE_SIZE}
      />
    </div>
  )
}
