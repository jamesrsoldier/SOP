import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Button } from './Button';

export interface EmptyStateProps {
  icon: LucideIcon;
  /** Primary heading text. Preferred over `title`. */
  headline?: string;
  /** @deprecated Use `headline` instead */
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  className?: string;
}

function EmptyState({
  icon: Icon,
  headline,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  className,
}: EmptyStateProps) {
  const heading = headline ?? title ?? '';
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-6 py-12 text-center',
        className
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
        <Icon
          className="h-7 w-7 text-[var(--text-tertiary)]"
          aria-hidden="true"
        />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
        {heading}
      </h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">
          {description}
        </p>
      )}
      {actionLabel && (onAction || actionHref) && (
        <div className="mt-5">
          {actionHref ? (
            <Button variant="primary" size="sm" href={actionHref}>
              {actionLabel}
            </Button>
          ) : (
            <Button variant="primary" size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export { EmptyState };
