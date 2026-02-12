'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, FileSearch } from 'lucide-react';
import { SOPEditor } from '@/components/sops/editor/SOPEditor';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/hooks/useToast';
import type { SOP, SOPContent, SOPStatus, ClarificationItem } from '@/types/database';

const AUTO_SAVE_DELAY = 30_000; // 30 seconds

export default function SOPEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { addToast } = useToast();

  const [sop, setSop] = useState<SOP | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [clarifications, setClarifications] = useState<ClarificationItem[]>([]);

  // Track latest content for auto-save
  const latestContentRef = useRef<SOPContent | null>(null);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasUnsavedChangesRef = useRef(false);

  const sopId = params.id;

  // ---- Fetch SOP ----
  const fetchSop = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/sops/${sopId}`);
      if (!res.ok) {
        if (res.status === 404) {
          setNotFound(true);
          return;
        }
        throw new Error('Failed to fetch SOP');
      }
      const json = await res.json();
      const fetchedSop = json.data as SOP;

      // Redirect to read-only view if published or archived
      if (fetchedSop.status === 'published' || fetchedSop.status === 'archived') {
        router.replace(`/sops/${sopId}`);
        return;
      }

      setSop(fetchedSop);
      setClarifications(fetchedSop.clarifications_needed ?? []);
      latestContentRef.current = fetchedSop.content;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load SOP';
      addToast(message, 'error');
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [sopId, router, addToast]);

  useEffect(() => {
    fetchSop();
  }, [fetchSop]);

  // ---- Clean up auto-save timer on unmount ----
  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  // ---- Save handler ----
  const handleSave = useCallback(
    async (content: SOPContent) => {
      setSaving(true);
      try {
        const res = await fetch(`/api/sops/${sopId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content }),
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.error ?? 'Failed to save SOP');
        }

        const json = await res.json();
        setSop(json.data as SOP);
        latestContentRef.current = content;
        hasUnsavedChangesRef.current = false;
        addToast('SOP saved successfully', 'success');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to save SOP';
        addToast(message, 'error');
      } finally {
        setSaving(false);
      }
    },
    [sopId, addToast],
  );

  // ---- Save with auto-save scheduling ----
  const handleSaveWithAutoSave = useCallback(
    async (content: SOPContent) => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
      await handleSave(content);
    },
    [handleSave],
  );

  // ---- Proxy: immediate save + schedule auto-save on future edits ----
  const handleSaveProxy = useCallback(
    async (content: SOPContent) => {
      latestContentRef.current = content;
      hasUnsavedChangesRef.current = true;

      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }

      await handleSaveWithAutoSave(content);

      autoSaveTimerRef.current = setTimeout(async () => {
        if (hasUnsavedChangesRef.current && latestContentRef.current) {
          await handleSaveWithAutoSave(latestContentRef.current);
        }
      }, AUTO_SAVE_DELAY);
    },
    [handleSaveWithAutoSave],
  );

  // ---- Regenerate section handler ----
  const handleRegenerate = useCallback(
    async (sectionName: string): Promise<Record<string, unknown>> => {
      try {
        const currentContent = latestContentRef.current ?? sop?.content;
        if (!currentContent) {
          throw new Error('No content available');
        }

        let currentSectionContent = '';
        const key = sectionName as keyof SOPContent;
        const sectionValue = currentContent[key];
        if (typeof sectionValue === 'string') {
          currentSectionContent = sectionValue;
        } else if (sectionValue != null) {
          currentSectionContent = JSON.stringify(sectionValue);
        }

        const res = await fetch('/api/process/regenerate-section', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sopId,
            sectionName,
            currentContent: currentSectionContent,
            fullSopContext: JSON.stringify(currentContent),
          }),
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.error ?? 'Failed to regenerate section');
        }

        const json = await res.json();
        const regeneratedContent = json.content as Record<string, unknown>;

        if (sop && latestContentRef.current) {
          const updatedContent = {
            ...latestContentRef.current,
            [sectionName]: regeneratedContent,
          } as SOPContent;

          latestContentRef.current = updatedContent;
          await handleSave(updatedContent);
        }

        addToast(`Section "${sectionName}" regenerated`, 'success');
        return regeneratedContent;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to regenerate section';
        addToast(message, 'error');
        return {};
      }
    },
    [sop, sopId, handleSave, addToast],
  );

  // ---- Publish handler ----
  const handlePublish = useCallback(
    async (status: SOPStatus) => {
      try {
        const res = await fetch(`/api/sops/${sopId}/publish`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.error ?? 'Failed to update SOP status');
        }

        const statusLabels: Record<SOPStatus, string> = {
          draft: 'Draft',
          review: 'Review',
          published: 'Published',
          archived: 'Archived',
        };

        addToast(`SOP status changed to ${statusLabels[status]}`, 'success');
        await fetchSop();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update status';
        addToast(message, 'error');
      }
    },
    [sopId, addToast, fetchSop],
  );

  // ---- Resolve clarification handler ----
  const handleResolveClarification = useCallback(
    (id: string, answer: string) => {
      setClarifications((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, resolved: true, answer } : c,
        ),
      );
      hasUnsavedChangesRef.current = true;

      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
      autoSaveTimerRef.current = setTimeout(async () => {
        if (latestContentRef.current) {
          await handleSave(latestContentRef.current);
        }
      }, AUTO_SAVE_DELAY);
    },
    [handleSave],
  );

  // ---- Loading state ----
  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 p-6">
        <Skeleton variant="line" rows={1} height={24} width="30%" />
        <Skeleton variant="card" height={56} />
        <div className="flex gap-6">
          <div className="w-56 shrink-0">
            <Skeleton variant="line" rows={9} height={36} />
          </div>
          <div className="flex-1 space-y-6">
            <Skeleton variant="card" height={200} />
            <Skeleton variant="card" height={150} />
            <Skeleton variant="card" height={180} />
          </div>
        </div>
      </div>
    );
  }

  // ---- Not found state ----
  if (notFound || !sop) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <Link
          href="/sops"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to SOP Library
        </Link>
        <EmptyState
          icon={FileSearch}
          headline="SOP not found"
          description="The SOP you are looking for does not exist or you do not have access to it."
          actionLabel="Go to SOP Library"
          actionHref="/sops"
        />
      </div>
    );
  }

  // ---- Editor ----
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-2 lg:px-6">
        <Link
          href="/sops"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to SOP Library
        </Link>
      </div>
      <SOPEditor
        sop={sop}
        onSave={handleSaveProxy}
        onRegenerate={handleRegenerate}
        onPublish={handlePublish}
        clarifications={clarifications}
        onResolveClarification={handleResolveClarification}
        saving={saving}
      />
    </div>
  );
}
