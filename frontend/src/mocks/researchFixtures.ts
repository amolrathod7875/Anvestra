import type { ResearchMode, ResearchResult, SourceRecord } from '../types/research';

export type MockScenarioId = 'default' | 'reviewed' | 'partial' | 'insufficient' | 'clarify' | 'quota' | 'network' | 'deep';

export interface MockScenario {
  id: MockScenarioId;
  label: string;
}

export const MOCK_SCENARIOS: MockScenario[] = [
  { id: 'default', label: 'Auto (detect from question)' },
  { id: 'reviewed', label: 'Reviewed answer' },
  { id: 'partial', label: 'Partial answer' },
  { id: 'insufficient', label: 'Insufficient evidence' },
  { id: 'clarify', label: 'Clarification request' },
  { id: 'quota', label: 'Provider quota error' },
  { id: 'network', label: 'Network interruption' },
  { id: 'deep', label: 'Deep research (repeated stages)' },
];

export type MockStep =
  | { kind: 'stage'; stage: string; status: 'completed' | 'failed'; delay?: number; elapsed?: number; round?: number }
  | { kind: 'error'; message: string }
  | { kind: 'result'; payload: ResearchResult };

export interface MockScenarioConfig extends MockScenario {
  match: (question: string, mode: ResearchMode) => boolean;
  steps: () => MockStep[];
}

export const STAGE_ORDER = ['Planning', 'DDGS search', 'Crawling', 'Evidence ranking', 'Generation', 'Verification'] as const;

const sources = (items: Array<[string, string, string]>): SourceRecord[] =>
  items.map(([id, title, url]) => ({ id, title, url }));

export const RESULTS: Record<string, ResearchResult> = {
  reviewed: {
    answer: '## How Reciprocal Rank Fusion works\n\nReciprocal Rank Fusion (RRF) combines several ranked search results into one ranking by summing per-list rank scores [1].\n\n1. Each list is scored by reciprocal rank.\n2. Scores are summed across lists.\n3. Results are ordered by total score.\n\n$$ S = \\sum_i \\frac{1}{60 \\cdot rank_i + b} $$\n\n> Fusion improves ranking, not factual accuracy.\n\n```python\n# RRF score for a single list\nscore = 1.0 / (60 * rank + b)\n```\n\n| List | Results |\n| --- | --- |\\n| Web | 3 |\\n| News | 2 |',
    verdict: 'PASS',
    verified: true,
    sources: sources([
      ['1', 'Reciprocal Rank Fusion explained', 'https://example.com/rrf'],
      ['2', 'Learning to rank', 'https://example.com/lr'],
    ]),
    timings: { Planning: 0.2, 'DDGS search': 0.6, Crawling: 0.8, 'Evidence ranking': 0.4, Generation: 0.5, Verification: 0.4 },
    elapsed: 3.1,
    rounds: 1,
    logical_llm_calls: 2,
    websites_found: 2,
    websites_crawled: 2,
    selected_mode: null,
    issues: [],
    recovery_error: '',
  },
  partial: {
    answer: '## Renewable energy\n\nSolar and wind are growing, but storage remains the key gap. Some claims could not be verified against the sources [1].',
    verdict: 'PARTIAL',
    verified: true,
    sources: sources([['1', 'Renewable energy overview', 'https://example.com/renewable']]),
    timings: { Planning: 0.2, 'DDGS search': 0.5, Crawling: 0.7, 'Evidence ranking': 0.4, Verification: 0.3 },
    elapsed: 2.4,
    rounds: 1,
    logical_llm_calls: 2,
    websites_found: 1,
    websites_crawled: 1,
    selected_mode: null,
    issues: ['Some requested details could not be verified.'],
    recovery_error: '',
  },
  insufficient: {
    answer: '',
    verdict: 'INSUFFICIENT',
    verified: false,
    sources: [],
    timings: { Planning: 0.2, 'DDGS search': 0.4 },
    elapsed: 1.1,
    rounds: 1,
    logical_llm_calls: 1,
    websites_found: 0,
    websites_crawled: 0,
    selected_mode: null,
    issues: ['Not enough evidence was found for the question.'],
    recovery_error: '',
  },
  clarify: {
    answer: 'Could you clarify what you mean by this topic? For example, are you asking about definitions, applications, or comparisons?',
    verdict: 'CLARIFY',
    verified: false,
    sources: [],
    timings: { Planning: 0.1, 'DDGS search': 0.2 },
    elapsed: 0.4,
    rounds: 1,
    logical_llm_calls: 0,
    websites_found: 0,
    websites_crawled: 0,
    selected_mode: null,
    issues: [],
    recovery_error: '',
  },
};

const reviewedSteps = (): MockStep[] =>
  STAGE_ORDER.map((stage) => ({ kind: 'stage', stage, status: 'completed' as const }));

