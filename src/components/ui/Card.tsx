import { cn } from '@/lib/utils/cn';

type CardPadding = 'sm' | 'md' | 'lg';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: CardPadding;
  hover?: boolean;
}

const paddingStyles: Record<CardPadding, string> = {
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-8',
};

function Card({ children, className, padding = 'md', hover = false }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] shadow-sm',
        paddingStyles[padding],
        hover &&
          'transition-shadow duration-150 hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
}

export { Card };
