import { DEMO_EVIDENCE_NOTE, type DemoClaim } from '../../mocks/evidenceFixtures';
import { ClaimCard } from './ClaimCard';

interface EvidenceExplorerProps {
  claims?: DemoClaim[];
}

export function EvidenceExplorer({ claims }: EvidenceExplorerProps) {
  if (claims === undefined) {
    return (
      <div className="rounded-lg border border-dashed border-border p-4 text-sm text-secondary">
        Detailed claim evidence is unavailable for this result.
      </div>
    );
  }
  const supported = claims.filter((c) => c.status === 'supported').length;
  const unsupported = claims.filter((c) => c.status === 'unsupported').length;
  const unreviewed = claims.filter((c) => c.status === 'unreviewed').length;
  return (
    <section aria-label="Evidence Explorer" className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Evidence Explorer</h2>
        <span className="rounded bg-accent/10 px-1.5 py-0.5 text-xs font-medium text-accent">Demo fixtures</span>
      </div>
      <p className="mt-1 text-xs text-secondary">{DEMO_EVIDENCE_NOTE}</p>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded border border-border p-2">
          <p className="text-lg font-semibold text-ink">{supported}</p>
          <p className="text-xs text-secondary">Supported</p>
        </div>
        <div className="rounded border border-border p-2">
          <p className="text-lg font-semibold text-ink">{unsupported}</p>
          <p className="text-xs text-secondary">Unsupported</p>
        </div>
        <div className="rounded border border-border p-2">
          <p className="text-lg font-semibold text-ink">{unreviewed}</p>
          <p className="text-xs text-secondary">Unreviewed</p>
        </div>
      </div>
      <div className="mt-3 flex flex-col gap-2">
        {claims.map((claim) => (
          <ClaimCard key={claim.id} claim={claim} />
        ))}
      </div>
    </section>
  );
}
