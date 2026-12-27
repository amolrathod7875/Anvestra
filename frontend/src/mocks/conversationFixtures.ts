import type { Conversation } from '../types/conversation';

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    title: 'Reciprocal Rank Fusion',
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
    messages: [
      { role: 'user', content: 'Explain how Reciprocal Rank Fusion works.' },
      { role: 'assistant', content: 'Reciprocal Rank Fusion combines several ranked lists into one ranking [1].' },
    ],
  },
  {
    id: 'conv-2',
    title: 'Renewable energy sources',
    createdAt: Date.now() - 1000 * 60 * 60 * 26,
    messages: [
      { role: 'user', content: 'What are the applications of reinforcement learning?' },
      { role: 'assistant', content: 'Clarification needed: please specify the domain.' },
    ],
  },
];
