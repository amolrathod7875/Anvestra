import { detectScenario, getMockScenario, MOCK_SCENARIO_CONFIGS, type MockScenarioConfig } from '../mocks/researchFixtures';
import type { ResearchService, ResearchRequestInput } from './researchService';
import type { ResearchStreamEvent } from '../types/events';

function abortError(): Error {
  return new DOMException('Aborted', 'AbortError');
}

function sleep(ms: number, signal: AbortSignal | undefined): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(abortError());
    }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export const mockResearchService: ResearchService = {
  async request(input: ResearchRequestInput): Promise<void> {
    const { question, mode, signal, onEvent } = input;
    const emit = (event: ResearchStreamEvent) => onEvent?.(event);
    const selected = getMockScenario() === 'default' ? detectScenario(question, mode) : getMockScenario();
    const config: MockScenarioConfig | undefined = MOCK_SCENARIO_CONFIGS.find((c) => c.id === selected);
    if (!config) throw new Error(`Unknown mock scenario: ${selected}`);
    emit({ kind: 'start', mode });
    for (const step of config.steps()) {
      if (signal?.aborted) throw abortError();
      if (step.kind === 'stage') {
        emit({ kind: 'stage', payload: { stage: step.stage, status: 'running' } });
        try {
          await sleep(step.delay ?? 450, signal);
        } catch (error) {
          emit({ kind: 'stage', payload: { stage: step.stage, status: 'cancelled' } });
          throw error;
        }
        if (signal?.aborted) {
          emit({ kind: 'stage', payload: { stage: step.stage, status: 'cancelled' } });
          throw abortError();
        }
        emit({
          kind: 'stage',
          payload: {
            stage: step.stage,
            status: step.status,
            elapsed: step.elapsed ?? (step.delay ?? 450) / 1000,
            round: step.round,
          },
        });
      } else if (step.kind === 'error') {
        emit({ kind: 'error', payload: { message: step.message } });
        throw new Error(step.message);
      } else if (step.kind === 'result') {
        emit({ kind: 'result', payload: step.payload });
        return;
      }
    }
  },
};
