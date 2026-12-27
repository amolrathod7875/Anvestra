import type { DemoClaim } from '../../mocks/evidenceFixtures';

const STATUS_META: Record<DemoClaim['status'], { label: string; className: string }> = {
  supported: { label: 'Supported', className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300' },
  unsupported: { label: 'Unsupported', className: 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300' },
  unreviewed: { label: 'Unreviewed', className: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
};

export function ClaimCard({ claim }: { claim: DemoClaim }) {
  const meta = STATUS_META[claim.status];
  return (
    <article className="rounded-lg border border-border bg-surface p-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-ink">{claim.text}</p>
        <span className={`shrink-0 rounded px-1.5 py-0.5 text-xs font-medium ${meta.className}`}>{meta.label}</span>
      </div>
      {claim.sourceIds.length > 0 && (
        <p className="mt-2 text-xs text-secondary">Sources: {claim.sourceIds.join(', ')}</p>
      )}
      {claim.evidence && (
        <blockquote className="mt-2 border-l-2 border-border pl-2 text-sm text-secondary">{claim.evidence}</blockquote>
      )}
    </article>
  );
}
