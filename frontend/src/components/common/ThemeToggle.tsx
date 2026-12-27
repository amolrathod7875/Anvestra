import { usePreferencesStore } from '../../store/preferencesStore';
import type { ThemeMode } from '../../store/preferencesStore';

const NEXT: Record<ThemeMode, ThemeMode> = { dark: 'light', light: 'system', system: 'dark' };

export function ThemeToggle() {
  const theme = usePreferencesStore((s) => s.theme);
  const setTheme = usePreferencesStore((s) => s.setTheme);
  return (
    <button
      type="button"
      className="rounded-md border border-border bg-surface px-2 py-1.5 text-xs text-secondary hover:bg-bg-secondary"
      onClick={() => setTheme(NEXT[theme])}
      aria-label={`Theme: ${theme}. Activate to switch.`}
    >
      {theme}
    </button>
  );
}
