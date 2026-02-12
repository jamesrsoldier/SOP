import { Layout } from 'lucide-react';

export default function TemplatesPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Document Templates
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Customize SOP document appearance
        </p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-primary)] bg-[var(--bg-primary)] px-6 py-16">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-950/50">
          <Layout className="h-8 w-8 text-brand-600 dark:text-brand-400" />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">
          Templates coming soon
        </h3>
        <p className="max-w-sm text-center text-sm text-[var(--text-secondary)]">
          Document template customization will be available in Phase 5 with the export system.
        </p>
      </div>
    </div>
  );
}
