import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Home, Info, MoreHorizontal, Plus, Settings } from 'lucide-react';
import { Logo } from '../common/Logo';
import { usePreferencesStore } from '../../store/preferencesStore';
import { useConversationStore } from '../../store/conversationStore';
import type { Conversation } from '../../types/conversation';

function groupConversations(conversations: Conversation[]) {
  const now = Date.now();
  const groups: Array<{ label: string; items: Conversation[] }> = [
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
  return groups.filter((g) => g.items.length > 0);
}

export function Sidebar({ onClose, open }: { onClose?: () => void; open?: boolean }) {
  const collapsed = usePreferencesStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = usePreferencesStore((s) => s.setSidebarCollapsed);
  const conversations = useConversationStore((s) => s.conversations);
  const activeId = useConversationStore((s) => s.activeId);
  const setActive = useConversationStore((s) => s.setActive);
  const deleteConversation = useConversationStore((s) => s.deleteConversation);
  const renameConversation = useConversationStore((s) => s.renameConversation);
  const navigate = useNavigate();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [menuId, setMenuId] = useState<string | null>(null);

  if (collapsed) {
    return (
      <aside className="hidden w-16 shrink-0 border-r border-border bg-surface md:block">
        <button type="button" className="m-3 grid h-10 w-10 place-items-center rounded-md border border-border" onClick={() => setSidebarCollapsed(false)} aria-label="Expand sidebar">
          <Compass size={18} />
        </button>
      </aside>
    );
  }
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col border-r border-border bg-surface p-4 transition-transform duration-200 md:static md:z-auto md:h-screen md:w-64 md:shrink-0 ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
    >
      <div className="flex items-center gap-3">
        <Logo size={36} />
        <div className="min-w-0">
          <p className="text-sm font-semibold tracking-tight text-ink">anvestra</p>
          <p className="text-xs text-secondary">Search. Discover. Verify.</p>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className="rounded-md p-1.5 text-secondary hover:bg-bg-secondary" onClick={() => setSidebarCollapsed(true)} aria-label="Collapse sidebar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
          </button>
          {onClose && (
            <button type="button" className="rounded-md p-1.5 text-secondary hover:bg-bg-secondary" onClick={onClose} aria-label="Close menu">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          )}
        </div>
      </div>
      <button type="button" className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2.5 text-sm font-medium text-accent-ink hover:opacity-90" onClick={() => navigate('/')}>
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
          <div key={group.label} className="mb-4">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wide text-secondary">{group.label}</p>
            {group.items.map((c) => (
              <div key={c.id} className={`relative cursor-pointer rounded-md px-2 py-1.5 text-sm ${c.id === activeId ? 'bg-bg-secondary' : 'text-ink hover:bg-bg-secondary'}`} onClick={() => { setActive(c.id); navigate(`/research/${c.id}`); }}>
                {editingId === c.id ? (
                  <input
                    autoFocus
                    className="w-full rounded border border-border bg-elevated px-1 py-0.5 text-sm text-ink"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={() => { renameConversation(c.id, draft.trim() || c.title); setEditingId(null); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') { renameConversation(c.id, draft.trim() || c.title); setEditingId(null); }
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                  />
                ) : (
                  <>
                    <span className="min-w-0 flex-1 truncate">{c.title}</span>
                    <span className="relative">
                      <button type="button" className="rounded p-1 text-secondary hover:bg-surface" aria-label={`Options for ${c.title}`} onClick={(e) => { e.stopPropagation(); setMenuId(menuId === c.id ? null : c.id); }}>
                        <MoreHorizontal size={14} />
                      </button>
                      {menuId === c.id && (
                        <span className="absolute right-0 z-50 mt-1 w-32 rounded-md border border-border bg-elevated p-1 shadow-md" onClick={(e) => e.stopPropagation()}>
                          <button type="button" className="block w-full rounded px-2 py-1.5 text-left text-sm text-ink hover:bg-bg-secondary" onClick={() => { setEditingId(c.id); setDraft(c.title); setMenuId(null); }}>Rename</button>
                          <button type="button" className="block w-full rounded px-2 py-1.5 text-left text-sm text-red-600 hover:bg-bg-secondary" onClick={() => { if (window.confirm(`Delete conversation “${c.title}”?`)) deleteConversation(c.id); setMenuId(null); }}>Delete</button>
                        </span>
                      )}
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-col gap-1 border-t border-border pt-3">
        <Link to="/settings" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-ink hover:bg-bg-secondary">
          <Settings size={16} /> Settings
        </Link>
        <Link to="/about" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-ink hover:bg-bg-secondary">
          <Info size={16} /> About Anvestra
        </Link>
        <p className="px-3 text-[11px] text-secondary">Local workspace · demo data only</p>
      </div>
    </aside>
  );
}
