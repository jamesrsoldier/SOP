'use client';

import { useState, useRef, useCallback } from 'react';
import { Upload, File, X, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface FileUploadProps {
  accept?: string;
  maxSize?: number;
  onFile: (file: File) => void;
  label?: string;
  description?: string;
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function FileUpload({
  accept,
  maxSize,
  onFile,
  label = 'Upload a file',
  description,
  className,
}: FileUploadProps) {
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = useCallback(
    (file: File) => {
      setError(null);

      // Validate type
      if (accept) {
        const acceptedTypes = accept.split(',').map((t) => t.trim());
        const fileType = file.type;
        const fileExt = `.${file.name.split('.').pop()?.toLowerCase()}`;
        const isAccepted = acceptedTypes.some((accepted) => {
          if (accepted.startsWith('.')) {
            return fileExt === accepted.toLowerCase();
          }
          if (accepted.endsWith('/*')) {
            return fileType.startsWith(accepted.replace('/*', '/'));
          }
          return fileType === accepted;
        });
        if (!isAccepted) {
          setError(`File type not accepted. Allowed: ${accept}`);
          return;
        }
      }

      // Validate size
      if (maxSize && file.size > maxSize) {
        setError(`File too large. Maximum size: ${formatBytes(maxSize)}`);
        return;
      }

      setSelectedFile(file);
      onFile(file);
    },
    [accept, maxSize, onFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        validateAndSetFile(file);
      }
    },
    [validateAndSetFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        validateAndSetFile(file);
      }
    },
    [validateAndSetFile]
  );

  const clearFile = useCallback(() => {
    setSelectedFile(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }, []);

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        className={cn(
          'relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 transition-colors cursor-pointer',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
          'dark:focus-visible:ring-offset-[var(--bg-primary)]',
          dragOver
            ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/20'
            : 'border-[var(--border-primary)] hover:border-gray-400 dark:hover:border-gray-500',
          error && 'border-danger'
        )}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />

        {selectedFile ? (
          <div className="flex items-center gap-3">
            <File
              className="h-8 w-8 text-brand-500"
              aria-hidden="true"
            />
            <div className="text-left">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {selectedFile.name}
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">
                {formatBytes(selectedFile.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clearFile();
              }}
              className="rounded p-1 text-[var(--text-tertiary)] transition-colors hover:bg-gray-100 hover:text-[var(--text-primary)] dark:hover:bg-gray-800"
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            <Upload
              className="h-8 w-8 text-[var(--text-tertiary)]"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
              {label}
            </p>
            {description && (
              <p className="mt-1 text-xs text-[var(--text-tertiary)]">
                {description}
              </p>
            )}
            <p className="mt-1 text-xs text-[var(--text-tertiary)]">
              Drag and drop or click to browse
            </p>
          </>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-1.5 text-sm text-danger" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}
    </div>
  );
}

export { FileUpload };
