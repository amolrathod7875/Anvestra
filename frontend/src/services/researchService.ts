import type { ResearchMode } from '../types/research';
import type { Message } from '../types/conversation';
import type { ResearchStreamEvent } from '../types/events';

export interface ResearchRequestInput {
  question: string;
  mode: ResearchMode;
  history?: Message[];
  signal?: AbortSignal;
  onEvent?: (event: ResearchStreamEvent) => void;
}

export interface ResearchService {
  request(input: ResearchRequestInput): Promise<void>;
}

export function createResearchService(impl?: ResearchService): ResearchService {
  return impl ?? mockResearchService;
}

// Imported lazily to avoid a circular import at module init.
import { mockResearchService } from './mockResearchService';
