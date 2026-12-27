import { create } from 'zustand';
import { INITIAL_CONVERSATIONS } from '../mocks/conversationFixtures';
import type { Conversation, Message } from '../types/conversation';

interface ConversationState {
  conversations: Conversation[];
  activeId: string | null;
  createConversation: (title?: string) => string;
  setActive: (id: string | null) => void;
  renameConversation: (id: string, title: string) => void;
  deleteConversation: (id: string) => void;
  appendMessage: (id: string, message: Message) => void;
}

export const useConversationStore = create<ConversationState>()((set) => ({
  conversations: INITIAL_CONVERSATIONS,
  activeId: INITIAL_CONVERSATIONS[0]?.id ?? null,
  createConversation: (title) => {
    const id = `conv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const conversation: Conversation = {
      id,
      title: title?.trim() || 'New conversation',
      messages: [],
      createdAt: Date.now(),
    };
    set((state) => ({ conversations: [conversation, ...state.conversations], activeId: id }));
    return id;
  },
  setActive: (id) => set({ activeId: id }),
  renameConversation: (id, title) =>
    set((state) => ({
      conversations: state.conversations.map((c) => (c.id === id ? { ...c, title } : c)),
    })),
  deleteConversation: (id) =>
    set((state) => ({
      conversations: state.conversations.filter((c) => c.id !== id),
      activeId: state.activeId === id ? null : state.activeId,
    })),
  appendMessage: (id, message) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, messages: [...c.messages, message] } : c,
      ),
    })),
}));
