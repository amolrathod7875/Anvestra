import { useConversationStore } from '../../store/conversationStore';

interface ConversationThreadProps {
  conversationId?: string;
}

export function ConversationThread({ conversationId }: ConversationThreadProps) {
  const activeId = useConversationStore((s) => s.activeId);
  const conversations = useConversationStore((s) => s.conversations);
  const conversation = conversations.find((c) => c.id === (conversationId ?? activeId));
  if (!conversation || conversation.messages.length === 0) {
    return <p className="text-sm text-secondary">No messages yet.</p>;
  }
  return (
    <div className="flex flex-col gap-4">
      {conversation.messages.map((message, index) => (
        <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
          <div
            className={`max-w-[85%] rounded-lg px-4 py-2 text-sm whitespace-pre-wrap ${
              message.role === 'user' ? 'bg-accent text-accent-ink' : 'bg-surface text-ink'
            }`}
          >
            {message.content}
          </div>
        </div>
      ))}
    </div>
  );
}
