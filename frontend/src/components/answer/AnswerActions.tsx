import { Check, ChevronsUpDown, Copy, ExternalLink, RefreshCw, ThumbsDown, ThumbsUp } from 'lucide-react';

export interface AnswerActionValues {
  copied: boolean;
  copiedWithSources: boolean;
  feedback: 'up' | 'down' | null;
  activityExpanded: boolean;
}

interface AnswerActionsProps {
  values: AnswerActionValues;
  canRegenerate: boolean;
  onCopy: () => void;
  onCopyWithSources: () => void;
  onRegenerate?: () => void;
  onFeedback?: (feedback: 'up' | 'down') => void;
  onToggleActivity?: () => void;
}

export function AnswerActions({ values, canRegenerate, onCopy, onCopyWithSources, onRegenerate, onFeedback, onToggleActivity }: AnswerActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <button type="button" className="rounded-md p-1.5 text-secondary hover:bg-surface" onClick={onCopy} aria-label="Copy answer" title="Copy answer">
        {values.copied ? <Check size={15} /> : <Copy size={15} />}
      </button>
      <button type="button" className="rounded-md p-1.5 text-secondary hover:bg-surface" onClick={onCopyWithSources} aria-label="Copy answer with source URLs" title="Copy answer with source URLs">
        <ExternalLink size={15} />
      </button>
      {onRegenerate && (
        <button type="button" className="rounded-md p-1.5 text-secondary hover:bg-surface" onClick={onRegenerate} disabled={!canRegenerate} aria-label="Regenerate research" title="Regenerate research">
          <RefreshCw size={15} />
        </button>
      )}
      <button type="button" className={`rounded-md p-1.5 ${values.feedback === 'up' ? 'text-accent' : 'text-secondary hover:bg-surface'}`} onClick={() => onFeedback?.('up')} aria-label="Thumbs up" aria-pressed={values.feedback === 'up'}>
        <ThumbsUp size={15} />
      </button>
      <button type="button" className={`rounded-md p-1.5 ${values.feedback === 'down' ? 'text-accent' : 'text-secondary hover:bg-surface'}`} onClick={() => onFeedback?.('down')} aria-label="Thumbs down" aria-pressed={values.feedback === 'down'}>
        <ThumbsDown size={15} />
      </button>
      {onToggleActivity && (
        <button type="button" className="rounded-md p-1.5 text-secondary hover:bg-surface" onClick={onToggleActivity} aria-label="Toggle research activity" aria-expanded={values.activityExpanded}>
          <ChevronsUpDown size={15} />
        </button>
      )}
    </div>
  );
}
