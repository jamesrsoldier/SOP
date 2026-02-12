import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type TrendDirection = 'up' | 'down' | 'neutral';

export interface StatCardProps {
  label: string;
  value: string | number;
  trend?: TrendDirection;
  trendValue?: string;
  icon?: LucideIcon;
  className?: string;
}

const trendConfig: Record<
  TrendDirection,
  { icon: typeof TrendingUp; colorClass: string }
> = {
  up: {
    icon: TrendingUp,
    colorClass: 'text-green-600 dark:text-green-400',
  },
  down: {
    icon: TrendingDown,
    colorClass: 'text-red-600 dark:text-red-400',
  },
  neutral: {
    icon: Minus,
    colorClass: 'text-[var(--text-tertiary)]',
  },
};

function StatCard({
  label,
  value,
  trend,
  trendValue,
  icon: Icon,
  className,
}: StatCardProps) {
  const trendInfo = trend ? trendConfig[trend] : null;
  const TrendIcon = trendInfo?.icon;

  return (
    <div
      className={cn(
        'rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-5 shadow-sm',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            {label}
          </p>
          <p className="text-2xl font-bold text-[var(--text-primary)]">
            {value}
          </p>
        </div>
        {Icon && (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-950/30">
            <Icon className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
          </div>
        )}
      </div>
      {trend && trendValue && TrendIcon && trendInfo && (
        <div className={cn('mt-3 flex items-center gap-1', trendInfo.colorClass)}>
          <TrendIcon className="h-4 w-4" aria-hidden="true" />
          <span className="text-sm font-medium">{trendValue}</span>
        </div>
      )}
    </div>
  );
}

export { StatCard };
