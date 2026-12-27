import { ConversationThread } from '../components/conversation/ConversationThread';
import { RunView } from '../components/answer/RunView';
import { useResearchStore } from '../store/researchStore';

export function Research() {
  const runs = useResearchStore((s) => s.runs);
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 md:px-8">
      <section>
        <h1 className="text-xl font-semibold text-ink">Research</h1>
        <p className="mt-1 text-sm text-secondary">Conversation transcript and research activity.</p>
      </section>
      <section aria-label="Conversation">
        <ConversationThread />
      </section>
      {runs.map((run) => (
        <section key={run.id} aria-label={`Run: ${run.question}`}>
          <RunView run={run} />
        </section>
      ))}
    </div>
  );
}
