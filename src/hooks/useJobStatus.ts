'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export type JobStage =
  | 'uploading'
  | 'transcribing'
  | 'identifying'
  | 'generating'
  | 'finalizing'
  | 'complete'
  | 'error';

export interface JobStatus {
  jobId: string;
  stage: JobStage;
  progress: number;
  message: string;
  result?: Record<string, unknown>;
  error?: string;
  startedAt: number;
  updatedAt: number;
}

interface UseJobStatusOptions {
  pollInterval?: number;
  onComplete?: (resultData: Record<string, unknown>) => void;
  onError?: (error: string) => void;
}

interface UseJobStatusReturn {
  status: JobStatus | null;
  isPolling: boolean;
  estimatedTimeRemaining: number | null;
  retry: () => void;
}

// Shape returned by /api/process/status/[jobId]
interface APIJobStatusResponse {
  id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  progressMessage: string | null;
  resultData: Record<string, unknown> | null;
  errorMessage: string | null;
}

export const STAGE_META: Record<JobStage, { message: string; progressRange: [number, number] }> = {
  uploading: { message: 'Uploading file...', progressRange: [0, 15] },
  transcribing: { message: 'Transcribing audio...', progressRange: [15, 45] },
  identifying: { message: 'Identifying processes...', progressRange: [45, 70] },
  generating: { message: 'Generating SOP...', progressRange: [70, 90] },
  finalizing: { message: 'Finalizing document...', progressRange: [90, 100] },
  complete: { message: 'Complete!', progressRange: [100, 100] },
  error: { message: 'An error occurred', progressRange: [0, 0] },
};

/**
 * Maps the DB job status + progress to a user-facing stage
 */
function mapAPIToStage(apiStatus: APIJobStatusResponse['status'], progress: number): JobStage {
  if (apiStatus === 'failed') return 'error';
  if (apiStatus === 'completed') return 'complete';
  if (apiStatus === 'queued') return 'uploading';
  // processing — determine stage from progress
  if (progress < 15) return 'uploading';
  if (progress < 45) return 'transcribing';
  if (progress < 70) return 'identifying';
  if (progress < 90) return 'generating';
  return 'finalizing';
}

function mapAPIToJobStatus(api: APIJobStatusResponse): JobStatus {
  const stage = mapAPIToStage(api.status, api.progress);
  return {
    jobId: api.id,
    stage,
    progress: api.status === 'completed' ? 100 : api.progress,
    message: api.progressMessage ?? STAGE_META[stage].message,
    result: api.resultData ?? undefined,
    error: api.errorMessage ?? undefined,
    startedAt: Date.now(), // approximate — will be overwritten on subsequent polls
    updatedAt: Date.now(),
  };
}

export function useJobStatus(
  jobId: string | null,
  options: UseJobStatusOptions = {}
): UseJobStatusReturn {
  const { pollInterval = 3000, onComplete, onError } = options;
  const [status, setStatus] = useState<JobStatus | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedRef = useRef(false);
  const startTimeRef = useRef<number>(Date.now());
  const onCompleteRef = useRef(onComplete);
  const onErrorRef = useRef(onError);
  onCompleteRef.current = onComplete;
  onErrorRef.current = onError;

  const fetchStatus = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/process/status/${id}`);
      if (!res.ok) throw new Error('Job status fetch failed: ' + res.statusText);

      const apiData: APIJobStatusResponse = await res.json();
      const mapped = mapAPIToJobStatus(apiData);
      // Preserve startedAt from the first poll
      mapped.startedAt = startTimeRef.current;

      setStatus(mapped);

      // Estimate time remaining
      if (mapped.progress > 0 && mapped.progress < 100) {
        const elapsed = Date.now() - startTimeRef.current;
        const rate = mapped.progress / elapsed;
        if (rate > 0) {
          setEstimatedTimeRemaining(Math.round((100 - mapped.progress) / rate / 1000));
        }
      } else {
        setEstimatedTimeRemaining(null);
      }

      // Handle completion
      if (mapped.stage === 'complete' && !completedRef.current) {
        completedRef.current = true;
        setIsPolling(false);
        if (mapped.result) onCompleteRef.current?.(mapped.result);
      } else if (mapped.stage === 'error') {
        setIsPolling(false);
        onErrorRef.current?.(mapped.error ?? 'An unknown error occurred');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch job status';
      setStatus((prev) =>
        prev
          ? { ...prev, stage: 'error' as const, error: msg, updatedAt: Date.now() }
          : {
              jobId: id,
              stage: 'error' as const,
              progress: 0,
              message: 'An error occurred',
              error: msg,
              startedAt: startTimeRef.current,
              updatedAt: Date.now(),
            }
      );
      setIsPolling(false);
      onErrorRef.current?.(msg);
    }
  }, []);

  const startPolling = useCallback(
    (id: string) => {
      completedRef.current = false;
      startTimeRef.current = Date.now();
      setIsPolling(true);
      fetchStatus(id);
      intervalRef.current = setInterval(() => fetchStatus(id), pollInterval);
    },
    [fetchStatus, pollInterval]
  );

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPolling(false);
  }, []);

  const retry = useCallback(() => {
    if (jobId) {
      stopPolling();
      setStatus(null);
      startPolling(jobId);
    }
  }, [jobId, stopPolling, startPolling]);

  useEffect(() => {
    if (jobId) {
      startPolling(jobId);
    } else {
      stopPolling();
      setStatus(null);
    }
    return () => {
      stopPolling();
    };
  }, [jobId, startPolling, stopPolling]);

  return { status, isPolling, estimatedTimeRemaining, retry };
}
