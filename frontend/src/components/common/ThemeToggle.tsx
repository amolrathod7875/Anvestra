import { Monitor, Moon, Sun } from 'lucide-react';
import { usePreferencesStore } from '../../store/preferencesStore';
import type { ThemeMode } from '../../store/preferencesStore';

const ICONS: Record<ThemeMode, typeof Moon> = { dark: Moon, light: Sun, system: Monitor };
const NEXT: Record<ThemeMode, ThemeMode> = { dark: 'light', light: 'system', system: 'dark' };

export function ThemeToggle() {
  const theme = usePreferencesStore((s) => s.theme);
  const setTheme = usePreferencesStore((s) => s.setTheme);
  const Icon = ICONS[theme];
  return (
    <button
      type="button"
      className="rounded-md border border-border bg-surface p-1.5 text-secondary hover:bg-bg-secondary"
      onClick={() => setTheme(NEXT[theme])}
      aria-label={`Theme: ${theme}. Activate to switch.`}
      title={`Theme: ${theme}`}
    >
      <Icon size={15} />
    </button>
  );
}
