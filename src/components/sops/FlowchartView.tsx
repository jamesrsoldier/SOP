'use client';

import { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, Maximize, Download } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

export interface FlowchartViewProps {
  mermaidCode: string;
  description?: string;
}

export function FlowchartView({ mermaidCode, description }: FlowchartViewProps) {
  const [svgContent, setSvgContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState<number>(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function renderChart() {
      setLoading(true);
      setError(null);

      try {
        const mermaid = (await import('mermaid')).default;

        mermaid.initialize({
          startOnLoad: false,
          theme: 'default',
          securityLevel: 'loose',
        });

        const { svg } = await mermaid.render(
          'flowchart-' + Date.now(),
          mermaidCode
        );

        if (!cancelled) {
          setSvgContent(svg);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to render flowchart. Please check the Mermaid syntax.'
          );
          setLoading(false);
        }
      }
    }

    renderChart();

    return () => {
      cancelled = true;
    };
  }, [mermaidCode]);

  function handleZoomIn() {
    setScale((prev) => Math.min(prev + 0.25, 3));
  }

  function handleZoomOut() {
    setScale((prev) => Math.max(prev - 0.25, 0.25));
  }

  function handleResetZoom() {
    setScale(1);
  }

  function handleDownloadSvg() {
    if (!svgContent) return;

    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'flowchart.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <Card>
        <Skeleton variant="card" height={300} />
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <div className="flex flex-col items-center gap-3 py-8">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <p className="text-xs text-[var(--text-secondary)]">
            Please check the Mermaid syntax and try again.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card padding="sm">
      {/* Toolbar */}
      <div className="flex items-center gap-1 mb-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleZoomIn}
          aria-label="Zoom in"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleZoomOut}
          aria-label="Zoom out"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleResetZoom}
          aria-label="Reset zoom"
        >
          <Maximize className="h-4 w-4" />
        </Button>
        <span className="text-xs text-[var(--text-secondary)] ml-1">
          {Math.round(scale * 100)}%
        </span>
        <div className="flex-1" />
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDownloadSvg}
          aria-label="Download SVG"
        >
          <Download className="h-4 w-4" />
        </Button>
      </div>

      {/* Chart container */}
      <div
        ref={containerRef}
        className="overflow-auto rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)]"
        style={{ maxHeight: '600px' }}
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
          dangerouslySetInnerHTML={{ __html: svgContent }}
        />
      </div>

      {/* Description */}
      {description && (
        <p className="mt-3 text-sm italic text-[var(--text-secondary)]">
          {description}
        </p>
      )}
    </Card>
  );
}
