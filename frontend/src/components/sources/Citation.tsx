import type { SourceRecord } from '../../types/research';
import { citationHref } from '../../utils/sourceAnchor';
import { requestSourceHighlight } from '../../utils/sourceAnchor';

interface CitationProps {
  id: string;
  sources: SourceRecord[];
}

export function Citation({ id, sources }: CitationProps) {
  const source = sources.find((s) => s.id === id);
  if (!source) return <span>[{id}]</span>;
  return (
    <a
      href={citationHref('', id)}
      className="cite"
      title={source.title}
      onClick={(event) => {
        event.preventDefault();
        requestSourceHighlight(id);
      }}
    >
      [{id}]
    </a>
  );
}
