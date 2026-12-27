import type { SourceRecord } from '../../types/research';

interface CitationProps {
  id: string;
  sources: SourceRecord[];
}

export function Citation({ id, sources }: CitationProps) {
  const source = sources.find((s) => s.id === id);
  if (!source) return <span>[{id}]</span>;
  return (
    <a href={`#source-${id}`} className="cite" title={source.title}>
      [{id}]
    </a>
  );
}
