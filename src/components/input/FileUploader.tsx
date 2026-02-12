'use client'

import { useState, useRef, useCallback } from 'react'
import {
  Upload,
  File,
  Music,
  Video,
  FileText,
  X,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils/cn'

// ============================================================
// Helpers
// ============================================================

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

type FileCategory = 'audio' | 'video' | 'document'

function getFileCategory(file: File): FileCategory {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  const audioExts = ['mp3', 'wav', 'm4a', 'ogg', 'webm']
  const videoExts = ['mp4', 'mov']
  // webm can be both audio and video, but if it matches video check first
  if (videoExts.includes(ext)) return 'video'
  if (audioExts.includes(ext)) return 'audio'
  if (file.type.startsWith('audio/')) return 'audio'
  if (file.type.startsWith('video/')) return 'video'
  return 'document'
}

function getCategoryIcon(category: FileCategory) {
  switch (category) {
    case 'audio':
      return Music
    case 'video':
      return Video
    case 'document':
      return FileText
  }
}

function getCategoryBadge(category: FileCategory): {
  label: string
  variant: 'info' | 'success' | 'warning'
} {
  switch (category) {
    case 'audio':
      return { label: 'Audio', variant: 'info' }
    case 'video':
      return { label: 'Video', variant: 'success' }
    case 'document':
      return { label: 'Document', variant: 'warning' }
  }
}

function getProcessingMessage(category: FileCategory): string {
  switch (category) {
    case 'audio':
    case 'video':
      return 'This will be transcribed and processed into an SOP.'
    case 'document':
      return 'This will be analyzed and converted to SOP format.'
  }
}

// ============================================================
// Props
// ============================================================

export interface FileUploaderProps {
  onFileSelected: (file: File) => void
  onUpload: (file: File) => Promise<void>
  acceptedFormats: string
  maxSize: number
}

// ============================================================
// Component
// ============================================================

function FileUploader({
  onFileSelected,
  onUpload,
  acceptedFormats,
  maxSize,
}: FileUploaderProps) {
  const [dragOver, setDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const validateFile = useCallback(
    (file: File): string | null => {
      // Check file extension
      if (acceptedFormats) {
        const acceptedTypes = acceptedFormats.split(',').map((t) => t.trim())
        const fileExt = `.${file.name.split('.').pop()?.toLowerCase()}`
        const isAccepted = acceptedTypes.some((accepted) => {
          if (accepted.startsWith('.')) {
            return fileExt === accepted.toLowerCase()
          }
          if (accepted.endsWith('/*')) {
            return file.type.startsWith(accepted.replace('/*', '/'))
          }
          return file.type === accepted
        })
        if (!isAccepted) {
          return `File type not accepted. Allowed: ${acceptedFormats}`
        }
      }

      // Check file size with category-specific limits
      const category = getFileCategory(file)
      const categoryMaxSize =
        category === 'audio' || category === 'video'
          ? 500 * 1024 * 1024 // 500MB
          : 50 * 1024 * 1024 // 50MB
      const effectiveMax = Math.min(maxSize, categoryMaxSize)

      if (file.size > effectiveMax) {
        return `File too large. Maximum size for ${category} files: ${formatBytes(effectiveMax)}`
      }

      return null
    },
    [acceptedFormats, maxSize],
  )

  const handleFileSelect = useCallback(
    (file: File) => {
      setError(null)
      const validationError = validateFile(file)
      if (validationError) {
        setError(validationError)
        return
      }
      setSelectedFile(file)
      onFileSelected(file)
    },
    [validateFile, onFileSelected],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFileSelect(file)
    },
    [handleFileSelect],
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
  }, [])

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFileSelect(file)
    },
    [handleFileSelect],
  )

  const clearFile = useCallback(() => {
    setSelectedFile(null)
    setError(null)
    setUploadProgress(0)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }, [])

  const handleUpload = async () => {
    if (!selectedFile) return

    setUploading(true)
    setUploadProgress(0)

    // Simulate progress for UX feedback
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return prev
        }
        return prev + Math.random() * 15
      })
    }, 300)

    try {
      await onUpload(selectedFile)
      setUploadProgress(100)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Upload failed. Please try again.'
      setError(message)
    } finally {
      clearInterval(progressInterval)
      setUploading(false)
    }
  }

  const fileCategory = selectedFile ? getFileCategory(selectedFile) : null
  const CategoryIcon = fileCategory ? getCategoryIcon(fileCategory) : File
  const categoryBadge = fileCategory ? getCategoryBadge(fileCategory) : null

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      {!selectedFile && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload a file"
          className={cn(
            'relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-16 transition-colors cursor-pointer',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
            'dark:focus-visible:ring-offset-[var(--bg-primary)]',
            dragOver
              ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/20'
              : 'border-[var(--border-primary)] hover:border-gray-400 dark:hover:border-gray-500',
          )}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <input
            ref={inputRef}
            type="file"
            accept={acceptedFormats}
            onChange={handleInputChange}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />

          <Upload
            className="h-12 w-12 text-[var(--text-tertiary)]"
            aria-hidden="true"
          />
          <p className="mt-4 text-base font-medium text-[var(--text-primary)]">
            Drag and drop your file here
          </p>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">
            or click to browse
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <Badge variant="info" size="sm">Audio</Badge>
            <Badge variant="success" size="sm">Video</Badge>
            <Badge variant="warning" size="sm">Document</Badge>
          </div>
          <p className="mt-2 text-xs text-[var(--text-tertiary)]">
            Audio/Video up to 500MB. Documents up to 50MB.
          </p>
        </div>
      )}

      {/* Selected file info card */}
      {selectedFile && (
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400">
              <CategoryIcon className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                    {selectedFile.name}
                  </p>
                  <p className="text-sm text-[var(--text-tertiary)]">
                    {formatBytes(selectedFile.size)}
                  </p>
                </div>
                {!uploading && (
                  <button
                    type="button"
                    onClick={clearFile}
                    className="shrink-0 rounded p-1 text-[var(--text-tertiary)] transition-colors hover:bg-gray-100 hover:text-[var(--text-primary)] dark:hover:bg-gray-800"
                    aria-label="Remove file"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>

              {/* Category badge */}
              {categoryBadge && (
                <Badge variant={categoryBadge.variant} size="sm" className="mt-2">
                  {categoryBadge.label}
                </Badge>
              )}

              {/* Processing message */}
              {fileCategory && (
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  {getProcessingMessage(fileCategory)}
                </p>
              )}

              {/* Upload progress */}
              {uploading && (
                <div className="mt-4">
                  <ProgressBar value={uploadProgress} max={100} />
                  <p className="mt-1 text-xs text-[var(--text-tertiary)]">
                    Uploading... {Math.round(uploadProgress)}%
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Upload button */}
          {!uploading && (
            <div className="mt-6 flex justify-end">
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={handleUpload}
              >
                <Upload className="h-4 w-4" />
                Upload & Process
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300"
          role="alert"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}
    </div>
  )
}

export { FileUploader }
