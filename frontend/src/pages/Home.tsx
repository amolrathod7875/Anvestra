import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../components/common/Logo';
import { SearchComposer } from '../components/search/SearchComposer';
import { SearchSuggestions } from '../components/search/SearchSuggestions';
import { useResearchStore } from '../store/researchStore';
import { useConversationStore } from '../store/conversationStore';
import { usePreferencesStore } from '../store/preferencesStore';
import type { ResearchMode } from '../types/research';

export function Home() {
  const [question, setQuestion] = useState('');
  const [mode, setMode] = useState<ResearchMode>(() => usePreferencesStore.getState().defaultMode);
  const startResearch = useResearchStore((s) => s.startResearch);
  const navigate = useNavigate();
  const submit = (q?: string) => {
    const query = (q ?? question).trim();
    if (!query) return;
    startResearch({ question: query, mode });
    const convId = useConversationStore.getState().activeId;
    if (convId) navigate(`/research/${convId}`);
    setQuestion('');
  };
  return (
    <div className="mx-auto flex w-full max-w-[800px] flex-col items-center px-4 pt-8 pb-8 md:px-8 md:pt-12">
      <Logo size={56} />
      <h1 className="mt-6 text-center text-[40px] font-semibold tracking-tight md:text-[44px]">What will you discover today?</h1>
      <p className="mt-3 text-center text-[15px] text-secondary">Knowledge, backed by evidence.</p>
      <div className="mt-8 w-full">
        <SearchComposer
          value={question}
          onChange={setQuestion}
          onSubmit={() => submit()}
          mode={mode}
          onModeChange={setMode}
          placeholder="Ask anything..."
        />
      </div>
      <SearchSuggestions onSelect={(q) => setQuestion(q)} />
      <footer className="mt-8 w-full border-t border-border pt-4 text-center text-xs text-secondary">
        <p>Anvestra runs in demonstration mode. Research data is simulated locally; no backend is contacted.</p>
        <p>Search. Discover. Verify.</p>
      </footer>
    </div>
  );
}
