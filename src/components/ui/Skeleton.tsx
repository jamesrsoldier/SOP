import { cn } from '@/lib/utils/cn';

type SkeletonVariant = 'line' | 'circle' | 'card' | 'table';

export interface SkeletonProps {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
  rows?: number;
  cols?: number;
  className?: string;
}

function SkeletonBase({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded bg-gray-200 dark:bg-gray-700',
        className
      )}
      style={style}
    />
  );
}

function Skeleton({
  variant = 'line',
  width,
  height,
  rows = 3,
  cols = 4,
  className,
}: SkeletonProps) {
  const toPixels = (value: string | number | undefined): string | undefined => {
    if (value === undefined) return undefined;
    return typeof value === 'number' ? `${value}px` : value;
  };

  if (variant === 'circle') {
    const size = toPixels(width) ?? toPixels(height) ?? '40px';
    return (
      <SkeletonBase
        className={cn('rounded-full', className)}
        style={{ width: size, height: size }}
      />
    );
  }

  if (variant === 'card') {
    return (
      <SkeletonBase
        className={cn('rounded-xl', className)}
        style={{
          width: toPixels(width) ?? '100%',
          height: toPixels(height) ?? '200px',
        }}
      />
    );
  }

  if (variant === 'table') {
    return (
      <div className={cn('flex flex-col gap-3', className)} aria-hidden="true">
        {/* Header row */}
        <div className="flex gap-4">
          {Array.from({ length: cols }).map((_, i) => (
            <SkeletonBase
              key={`header-${i}`}
              className="h-4 flex-1"
            />
          ))}
        </div>
        {/* Data rows */}
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div key={`row-${rowIdx}`} className="flex gap-4">
            {Array.from({ length: cols }).map((_, colIdx) => (
              <SkeletonBase
                key={`cell-${rowIdx}-${colIdx}`}
                className="h-4 flex-1"
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  // Default: line variant
  return (
    <div className={cn('flex flex-col gap-2', className)} aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonBase
          key={i}
          style={{
            width: i === rows - 1 ? '75%' : (toPixels(width) ?? '100%'),
            height: toPixels(height) ?? '16px',
          }}
        />
      ))}
    </div>
  );
}

export { Skeleton };
