import { usePreferencesStore } from '../store/preferencesStore';
import { useConversationStore } from '../store/conversationStore';
import { useResearchStore } from '../store/researchStore';
import { INITIAL_CONVERSATIONS } from '../mocks/conversationFixtures';
import { Button } from '../components/common/Button';
import { MODES } from '../components/search/ModeSelector';
import { MOCK_SCENARIOS, type MockScenarioId } from '../mocks/researchFixtures';
import type { ThemeMode } from '../store/preferencesStore';

export function Settings() {
  const theme = usePreferencesStore((s) => s.theme);
  const setTheme = usePreferencesStore((s) => s.setTheme);
  const defaultMode = usePreferencesStore((s) => s.defaultMode);
  const setDefaultMode = usePreferencesStore((s) => s.setDefaultMode);
  const sidebarCollapsed = usePreferencesStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = usePreferencesStore((s) => s.setSidebarCollapsed);
  const activityVisible = usePreferencesStore((s) => s.researchActivityVisible);
  const setActivityVisible = usePreferencesStore((s) => s.setResearchActivityVisible);
  const clearSession = () => {
    useConversationStore.setState({ conversations: INITIAL_CONVERSATIONS, activeId: INITIAL_CONVERSATIONS[0]?.id ?? null });
    useResearchStore.setState({ runs: [], activeRunId: null });
  };
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-10 md:px-8">
      <section>
        <h1 className="text-xl font-semibold text-ink">Settings</h1>
        <p className="mt-1 text-sm text-secondary">Interface preferences. Stored locally in this browser.</p>
      </section>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-sm font-semibold text-ink">Theme</h2>
        <div className="mt-2 flex gap-2">
          {(['dark', 'light', 'system'] as ThemeMode[]).map((t) => (
            <Button key={t} variant={theme === t ? 'primary' : 'secondary'} onClick={() => setTheme(t)}>
              {t}
            </Button>
          ))}
        </div>
      </section>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-sm font-semibold text-ink">Default research mode</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {MODES.map((m) => (
            <Button key={m.id} variant={defaultMode === m.id ? 'primary' : 'secondary'} onClick={() => setDefaultMode(m.id)}>
              {m.label}
            </Button>
          ))}
        </div>
      </section>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-sm font-semibold text-ink">Research activity visibility</h2>
        <label className="mt-2 flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={activityVisible} onChange={(e) => setActivityVisible(e.target.checked)} />
          Show research activity while a run is in progress.
        </label>
        <label className="mt-2 flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={sidebarCollapsed} onChange={(e) => setSidebarCollapsed(e.target.checked)} />
          Collapse the sidebar on desktop.
        </label>
      </section>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-sm font-semibold text-ink">Demo scenario</h2>
        <p className="mt-1 text-sm text-secondary">Force a mock scenario for development and testing.</p>
        <select
          className="mt-2 w-full rounded border border-border bg-elevated px-2 py-1.5 text-sm text-ink"
          value={useResearchStore.getState().scenario}
          onChange={(e) => useResearchStore.getState().setScenario(e.target.value as MockScenarioId)}
          aria-label="Demo scenario"
        >
          {MOCK_SCENARIOS.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </section>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-sm font-semibold text-ink">Session</h2>
        <p className="mt-1 text-sm text-secondary">Clear the current session. History is temporary and stored only in memory.</p>
        <div className="mt-3">
          <Button variant="danger" onClick={clearSession}>
            Clear current session
          </Button>
        </div>
      </section>
    </div>
  );
}
