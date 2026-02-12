'use client';

import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonBaseProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
};

type ButtonAsButton = ButtonBaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps> & {
    href?: never;
  };

type ButtonAsAnchor = ButtonBaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonBaseProps> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsAnchor;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-500 text-white hover:bg-brand-600 active:bg-brand-700 focus-visible:ring-brand-500 dark:bg-brand-600 dark:hover:bg-brand-500',
  secondary:
    'border border-[var(--border-primary)] bg-transparent text-[var(--text-primary)] hover:bg-gray-50 active:bg-gray-100 focus-visible:ring-brand-500 dark:hover:bg-gray-800 dark:active:bg-gray-700',
  ghost:
    'bg-transparent text-[var(--text-primary)] hover:bg-gray-100 active:bg-gray-200 focus-visible:ring-brand-500 dark:hover:bg-gray-800 dark:active:bg-gray-700',
  danger:
    'bg-danger text-white hover:bg-red-600 active:bg-red-700 focus-visible:ring-red-500 dark:bg-red-600 dark:hover:bg-red-500',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2.5',
};

const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  (props, ref) => {
    const {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      children,
      className,
      ...rest
    } = props;

    const classes = cn(
      'inline-flex items-center justify-center rounded-lg font-medium transition-colors duration-150',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
      'dark:focus-visible:ring-offset-[var(--bg-primary)]',
      'disabled:opacity-50 disabled:pointer-events-none',
      'select-none',
      variantStyles[variant],
      sizeStyles[size],
      loading && 'pointer-events-none opacity-75',
      className
    );

    if ('href' in rest && rest.href) {
      const { href, ...anchorProps } = rest as ButtonAsAnchor;
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          className={classes}
          aria-disabled={disabled || loading}
          {...anchorProps}
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {children}
        </a>
      );
    }

    const buttonProps = rest as Omit<ButtonAsButton, keyof ButtonBaseProps>;

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type={buttonProps.type ?? 'button'}
        disabled={disabled || loading}
        className={classes}
        {...buttonProps}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
