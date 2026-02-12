'use client';

import Link from 'next/link';
import { Clock, GitBranch } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { SOPStatusBadge } from './SOPStatusBadge';
import type { SOP, Department } from '@/types/database';

interface SOPCardProps {
  sop: SOP;
  department?: Department | null;
}

function SOPCard({ sop, department }: SOPCardProps) {
  const formattedDate = new Date(sop.updated_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <Link href={`/sops/${sop.id}`} className="block">
      <Card hover={true}>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[var(--text-primary)] font-medium text-sm truncate">
            {sop.title}
          </h3>
          <SOPStatusBadge status={sop.status} />
        </div>

        {sop.document_id && (
          <p className="text-xs text-[var(--text-tertiary)] mt-1">
            {sop.document_id}
          </p>
        )}

        <div className="flex flex-wrap gap-2 text-xs text-[var(--text-tertiary)] mt-3">
          {department && (
            <span className="inline-flex items-center gap-1">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: department.color }}
              />
              {department.name}
            </span>
          )}

          <span className="inline-flex items-center gap-1">
            <GitBranch className="h-3 w-3" />
            v{sop.version}
          </span>

          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formattedDate}
          </span>
        </div>
      </Card>
    </Link>
  );
}

export { SOPCard };
