import { Atom, BookOpen, LineChart, Telescope } from 'lucide-react';

const SUGGESTIONS: Array<{ category: string; title: string; description: string; icon: typeof Atom }> = [
  { category: 'Science & Technology', title: 'How does retrieval-augmented generation work?', description: 'Explain RAG with cited sources.', icon: Atom },
  { category: 'Current Affairs', title: 'Compare renewable energy technologies.', description: 'A balanced comparison.', icon: LineChart },
  { category: 'Learn Something New', title: 'Explain Reciprocal Rank Fusion.', description: 'A compact technical explainer.', icon: BookOpen },
  { category: 'Deep Research', title: 'Compare SQL and NoSQL databases.', description: 'A multi-round investigation.', icon: Telescope },
];

export function SearchSuggestions({ onSelect }: { onSelect: (question: string) => void }) {
  return (
    <div className="mt-10 w-full">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-secondary">Suggested research questions</p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {SUGGESTIONS.map(({ title, description, icon: Icon }) => (
          <button key={title} type="button" className="flex h-[68px] items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-left transition-colors hover:border-accent/50 hover:bg-bg-secondary" onClick={() => onSelect(title)}>
            <Icon size={18} className="mt-0.5 shrink-0 text-accent" />
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink">{title}</span>
              <span className="mt-0.5 block text-xs text-secondary">{description}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
