'use client';

import { useEffect, useState, useCallback } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastData {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

export interface ToastProps {
  toast: ToastData;
  onDismiss: (id: string) => void;
}

const toastConfig: Record<
  ToastType,
  { icon: typeof CheckCircle; iconClass: string; borderClass: string }
> = {
  success: {
    icon: CheckCircle,
    iconClass: 'text-green-500',
    borderClass: 'border-l-green-500',
  },
  error: {
    icon: XCircle,
    iconClass: 'text-red-500',
    borderClass: 'border-l-red-500',
  },
  warning: {
    icon: AlertTriangle,
    iconClass: 'text-amber-500',
    borderClass: 'border-l-amber-500',
  },
  info: {
    icon: Info,
    iconClass: 'text-blue-500',
    borderClass: 'border-l-blue-500',
  },
};

function Toast({ toast, onDismiss }: ToastProps) {
  const { id, type, message, duration = 5000 } = toast;
  const [progress, setProgress] = useState(100);
  const [isExiting, setIsExiting] = useState(false);
  const config = toastConfig[type];
  const Icon = config.icon;

  const dismiss = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => onDismiss(id), 150);
  }, [id, onDismiss]);

  useEffect(() => {
    if (duration <= 0) return;

    const interval = 50;
    const step = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev - step;
        if (next <= 0) {
          clearInterval(timer);
          dismiss();
          return 0;
        }
        return next;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [duration, dismiss]);

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        'relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-lg border border-l-4 bg-[var(--bg-primary)] p-4 shadow-lg',
        config.borderClass,
        'border-[var(--border-primary)]',
        'motion-safe:transition-all motion-safe:duration-150',
        isExiting ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'
      )}
    >
      <Icon
        className={cn('mt-0.5 h-5 w-5 shrink-0', config.iconClass)}
        aria-hidden="true"
      />
      <p className="flex-1 text-sm text-[var(--text-primary)]">{message}</p>
      <button
        type="button"
        onClick={dismiss}
        className="shrink-0 rounded p-0.5 text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-primary)]"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>

      {/* Progress bar */}
      {duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-200 dark:bg-gray-700">
          <div
            className={cn(
              'h-full transition-none',
              type === 'success' && 'bg-green-500',
              type === 'error' && 'bg-red-500',
              type === 'warning' && 'bg-amber-500',
              type === 'info' && 'bg-blue-500'
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}

export { Toast };
