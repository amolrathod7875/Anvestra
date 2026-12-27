import type { SourceRecord } from '../../types/research';
import { SourceCard } from './SourceCard';

interface SourcesPanelProps {
  sources: SourceRecord[];
  prefix?: string;
}

export function SourcesPanel({ sources, prefix }: SourcesPanelProps) {
  return (
    <section aria-label="Cited sources" className="rounded-lg border border-border bg-surface p-4">
      <h2 className="text-sm font-semibold text-ink">Cited sources</h2>
      <p className="mt-0.5 text-xs text-secondary">{sources.length} source{sources.length === 1 ? '' : 's'}</p>
      <div className="mt-3 flex flex-col gap-2">
        {sources.length === 0 && <p className="text-sm text-secondary">No cited sources.</p>}
        {sources.map((source) => (
          <SourceCard key={source.id} source={source} prefix={prefix} />
        ))}
      </div>
    </section>
  );
}
