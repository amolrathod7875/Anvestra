import { create } from 'zustand';
import { createResearchService } from '../services/researchService';
import { useConversationStore } from './conversationStore';
import type { ResearchMode, ResearchResult } from '../types/research';
import type { ResearchStreamEvent } from '../types/events';
import { setMockScenario, type MockScenarioId } from '../mocks/researchFixtures';

export interface ResearchRun {
  id: string;
  question: string;
  mode: ResearchMode;
  events: ResearchStreamEvent[];
  running: boolean;
  result?: ResearchResult;
  error?: string;
  cancelled: boolean;
  conversationId: string;
  controller?: AbortController;
}

interface ResearchState {
  runs: ResearchRun[];
  activeRunId: string | null;
  scenario: MockScenarioId;
  startResearch: (input: { question: string; mode: ResearchMode; conversationId?: string }) => string;
  updateRun: (id: string, updater: (run: ResearchRun) => ResearchRun) => void;
  cancelRun: (id: string) => void;
  setActiveRun: (id: string | null) => void;
  setScenario: (id: MockScenarioId) => void;
}

function resultMessage(payload: ResearchResult): string {
  if (payload.verdict === 'CLARIFY') return payload.answer || 'Clarification needed.';
  if (payload.verified && (payload.verdict === 'PASS' || payload.verdict === 'PARTIAL')) return payload.answer;
  if (payload.verdict === 'INSUFFICIENT') return 'Insufficient evidence: no supported claims were found.';
  if (payload.verdict === 'ERROR') return 'Research failed: ' + (payload.issues[0] || 'The research request could not complete.');
  return payload.answer || 'Research could not produce an answer.';
}

const truncateTitle = (question: string) => (question.length > 48 ? question.slice(0, 47) + '…' : question);

export const useResearchStore = create<ResearchState>()((set, get) => ({
  runs: [],
  activeRunId: null,
  scenario: 'default',
  setScenario: (id) => {
    set({ scenario: id });
    setMockScenario(id);
  },
  startResearch: ({ question, mode, conversationId: targetConversationId }) => {
    const id = `run-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const run: ResearchRun = { id, question, mode, events: [], running: true, cancelled: false, conversationId: '' };
    set((state) => ({ runs: [...state.runs, run], activeRunId: id }));
    const conversationStore = useConversationStore.getState();
    let convId = targetConversationId ?? null;
    if (!convId) {
      if (!conversationStore.activeId) {
        conversationStore.createConversation(truncateTitle(question));
      }
      convId = conversationStore.activeId ?? null;
    }
    if (convId) {
      useConversationStore.getState().appendMessage(convId, { role: 'user', content: question });
    }
    const runWithConversation: ResearchRun = { ...run, conversationId: convId ?? '' };
    set((state) => ({ runs: state.runs.map((r) => (r.id === id ? runWithConversation : r)) }));
    const service = createResearchService();
    const controller = new AbortController();
    const withController: ResearchRun = { ...runWithConversation, controller };
    set((state) => ({ runs: state.runs.map((r) => (r.id === id ? withController : r)) }));
    service
      .request({
        question,
        mode,
        signal: controller.signal,
        onEvent: (event) => {
          set((state) => ({
            runs: state.runs.map((r) => {
              if (r.id !== id) return r;
              if (event.kind === 'stage') return { ...r, events: [...r.events, event] };
              if (event.kind === 'result') return { ...r, events: [...r.events, event], result: event.payload, running: false };
              if (event.kind === 'error') return { ...r, events: [...r.events, event], error: event.payload.message, running: false };
              return r;
            }),
          }));
          if (event.kind === 'result') {
            const conversation = useConversationStore.getState();
            if (runWithConversation.conversationId) {
              conversation.appendMessage(runWithConversation.conversationId, { role: 'assistant', content: resultMessage(event.payload) });
            }
          }
          if (event.kind === 'error') {
            const conversation = useConversationStore.getState();
            if (runWithConversation.conversationId) {
              conversation.appendMessage(runWithConversation.conversationId, { role: 'assistant', content: event.payload.message });
            }
          }
        },
      })
      .catch((error: unknown) => {
        const aborted = error instanceof DOMException && error.name === 'AbortError';
        set((state) => ({
          runs: state.runs.map((r) =>
            r.id === id
              ? { ...r, running: false, cancelled: r.cancelled || aborted, error: aborted ? 'Research stopped.' : (error instanceof Error ? error.message : 'Research failed.') }
              : r,
          ),
        }));
      });
    return id;
  },
  updateRun: (id, updater) => {
    set((state) => ({ runs: state.runs.map((r) => (r.id === id ? updater(r) : r)) }));
  },
  cancelRun: (id) => {
    const run = get().runs.find((r) => r.id === id);
    if (run?.controller) run.controller.abort();
    set((state) => ({ runs: state.runs.map((r) => (r.id === id ? { ...r, cancelled: true } : r)) }));
  },
  setActiveRun: (id) => set({ activeRunId: id }),
}));
