import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { ThemeToggle } from '../common/ThemeToggle';

const TITLES: Record<string, string> = {
  '/': 'Anvestra',
  '/history': 'History',
  '/settings': 'Settings',
  '/about': 'About Anvestra',
};

export function Header({ onMenu }: { onMenu: () => void }) {
  const location = useLocation();
  const title = TITLES[location.pathname] ?? 'Anvestra';
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-bg px-4 md:px-6">
      <div className="flex items-center gap-3">
        <button type="button" className="rounded-md p-1.5 text-secondary hover:bg-surface md:hidden" onClick={onMenu} aria-label="Open menu">
          <Menu size={20} />
        </button>
        <p className="text-sm font-medium text-ink">{title}</p>
      </div>
      <ThemeToggle />
    </header>
  );
}
