import { useState } from 'react';
import { Logo } from '../components/common/Logo';
import { SearchComposer } from '../components/search/SearchComposer';
import { ModeSelector } from '../components/search/ModeSelector';
import { SearchSuggestions } from '../components/search/SearchSuggestions';
import { RunView } from '../components/answer/RunView';
import { useResearchStore } from '../store/researchStore';
import { usePreferencesStore } from '../store/preferencesStore';
import type { ResearchMode } from '../types/research';

export function Home() {
  const [question, setQuestion] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [mode, setMode] = useState<ResearchMode>(() => usePreferencesStore.getState().defaultMode);
  const runs = useResearchStore((s) => s.runs);
  const startResearch = useResearchStore((s) => s.startResearch);
  const submit = (q?: string) => {
    const query = (q ?? question).trim();
    if (!query) return;
    startResearch({ question: query, mode });
    setQuestion('');
  };
  const lastRun = runs[runs.length - 1] ?? null;
  const activeRun = runs.find((r) => r.running) ?? null;
  const cancelRun = useResearchStore((s) => s.cancelRun);
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-4 pt-16 pb-24 md:px-8">
      <Logo size={56} />
      <h1 className="mt-6 text-center text-4xl font-semibold tracking-tight md:text-5xl">What will you discover today?</h1>
      <p className="mt-3 text-center text-secondary">Explore the web. Understand the world.</p>
      <div className="mt-8 w-full max-w-2xl">
        <SearchComposer
          value={question}
          onChange={setQuestion}
          onSubmit={() => submit()}
          placeholder="Ask anything about a topic…"
          running={!!activeRun}
          onStop={activeRun ? () => cancelRun(activeRun.id) : undefined}
        />
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <ModeSelector value={mode} onChange={setMode} />
        </div>
      </div>
      <SearchSuggestions onSelect={(q) => setQuestion(q)} />
      {lastRun && (
        <div className="mt-12 w-full text-left">
          <RunView run={lastRun} />
        </div>
      )}
      {lastRun && (
        <div className="mt-8 w-full">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-secondary">Ask a follow-up question</p>
          <SearchComposer
            value={followUp}
            onChange={setFollowUp}
            onSubmit={() => { const q = followUp.trim(); if (q) { startResearch({ question: q, mode }); setFollowUp(''); } }}
            placeholder="Ask a follow-up question…"
            running={!!activeRun}
            onStop={activeRun ? () => cancelRun(activeRun.id) : undefined}
          />
        </div>
      )}
      <footer className="mt-16 w-full border-t border-border pt-6 text-center text-xs text-secondary">
        <p>Anvestra runs in demonstration mode. Research data is simulated locally; no backend is contacted.</p>
        <p>Tagline: Search. Discover. Verify.</p>
      </footer>
    </div>
  );
}
