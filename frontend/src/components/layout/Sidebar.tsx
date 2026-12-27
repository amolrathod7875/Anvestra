import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, Info, Plus, Settings, Trash2 } from 'lucide-react';
import { Logo } from '../common/Logo';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useConversationStore } from '../../store/conversationStore';
import { MOCK_SCENARIOS, type MockScenarioId } from '../../mocks/researchFixtures';
import { useResearchStore } from '../../store/researchStore';

function groupConversations(conversations: ReturnType<typeof useConversationStore.getState>['conversations']) {
  const now = Date.now();
  const groups: Array<{ label: string; items: typeof conversations }> = [
    { label: 'Today', items: [] },
    { label: 'Yesterday', items: [] },
    { label: 'Previous 7 Days', items: [] },
    { label: 'Older', items: [] },
  ];
  for (const c of conversations) {
    const age = now - c.createdAt;
    if (age < 86400000) groups[0].items.push(c);
    else if (age < 2 * 86400000) groups[1].items.push(c);
    else if (age < 7 * 86400000) groups[2].items.push(c);
    else groups[3].items.push(c);
  }
  return groups;
}

export function Sidebar({ onClose, open }: { onClose?: () => void; open?: boolean }) {
  const collapsed = usePreferencesStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = usePreferencesStore((s) => s.setSidebarCollapsed);
  const conversations = useConversationStore((s) => s.conversations);
  const activeId = useConversationStore((s) => s.activeId);
  const setActive = useConversationStore((s) => s.setActive);
  const deleteConversation = useConversationStore((s) => s.deleteConversation);
  const renameConversation = useConversationStore((s) => s.renameConversation);
  const scenario = useResearchStore((s) => s.scenario);
  const setScenario = useResearchStore((s) => s.setScenario);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  if (collapsed) {
    return (
      <aside className="hidden w-16 border-r border-border bg-surface md:block">
        <button type="button" className="m-3 grid h-10 w-10 place-items-center rounded-md border border-border" onClick={() => setSidebarCollapsed(false)} aria-label="Expand sidebar">
          <Compass size={18} />
        </button>
      </aside>
    );
  }
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col border-r border-border bg-surface p-4 transition-transform duration-200 md:static md:z-auto md:h-screen md:w-64 md:shrink-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
    >
      <div className="flex items-center gap-3">
        <Logo size={36} />
        <div className="min-w-0">
          <p className="font-semibold text-ink">Anvestra</p>
          <p className="text-xs text-secondary">Search. Discover. Verify.</p>
        </div>
        {onClose && (
          <button type="button" className="ml-auto rounded-md p-1 text-secondary hover:bg-bg-secondary" onClick={onClose} aria-label="Close menu">
            <Compass size={16} />
          </button>
        )}
      </div>
      <button type="button" className="mt-4 flex items-center justify-center gap-2 rounded-md bg-accent px-3 py-2 font-medium text-accent-ink hover:opacity-90" onClick={() => window.location.assign('/')}>
        <Plus size={16} /> New research
      </button>
      <nav className="mt-6 flex flex-col gap-1">
        <Link to="/" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-ink hover:bg-bg-secondary">
          <Home size={16} /> Home
        </Link>
        <Link to="/history" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-ink hover:bg-bg-secondary">
          <Compass size={16} /> History
        </Link>
        <Link to="/settings" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-ink hover:bg-bg-secondary">
          <Settings size={16} /> Settings
        </Link>
        <Link to="/about" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-ink hover:bg-bg-secondary">
          <Info size={16} /> About Anvestra
        </Link>
      </nav>
      <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-secondary">Search conversations</p>
      <div className="mt-2 flex-1 overflow-y-auto">
        {groupConversations(conversations).map((group) => (
          <div key={group.label} className="mb-3">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-wide text-secondary">{group.label}</p>
            {group.items.map((c) => (
              <div key={c.id} className={`group flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm ${c.id === activeId ? 'bg-bg-secondary' : 'text-ink hover:bg-bg-secondary'}`} onClick={() => setActive(c.id)}>
                {editingId === c.id ? (
                  <input
                    autoFocus
                    className="w-full rounded border border-border bg-elevated px-1 py-0.5 text-sm text-ink"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={() => {
                      renameConversation(c.id, draft.trim() || c.title);
                      setEditingId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        renameConversation(c.id, draft.trim() || c.title);
                        setEditingId(null);
                      }
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                  />
                ) : (
                  <>
                    <span className="min-w-0 flex-1 truncate">{c.title}</span>
                    <span className="flex gap-0.5 opacity-0 group-hover:opacity-100">
                      <button type="button" className="rounded p-0.5 hover:bg-surface" aria-label={`Rename ${c.title}`} onClick={(e) => { e.stopPropagation(); setEditingId(c.id); setDraft(c.title); }}>
                        <Settings size={13} />
                      </button>
                      <button type="button" className="rounded p-0.5 hover:bg-surface" aria-label={`Delete ${c.title}`} onClick={(e) => { e.stopPropagation(); if (window.confirm(`Delete conversation “${c.title}”?`)) deleteConversation(c.id); }}>
                        <Trash2 size={13} />
                      </button>
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-4 border-t border-border pt-3">
        <label className="block text-xs font-semibold uppercase tracking-wide text-secondary" htmlFor="mock-scenario">
          Demo scenario
        </label>
        <select
          id="mock-scenario"
          className="mt-1 w-full rounded border border-border bg-elevated px-2 py-1.5 text-sm text-ink"
          value={scenario}
          onChange={(e) => setScenario(e.target.value as MockScenarioId)}
        >
          {MOCK_SCENARIOS.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </div>
      <p className="mt-3 text-xs text-secondary">Local workspace · demo data only</p>
    </aside>
  );
}
