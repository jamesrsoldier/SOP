import { Badge } from '@/components/ui/Badge';
import type { SOPStatus } from '@/types/database';

const statusConfig: Record<SOPStatus, { label: string; variant: 'default' | 'success' | 'warning' | 'info' }> = {
  draft: { label: 'Draft', variant: 'default' },
  review: { label: 'In Review', variant: 'warning' },
  published: { label: 'Published', variant: 'success' },
  archived: { label: 'Archived', variant: 'info' },
};

interface SOPStatusBadgeProps {
  status: SOPStatus;
  size?: 'sm' | 'md';
}

function SOPStatusBadge({ status, size = 'sm' }: SOPStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} size={size}>
      {config.label}
    </Badge>
  );
}

export { SOPStatusBadge };
