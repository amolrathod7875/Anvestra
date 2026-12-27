import type { ResearchStreamEvent, StageStatus } from '../../types/events';

interface StageDefinition {
  id: string;
  label: string;
  backendStage: string | null;
  description: string;
}

const STAGE_DEFS: StageDefinition[] = [
  { id: 'understanding', label: 'Understanding your question', backendStage: null, description: 'Interpreting the question' },
  { id: 'planning', label: 'Planning the research', backendStage: 'Planning', description: 'Choosing a research plan' },
  { id: 'searching', label: 'Searching the web', backendStage: 'DDGS search', description: 'Finding relevant pages' },
  { id: 'reading', label: 'Reading relevant sources', backendStage: 'Crawling', description: 'Extracting source content' },
  { id: 'ranking', label: 'Ranking and selecting evidence', backendStage: 'Evidence ranking', description: 'Selecting useful evidence' },
  { id: 'generation', label: 'Preparing the answer', backendStage: 'Generation', description: 'Composing the answer' },
  { id: 'verification', label: 'Verifying factual claims', backendStage: 'Verification', description: 'Reviewing claims' },
  { id: 'completing', label: 'Completing research', backendStage: null, description: 'Finalizing the result' },
];

type RowStatus = 'pending' | StageStatus;

function statusFor(def: StageDefinition, events: ResearchStreamEvent[]): RowStatus {
  if (def.id === 'completing') {
    return events.some((e) => e.kind === 'result') ? 'completed' : 'pending';
  }
  if (def.id === 'understanding') {
    return events.some((e) => e.kind === 'start') ? 'completed' : 'pending';
  }
  const relevant = events.filter(
    (e) => e.kind === 'stage' && e.payload.stage === def.backendStage,
  );
  if (relevant.length === 0) return 'pending';
  const last = relevant[relevant.length - 1];
  return last.kind === 'stage' ? last.payload.status : 'pending';
}

export function ResearchProgress({ events, elapsed }: { events: ResearchStreamEvent[]; elapsed?: number }) {
  return (
    <section aria-label="Research progress" className="rounded-lg border border-border bg-surface p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-ink">Research activity</p>
        {typeof elapsed === 'number' && <span className="text-xs text-secondary">{elapsed.toFixed(1)}s</span>}
      </div>
      <ul className="flex flex-col gap-2">
        {STAGE_DEFS.map((def) => {
          const status = statusFor(def, events);
          return (
            <li key={def.id} className="flex items-center gap-3">
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px] ${status === 'completed' ? 'border-accent bg-accent/15 text-accent' : status === 'running' ? 'border-accent text-accent' : status === 'failed' ? 'border-red-600 text-red-600' : status === 'cancelled' ? 'border-secondary text-secondary' : 'border-border text-secondary'}`}>
                {status === 'completed' ? '✓' : status === 'failed' ? '!' : status === 'cancelled' ? '✕' : status === 'running' ? <span className="h-2 w-2 animate-pulse rounded-full bg-accent" /> : '·'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink">{def.label}</p>
                <p className="text-xs text-secondary">{def.description}</p>
              </div>
              {status === 'completed' && (
                <span className="text-xs text-secondary">{def.id === 'completing' ? 'Done' : 'Done'}</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
