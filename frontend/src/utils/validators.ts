import type { ResearchMode } from '../types/research';

export function validateQuestion(question: string): string | null {
  const trimmed = question.trim();
  if (!trimmed) return 'Question must not be blank.';
  if (trimmed.length > 1000) return 'Question must be 1,000 characters or fewer.';
  return null;
}

export function isResearchMode(value: unknown): value is ResearchMode {
  return value === 'auto' || value === 'quick' || value === 'smart' || value === 'deep';
}

export function truncate(value: string, max: number): string {
  return value.length > max ? value.slice(0, max - 1) + '…' : value;
}
