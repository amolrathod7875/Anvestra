import { ExternalLink } from 'lucide-react';
import type { SourceRecord } from '../../types/research';
import { safeUrl } from '../../utils/safeUrl';

export function SourceCard({ source }: { source: SourceRecord }) {
  const url = safeUrl(source.url);
  let hostname: string | null = null;
  if (url) {
    try {
      hostname = new URL(url).hostname;
    } catch {
      hostname = null;
    }
  }
  return (
    <article id={`source-${source.id}`} className="rounded-lg border border-border bg-surface p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{source.title || source.url}</p>
          <p className="mt-0.5 text-xs text-secondary">{hostname ?? 'Unsafe URL'}</p>
        </div>
        {url && (
          <a href={url} target="_blank" rel="noopener noreferrer" className="rounded p-1 text-secondary hover:bg-bg-secondary" aria-label={`Open ${source.title || source.url}`}>
            <ExternalLink size={14} />
          </a>
        )}
      </div>
      {url && <p className="mt-2 truncate font-mono text-xs text-secondary">{url}</p>}
      {source.description && <p className="mt-2 text-sm text-secondary">{source.description}</p>}
    </article>
  );
}