const simpleSteps = (stages: readonly string[]): MockStep[] => stages.map((stage) => ({ kind: 'stage', stage, status: 'completed' as const }));

export const MOCK_SCENARIO_CONFIGS: MockScenarioConfig[] = [
  {
    id: 'default',
    label: 'Auto (detect from question)',
    match: (question) => {
      const q = question.toLowerCase();
      if (q.includes('reciprocal') || q.includes('rrf') || q.includes('fusion')) return true;
      if (q.includes('retrieval') || q.includes('rag') || q.includes('augmented') || q.includes('embedding')) return true;
      if (q.includes('transformer') || q.includes('llm')) return true;
      if (q.includes('renewable') || q.includes('energy') || q.includes('solar') || q.includes('wind')) return true;
      if (q.includes('quantum')) return true;
      if (q.includes('bloom') || q.includes('clarif')) return true;
      if (q.includes('groq') || q.includes('quota')) return true;
      if (q.includes('cohere') || q.includes('network')) return true;
      return true;
    },
    steps: (): MockStep[] => [
      ...simpleSteps(['Planning', 'DDGS search', 'Crawling', 'Evidence ranking', 'Generation', 'Verification']),
      { kind: 'result', payload: RESULTS.reviewed },
    ],
  },
  {
    id: 'reviewed',
    label: 'Reviewed answer',
    match: () => true,
    steps: (): MockStep[] => [
      ...reviewedSteps(),
      { kind: 'result', payload: RESULTS.reviewed },
    ],
  },
  {
    id: 'partial',
    label: 'Partial answer',
    match: () => true,
    steps: (): MockStep[] => [
      ...simpleSteps(['Planning', 'DDGS search', 'Crawling', 'Evidence ranking', 'Generation', 'Verification']),
      { kind: 'result', payload: RESULTS.partial },
    ],
  },
  {
    id: 'insufficient',
    label: 'Insufficient evidence',
    match: () => true,
    steps: (): MockStep[] => [
      ...simpleSteps(['Planning', 'DDGS search']),
      { kind: 'result', payload: RESULTS.insufficient },
    ],
  },
  {
    id: 'clarify',
    label: 'Clarification request',
    match: () => true,
    steps: (): MockStep[] => [
      ...simpleSteps(['Planning', 'DDGS search']),
      { kind: 'result', payload: RESULTS.clarify },
    ],
  },
  {
    id: 'quota',
    label: 'Provider quota error',
    match: () => true,
    steps: (): MockStep[] => [...simpleSteps(['Planning', 'DDGS search']), { kind: 'error', message: 'Provider quota exceeded. The research request was rejected.' }],
  },
  {
    id: 'network',
    label: 'Network interruption',
    match: () => true,
    steps: (): MockStep[] => [
      { kind: 'stage', stage: 'Planning', status: 'completed', delay: 200, elapsed: 0.2 },
      { kind: 'error', message: 'Network interruption while contacting the search provider.' },
    ],
  },
  {
    id: 'deep',
    label: 'Deep research (repeated stages)',
    match: () => true,
    steps: (): MockStep[] => {
      const steps: MockStep[] = [];
      for (let round = 1; round <= 2; round++) {
        for (const stage of STAGE_ORDER) steps.push({ kind: 'stage', stage, status: 'completed', round });
      }
      steps.push({ kind: 'result', payload: { ...RESULTS.reviewed, rounds: 2, elapsed: 6.4 } });
      return steps;
    },
  },
];

// Keyword-specific scenarios for sensible default routing.
export function detectScenario(question: string, mode: ResearchMode): MockScenarioId {
  if (mode === 'deep') return 'deep';
  const q = question.toLowerCase();
  if (q.includes('renewable') || q.includes('energy') || q.includes('solar') || q.includes('wind')) return 'partial';
  if (q.includes('quantum')) return 'insufficient';
  if (q.includes('bloom') || q.includes('clarif')) return 'clarify';
  if (q.includes('groq') || q.includes('quota')) return 'quota';
  if (q.includes('cohere') || q.includes('network')) return 'network';
  if (q.includes('reciprocal') || q.includes('rrf') || q.includes('fusion')) return 'reviewed';
  if (q.includes('retrieval') || q.includes('rag') || q.includes('augmented') || q.includes('embedding')) return 'reviewed';
  if (q.includes('transformer') || q.includes('llm')) return 'reviewed';
  return 'reviewed';
}

let override: MockScenarioId | null = null;

export function setMockScenario(id: MockScenarioId): void {
  override = id;
}

export function getMockScenario(): MockScenarioId {
  return override ?? 'default';
}

RESULTS.reviewed.demoScenario = 'reviewed';
RESULTS.partial.demoScenario = 'partial';
