import { MessageSquare, Trash2 } from 'lucide-react';
import { useConversationStore } from '../../store/conversationStore';

interface ConversationItemProps {
  id: string;
}

export function ConversationItem({ id }: ConversationItemProps) {
  const conversations = useConversationStore((s) => s.conversations);
  const activeId = useConversationStore((s) => s.activeId);
  const deleteConversation = useConversationStore((s) => s.deleteConversation);
  const conversation = conversations.find((c) => c.id === id);
  if (!conversation) return null;
  return (
    <li className={`flex items-center gap-2 rounded-lg border border-border bg-surface p-3 ${id === activeId ? 'border-accent' : ''}`}>
      <MessageSquare size={16} className="shrink-0 text-secondary" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{conversation.title}</p>
        <p className="text-xs text-secondary">{conversation.messages.length} messages</p>
      </div>
      <button
        type="button"
        className="rounded p-1 text-secondary hover:bg-bg-secondary"
        aria-label={`Delete ${conversation.title}`}
        onClick={() => {
          if (window.confirm(`Delete conversation “${conversation.title}”?`)) deleteConversation(id);
        }}
      >
        <Trash2 size={14} />
      </button>
    </li>
  );
}
