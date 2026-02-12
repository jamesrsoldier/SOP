'use client';

import { useState, useCallback } from 'react';
import { AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Modal } from './Modal';
import { Button } from './Button';

type ConfirmVariant = 'danger' | 'warning' | 'info';

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
}

const variantConfig: Record<
  ConfirmVariant,
  {
    icon: typeof AlertTriangle;
    iconClass: string;
    bgClass: string;
    buttonVariant: 'danger' | 'primary';
  }
> = {
  danger: {
    icon: AlertCircle,
    iconClass: 'text-red-500',
    bgClass: 'bg-red-100 dark:bg-red-900/30',
    buttonVariant: 'danger',
  },
  warning: {
    icon: AlertTriangle,
    iconClass: 'text-amber-500',
    bgClass: 'bg-amber-100 dark:bg-amber-900/30',
    buttonVariant: 'primary',
  },
  info: {
    icon: Info,
    iconClass: 'text-blue-500',
    bgClass: 'bg-blue-100 dark:bg-blue-900/30',
    buttonVariant: 'primary',
  },
};

function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'info',
}: ConfirmDialogProps) {
  const [loading, setLoading] = useState(false);
  const config = variantConfig[variant];
  const Icon = config.icon;

  const handleConfirm = useCallback(async () => {
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } catch {
      // Let the caller handle the error
    } finally {
      setLoading(false);
    }
  }, [onConfirm, onClose]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="flex gap-4">
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
            config.bgClass
          )}
        >
          <Icon className={cn('h-5 w-5', config.iconClass)} aria-hidden="true" />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            {title}
          </h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{message}</p>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          {cancelText}
        </Button>
        <Button
          variant={config.buttonVariant}
          onClick={handleConfirm}
          loading={loading}
        >
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
}

export { ConfirmDialog };
