import { useState } from 'react';
import { formatDuration } from '../../utils/formatters';
import { AnswerRenderer } from './AnswerRenderer';
import { AnswerActions } from './AnswerActions';
import { VerificationStatus } from './VerificationStatus';
import { ResearchProgress } from '../search/ResearchProgress';
import type { ResearchRun } from '../../store/researchStore';
import type { ResearchResult } from '../../types/research';

interface RunViewProps {
  run: ResearchRun;
  onRegenerate?: () => void;
}

export function RunView({ run, onRegenerate }: RunViewProps) {
  const result = run.result;
  const [copied, setCopied] = useState(false);
  const [copiedWithSources, setCopiedWithSources] = useState(false);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [activityExpanded, setActivityExpanded] = useState(false);

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }

  async function handleCopyAnswer() {
    if (result) {
      const ok = await copyText(result.answer);
      setCopied(ok);
      if (ok) setTimeout(() => setCopied(false), 1600);
    }
  }

  async function handleCopyWithSources() {
    if (result) {
      const text = result.sources.length
        ? `${result.answer}\n\nSources:\n${result.sources.map((s) => `[${s.id}] ${s.title} — ${s.url}`).join('\n')}`
        : result.answer;
      const ok = await copyText(text);
      setCopiedWithSources(ok);
      if (ok) setTimeout(() => setCopiedWithSources(false), 1600);
    }
  }

  return (
    <article>
      <div>
        <span className="text-xs font-semibold uppercase tracking-wide text-accent">Your question · {run.mode.toUpperCase()}</span>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink md:text-3xl">{run.question}</h2>
      </div>
      {run.running && <ResearchProgress events={run.events} />}
      {!run.running && run.events.length > 0 && (
        <details className="rounded-lg border border-border bg-surface">
          <summary className="cursor-pointer px-3 py-2 text-xs font-medium text-secondary">Research activity</summary>
          <ResearchProgress events={run.events} />
        </details>
      )}
      {run.error && (
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          <strong>Research interrupted</strong>
          <p className="mt-1">{run.error}</p>
        </div>
      )}
      {result && (
        <ResultContent
          result={result}
          sourcePrefix={`run-${run.id}`}
          onCopyAnswer={handleCopyAnswer}
          copied={copied}
          onCopyWithSources={handleCopyWithSources}
          copiedWithSources={copiedWithSources}
          feedback={feedback}
          onFeedback={setFeedback}
          onRegenerate={onRegenerate}
          activityExpanded={activityExpanded}
          onToggleActivity={() => setActivityExpanded((v) => !v)}
        />
      )}
    </article>
  );
}

function ResultContent({
  result,
  sourcePrefix,
  onCopyAnswer,
  copied,
  onCopyWithSources,
  copiedWithSources,
  feedback,
  onFeedback,
  onRegenerate,
  activityExpanded,
  onToggleActivity,
}: {
  result: ResearchResult;
  sourcePrefix: string;
  onCopyAnswer: () => void;
  copied: boolean;
  onCopyWithSources: () => void;
  copiedWithSources: boolean;
  feedback: 'up' | 'down' | null;
  onFeedback: (f: 'up' | 'down') => void;
  onRegenerate?: () => void;
  activityExpanded: boolean;
  onToggleActivity: () => void;
}) {
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <VerificationStatus verdict={result.verdict} question={result.verdict === 'CLARIFY' ? result.answer : undefined} />
          {result.verdict === 'PASS' && <p className="mt-1 text-xs text-secondary">The engine's own review passed. This is not an independent fact-check.</p>}
          {result.verdict === 'PARTIAL' && <p className="mt-1 text-xs text-secondary">Some claims or requested details could not be verified.</p>}
        </div>
        <AnswerActions
          values={{ copied, copiedWithSources, feedback, activityExpanded }}
          canRegenerate={!!onRegenerate}
          onCopy={onCopyAnswer}
          onCopyWithSources={onCopyWithSources}
          onRegenerate={onRegenerate}
          onFeedback={onFeedback}
          onToggleActivity={onToggleActivity}
        />
      </div>
      <div className="mt-5">
        <AnswerRenderer answer={result.answer} sources={result.sources} sourcePrefix={sourcePrefix} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-secondary">
        <span>{formatDuration(result.elapsed)}</span>
        <span>{result.rounds} rounds</span>
        <span>{result.logical_llm_calls} LLM calls</span>
        <span>{result.websites_crawled} pages crawled</span>
        {result.selected_mode && <span>{result.selected_mode} mode</span>}
      </div>
      {(result.issues.length > 0 || result.recovery_error || Object.keys(result.timings).length > 0) && (
        <details className="mt-4 rounded-lg border border-border bg-surface">
          <summary className="cursor-pointer px-3 py-2 text-xs font-medium text-secondary">Research diagnostics</summary>
          <div className="px-3 pb-3 text-xs text-secondary">
            {result.issues.length > 0 && (
              <ul className="mb-2 list-inside list-disc">
                {result.issues.map((issue, i) => (
                  <li key={i}>{issue}</li>
                ))}
              </ul>
            )}
            {result.recovery_error && <p>{result.recovery_error}</p>}
            {Object.keys(result.timings).length > 0 && (
              <dl>
                {Object.entries(result.timings).map(([key, value]) => (
                  <div key={key} className="flex justify-between gap-4">
                    <dt>{key}</dt>
                    <dd>{value.toFixed(2)}s</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </details>
      )}
    </div>
  );
}
