import { test, expect } from 'vitest';
import { mockResearchService } from '../services/mockResearchService';
import { setMockScenario } from '../mocks/researchFixtures';

test('network scenario emits start, stage and error', async () => {
  setMockScenario('network');
  const events: Array<{ kind: string; payload?: unknown }> = [];
  await expect(
    mockResearchService.request({ question: 'What is the network?', mode: 'auto', onEvent: (e) => events.push({ kind: e.kind }) }),
  ).rejects.toThrow(/Network interruption/);
  expect(events.map((e) => e.kind)).toContain('start');
  expect(events.map((e) => e.kind)).toContain('stage');
  expect(events.map((e) => e.kind)).toContain('error');
}, 10000);

test('reviewed scenario emits result with sources', async () => {
  setMockScenario('reviewed');
  const events: Array<{ kind: string; payload?: { verdict?: string } }> = [];
  await mockResearchService.request({
    question: 'Explain Reciprocal Rank Fusion',
    mode: 'auto',
    onEvent: (e) => events.push({ kind: e.kind, payload: e.kind === 'result' ? e.payload : undefined }),
  });
  const result = events.find((e) => e.kind === 'result');
  expect(result?.payload?.verdict).toBe('PASS');
}, 15000);
