import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ConversationThread } from '../components/conversation/ConversationThread';
import { RunView } from '../components/answer/RunView';
import { ResultPanel } from '../components/answer/ResultPanel';
import { SearchComposer } from '../components/search/SearchComposer';
import { useResearchStore } from '../store/researchStore';
import { usePreferencesStore } from '../store/preferencesStore';
import type { ResearchMode } from '../types/research';

export function Research() {
  const params = useParams<{ conversationId: string }>();
  const conversationId = params.conversationId ?? null;
  const runs = useResearchStore((s) => s.runs);
  const startResearch = useResearchStore((s) => s.startResearch);
  const cancelRun = useResearchStore((s) => s.cancelRun);
  const defaultMode = usePreferencesStore((s) => s.defaultMode);
  const [mode, setMode] = useState<ResearchMode>(defaultMode);
  const [question, setQuestion] = useState('');
  const [panelOpen, setPanelOpen] = useState(true);
  const targetRuns = conversationId ? runs.filter((r) => r.conversationId === conversationId) : runs;
  const activeRun = targetRuns.find((r) => r.running) ?? null;
  const lastResultRun = [...targetRuns].reverse().find((r) => r.result) ?? null;
  const submit = (q?: string) => {
    const query = (q ?? question).trim();
    if (!query || !conversationId) return;
    startResearch({ question: query, mode, conversationId });
    setQuestion('');
  };
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-8 md:flex-row md:gap-6 md:px-8">
      <div className="min-w-0 flex-1">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold text-ink">Conversation</p>
          <button type="button" className="rounded-md border border-border px-2 py-1 text-xs text-secondary" onClick={() => setPanelOpen((v) => !v)} aria-expanded={panelOpen}>
            {panelOpen ? 'Hide details' : 'Show details'}
          </button>
        </div>
        <section aria-label="Conversation">
          <ConversationThread conversationId={conversationId ?? undefined} />
        </section>
        {targetRuns.map((run) => (
          <section key={run.id} aria-label={`Run: ${run.question}`}>
            <RunView run={run} />
          </section>
        ))}
        <div className="mt-8">
          <SearchComposer
            value={question}
            onChange={setQuestion}
            onSubmit={() => submit()}
            mode={mode}
            onModeChange={setMode}
            placeholder="Ask a follow-up question..."
            running={!!activeRun}
            onStop={activeRun ? () => cancelRun(activeRun.id) : undefined}
          />
        </div>
      </div>
      {panelOpen && lastResultRun && lastResultRun.result && (
        <div className="w-full max-w-[340px] lg:w-[340px] lg:shrink-0">
          <ResultPanel run={lastResultRun} />
        </div>
      )}
    </div>
  );
}
