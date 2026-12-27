import type { ResearchMode, ResearchResult } from './research';

export type StageStatus = 'running' | 'completed' | 'failed' | 'cancelled';

export interface StageEventPayload {
  stage: string;
  status: StageStatus;
  elapsed?: number;
  round?: number;
}

export type ResearchStreamEvent =
  | { kind: 'start'; mode: ResearchMode }
  | { kind: 'stage'; payload: StageEventPayload }
  | { kind: 'result'; payload: ResearchResult }
  | { kind: 'error'; payload: { message: string } }
  | { kind: 'heartbeat' };
