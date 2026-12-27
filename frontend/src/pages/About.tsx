export function About() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 md:px-8">
      <section>
        <h1 className="text-xl font-semibold text-ink">About Anvestra</h1>
        <p className="mt-1 text-sm text-secondary">Search. Discover. Verify.</p>
      </section>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-sm font-semibold text-ink">What Anvestra is</h2>
        <p className="mt-2 text-sm text-secondary">
          Anvestra is an AI-powered search and research engine. It retrieves web sources, ranks evidence, composes an answer and reviews claims against the evidence.
        </p>
      </section>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-sm font-semibold text-ink">Research pipeline</h2>
        <ul className="mt-2 list-inside list-disc text-sm text-secondary">
          <li>Web search (DDGS) with crawling (Crawl4AI).</li>
          <li>BM25 retrieval and reciprocal rank fusion.</li>
          <li>Adaptive reranking and plan-driven research modes.</li>
          <li>Answer generation and claim verification.</li>
        </ul>
      </section>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-sm font-semibold text-ink">Research modes</h2>
        <ul className="mt-2 list-inside list-disc text-sm text-secondary">
          <li><strong>Auto</strong> — selects a research budget automatically.</li>
          <li><strong>Quick</strong> — one search round for straightforward questions.</li>
          <li><strong>Smart</strong> — balanced research with up to two rounds.</li>
          <li><strong>Deep</strong> — comprehensive research with up to three rounds.</li>
        </ul>
      </section>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-sm font-semibold text-ink">Claim-level evidence</h2>
        <p className="mt-2 text-sm text-secondary">
          The Evidence Explorer can display claim support status and evidence passages when the backend provides them. The current backend does not expose individual claim records, so the frontend shows explicitly labeled demonstration fixtures.
        </p>
      </section>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-sm font-semibold text-ink">Known limitations</h2>
        <ul className="mt-2 list-inside list-disc text-sm text-secondary">
          <li>The frontend currently runs in demonstration mode with simulated research events.</li>
          <li>Evidence review is not independent fact-checking.</li>
          <li>No authentication, persistence, or public deployment.</li>
        </ul>
      </section>
    </div>
  );
}
