import { useState } from 'react';
import { formatDuration } from '../../utils/formatters';
import { AnswerRenderer } from './AnswerRenderer';
import { AnswerActions } from './AnswerActions';
import { VerificationStatus } from './VerificationStatus';
import { ResearchProgress } from '../search/ResearchProgress';
import { SourcesPanel } from '../sources/SourcesPanel';
import { EvidenceExplorer } from '../verification/EvidenceExplorer';
import { DEMO_CLAIMS } from '../../mocks/evidenceFixtures';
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
    <article className="run">
      <div className="query-heading">
        <span className="query-label">
          YOUR QUESTION · {run.mode.toUpperCase()}
        </span>
        <h2>{run.question}</h2>
      </div>
      {run.running && <ResearchProgress events={run.events} />}
      {!run.running && run.events.length > 0 && (
        <details className="activity-details" open={activityExpanded}>
          <summary>Research activity</summary>
          <ResearchProgress events={run.events} />
        </details>
      )}
      {run.error && (
        <div role="alert" className="error-panel">
          <strong>Research interrupted</strong>
          <p>{run.error}</p>
        </div>
      )}
      {result && <ResultContent result={result} onCopyAnswer={handleCopyAnswer} copied={copied} onCopyWithSources={handleCopyWithSources} copiedWithSources={copiedWithSources} feedback={feedback} onFeedback={setFeedback} onRegenerate={onRegenerate} activityExpanded={activityExpanded} onToggleActivity={() => setActivityExpanded((v) => !v)} />}
    </article>
  );
}

function ResultContent({
  result,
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
  const [evidenceOpen, setEvidenceOpen] = useState(true);
  return (
    <div>
      <div className="result-top">
        <div>
          <VerificationStatus verdict={result.verdict} question={result.verdict === 'CLARIFY' ? result.answer : undefined} />
          {result.verdict === 'PASS' && <p className="result-description">The engine's own review passed. This is not an independent fact-check.</p>}
          {result.verdict === 'PARTIAL' && <p className="result-description">Some claims or requested details could not be verified.</p>}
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
      <AnswerRenderer answer={result.answer} sources={result.sources} />
      <div className="metrics">
        <span>{formatDuration(result.elapsed)}</span>
        <span>{result.rounds} rounds</span>
        <span>{result.logical_llm_calls} LLM calls</span>
        <span>{result.websites_crawled} pages crawled</span>
        {result.selected_mode && <span>{result.selected_mode} mode</span>}
      </div>
      {(result.issues.length > 0 || result.recovery_error || Object.keys(result.timings).length > 0) && (
        <details className="diagnostics">
          <summary>Research diagnostics</summary>
          {result.issues.length > 0 && (
            <ul>
              {result.issues.map((issue, i) => (
                <li key={i}>{issue}</li>
              ))}
            </ul>
          )}
          {result.recovery_error && <p>{result.recovery_error}</p>}
          {Object.keys(result.timings).length > 0 && (
            <dl>
              {Object.entries(result.timings).map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value.toFixed(2)}s</dd>
                </div>
              ))}
            </dl>
          )}
        </details>
      )}
      <div className="mt-6">
        <button
          type="button"
          className="text-xs font-medium text-secondary hover:text-ink"
          onClick={() => setEvidenceOpen((v) => !v)}
          aria-expanded={evidenceOpen}
        >
          {evidenceOpen ? 'Hide evidence panel' : 'Show evidence panel'}
        </button>
        {evidenceOpen && (
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {result.sources.length > 0 && <SourcesPanel sources={result.sources} />}
            <EvidenceExplorer claims={DEMO_CLAIMS} />
          </div>
        )}
      </div>
    </div>
  );
}
