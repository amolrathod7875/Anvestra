import { useConversationStore } from '../../store/conversationStore';

export function ConversationList() {
  const conversations = useConversationStore((s) => s.conversations);
  const activeId = useConversationStore((s) => s.activeId);
  const setActive = useConversationStore((s) => s.setActive);
  if (conversations.length === 0) {
    return <p className="text-sm text-secondary">No conversations yet.</p>;
  }
  return (
    <ul className="flex flex-col gap-1">
      {conversations.map((c) => (
        <li key={c.id}>
          <button
            type="button"
            onClick={() => setActive(c.id)}
            className={`w-full rounded-md px-3 py-2 text-left text-sm ${c.id === activeId ? 'bg-bg-secondary font-medium' : 'text-ink hover:bg-bg-secondary'}`}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="truncate">{c.title}</span>
              <span className="shrink-0 text-xs text-secondary">{c.messages.length}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
