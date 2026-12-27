import { Search } from 'lucide-react';

const SUGGESTIONS: Array<{ question: string; category: string }> = [
  { question: 'How does retrieval-augmented generation work?', category: 'Science & Technology' },
  { question: 'Explain Reciprocal Rank Fusion.', category: 'Information retrieval' },
  { question: 'Compare SQL and NoSQL databases.', category: 'Programming' },
  { question: 'What are the applications of reinforcement learning?', category: 'Science & Technology' },
  { question: 'How do transformer models work?', category: 'Machine learning' },
  { question: 'Compare renewable energy technologies.', category: 'Energy' },
];

export function SearchSuggestions({ onSelect }: { onSelect: (question: string) => void }) {
  return (
    <div className="mt-6">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-secondary">Suggested research questions</p>
      <div className="flex flex-col gap-2">
        {SUGGESTIONS.map((s) => (
          <button key={s.question} type="button" className="flex items-start justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-left text-sm text-ink transition-colors hover:bg-bg-secondary" onClick={() => onSelect(s.question)}>
            <span>
              <span className="block font-medium">{s.question}</span>
              <span className="block text-xs text-secondary">{s.category}</span>
            </span>
            <Search size={16} className="mt-0.5 shrink-0 text-secondary" />
          </button>
        ))}
      </div>
    </div>
  );
}
