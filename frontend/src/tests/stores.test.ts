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

test('run results are appended to the conversation that started the run', async () => {
  setMockScenario('insufficient');
  const target = useConversationStore.getState().conversations[0];
  const id = useResearchStore.getState().startResearch({
    question: 'What is quantum computing?',
    mode: 'auto',
    conversationId: target.id,
  });
  await new Promise((resolve) => setTimeout(resolve, 1600));
  const run = useResearchStore.getState().runs.find((r) => r.id === id);
  expect(run?.result?.verdict).toBe('INSUFFICIENT');
  const conv = useConversationStore.getState().conversations.find((c) => c.id === target.id);
  expect(conv?.messages.length).toBeGreaterThan(2);
  expect(conv?.messages[conv.messages.length - 1]?.content).toMatch(/Insufficient evidence/);
}, 6000);
