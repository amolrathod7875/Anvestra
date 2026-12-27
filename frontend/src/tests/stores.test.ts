import { test, expect } from 'vitest';
import { useConversationStore } from '../store/conversationStore';
import { useResearchStore } from '../store/researchStore';
import { setMockScenario } from '../mocks/researchFixtures';

test('conversation create, rename and delete', () => {
  const id = useConversationStore.getState().createConversation('Test chat');
  const conv = useConversationStore.getState().conversations.find((c) => c.id === id);
  expect(conv?.title).toBe('Test chat');
  useConversationStore.getState().renameConversation(id, 'Renamed');
  expect(useConversationStore.getState().conversations.find((c) => c.id === id)?.title).toBe('Renamed');
  useConversationStore.getState().deleteConversation(id);
  expect(useConversationStore.getState().conversations.find((c) => c.id === id)).toBeUndefined();
});

test('research store scenario switching', () => {
  useResearchStore.getState().setScenario('partial');
  expect(useResearchStore.getState().scenario).toBe('partial');
  setMockScenario('partial');
});
