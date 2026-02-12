'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mic, FileAudio, AlertCircle, ClipboardPaste } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AudioRecorder } from '@/components/input/AudioRecorder';
import { useToast } from '@/hooks/useToast';

interface RecordingData {
  blob: Blob;
  duration: number;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return mins.toString().padStart(2, '0') + ':' + secs.toString().padStart(2, '0');
}

export default function RecordPage() {
  const { addToast } = useToast();
  const [recording, setRecording] = useState<RecordingData | null>(null);

  const handleRecordingComplete = useCallback((blob: Blob, duration: number) => {
    setRecording({ blob, duration });
  }, []);

  const handleProcessRecording = useCallback(() => {
    addToast(
      'Audio transcription is not yet available. Please transcribe your recording manually and use the Paste Text option.',
      'error',
    );
  }, [addToast]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/sops/new"
          className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to input methods
        </Link>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Record Audio
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Describe your process by talking through it step by step. We will
          transcribe and structure it into an SOP.
        </p>
      </div>

      {/* Transcription not yet available notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <div>
          <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
            Audio transcription is coming soon
          </p>
          <p className="mt-1 text-sm text-amber-700 dark:text-amber-400">
            We are still building out audio transcription support. In the meantime,
            you can record your thoughts here for reference, then manually transcribe
            and use the{' '}
            <Link
              href="/sops/new/paste"
              className="inline-flex items-center gap-1 font-medium underline underline-offset-2 hover:text-amber-900 dark:hover:text-amber-200"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              Paste Text
            </Link>{' '}
            option to generate your SOP.
          </p>
        </div>
      </div>

      {/* Audio Recorder - still functional for users to record and play back */}
      <AudioRecorder onRecordingComplete={handleRecordingComplete} />

      {/* Recording info and submit */}
      {recording && (
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-950/50">
              <FileAudio className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Recording ready
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Duration: {formatDuration(recording.duration)} &middot; Size:{' '}
                {formatFileSize(recording.blob.size)}
              </p>
            </div>
          </div>

          <p className="mb-4 text-sm text-[var(--text-secondary)]">
            Automatic transcription is not available yet. Please listen to your
            recording above, transcribe it manually, and then paste it using the
            Paste Text input method.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              onClick={handleProcessRecording}
              disabled
              className="flex-1"
              size="lg"
              variant="secondary"
            >
              <Mic className="h-4 w-4" />
              Process Recording (Coming Soon)
            </Button>
            <Link href="/sops/new/paste" className="flex-1">
              <Button
                variant="primary"
                className="w-full"
                size="lg"
              >
                <ClipboardPaste className="h-4 w-4" />
                Paste Text Instead
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
