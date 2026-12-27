import type { Message } from './conversation';

export type ResearchMode = 'auto' | 'quick' | 'smart' | 'deep';

export type Verdict = 'PASS' | 'PARTIAL' | 'INSUFFICIENT' | 'ERROR' | 'CLARIFY';

export interface SourceRecord {
  id: string;
  title: string;
  url: string;
  description?: string;
}

export interface ResearchResult {
  answer: string;
  verdict: Verdict;
  verified: boolean;
  sources: SourceRecord[];
  timings: Record<string, number>;
  elapsed: number;
  rounds: number;
  logical_llm_calls: number;
  websites_found: number;
  websites_crawled: number;
  selected_mode: ResearchMode | null;
  issues: string[];
  recovery_error: string;
  /** Frontend-only marker for mock demonstration results that have claim fixtures. */
  demoScenario?: 'reviewed' | 'partial' | 'insufficient' | 'clarify' | 'quota' | 'network' | 'deep';
}

export interface SearchRequest {
  question: string;
  mode: ResearchMode;
  history?: Message[];
}
