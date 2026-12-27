import { useEffect, useState } from 'react';
import { FileText, Lightbulb } from 'lucide-react';
import type { ResearchRun } from '../../store/researchStore';
import { SourceCard } from '../sources/SourceCard';
import { EvidenceExplorer } from '../verification/EvidenceExplorer';
import { DEMO_CLAIMS } from '../../mocks/evidenceFixtures';
import { onSourceHighlight, sourceAnchorId } from '../../utils/sourceAnchor';

type Tab = 'sources' | 'evidence';

export function ResultPanel({ run }: { run: ResearchRun }) {
  const result = run.result;
  const [tab, setTab] = useState<Tab>('sources');
  const [activeSourceId, setActiveSourceId] = useState<string | null>(null);
  useEffect(() => {
    return onSourceHighlight((id) => {
      setActiveSourceId(id);
      if (result) {
        document.getElementById(sourceAnchorId(`run-${run.id}`, id))?.scrollIntoView({ block: 'center' });
      }
    });
  }, [result, run.id]);
  if (!result) return null;
  const prefix = `run-${run.id}`;
  const claims = result.demoScenario === 'reviewed' || result.demoScenario === 'partial' ? DEMO_CLAIMS : undefined;
  return (
    <aside className="flex w-full max-w-[340px] flex-col border-t border-border bg-surface/60 lg:border-t-0" aria-label="Result details">
      <div className="flex border-b border-border">
        <button type="button" role="tab" aria-selected={tab === 'sources'} className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-medium ${tab === 'sources' ? 'text-accent' : 'text-secondary'}`} onClick={() => setTab('sources')}>
          <FileText size={14} /> Sources
        </button>
        <button type="button" role="tab" aria-selected={tab === 'evidence'} className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-medium ${tab === 'evidence' ? 'text-accent' : 'text-secondary'}`} onClick={() => setTab('evidence')}>
          <Lightbulb size={14} /> Evidence
        </button>
        <button type="button" className="px-3 py-2.5 text-sm text-secondary" onClick={() => setTab('sources')} aria-label="Close details">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {tab === 'sources' ? (
          <div className="flex flex-col gap-2">
            {result.sources.length === 0 && <p className="text-sm text-secondary">No cited sources.</p>}
            {result.sources.map((source) => (
              <SourceCard key={source.id} source={source} prefix={prefix} active={activeSourceId === source.id} />
            ))}
          </div>
        ) : (
          <EvidenceExplorer claims={claims} />
        )}
      </div>
    </aside>
  );
}
