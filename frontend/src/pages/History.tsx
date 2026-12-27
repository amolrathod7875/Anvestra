import { ConversationList } from '../components/conversation/ConversationList';
import { ConversationItem } from '../components/conversation/ConversationItem';
import { useConversationStore } from '../store/conversationStore';

export function History() {
  const conversations = useConversationStore((s) => s.conversations);
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 md:px-8">
      <section>
        <h1 className="text-xl font-semibold text-ink">History</h1>
        <p className="mt-1 text-sm text-secondary">Conversations in this session.</p>
      </section>
      <section aria-label="Conversation list">
        <ConversationList />
      </section>
      {conversations.map((c) => (
        <ConversationItem key={c.id} id={c.id} />
      ))}
    </div>
  );
}
