import { Brain, Sparkles, Telescope, Zap } from 'lucide-react';
import type { ResearchMode } from '../../types/research';

export const MODES: Array<{ id: ResearchMode; label: string; description: string; icon: typeof Sparkles }> = [
  { id: 'auto', label: 'Auto', description: 'Select research depth automatically', icon: Sparkles },
  { id: 'quick', label: 'Quick', description: 'One search round for straightforward questions', icon: Zap },
  { id: 'smart', label: 'Smart', description: 'Balanced research with up to two rounds', icon: Brain },
  { id: 'deep', label: 'Deep', description: 'More comprehensive research with up to three rounds', icon: Telescope },
];

interface ModeSelectorProps {
  value: ResearchMode;
  onChange: (mode: ResearchMode) => void;
  disabled?: boolean;
}

export function ModeSelector({ value, onChange, disabled }: ModeSelectorProps) {
  return (
    <div className="flex flex-wrap gap-1 rounded-md border border-border bg-surface p-1" role="group" aria-label="Research mode">
      {MODES.map(({ id, label, description, icon: Icon }) => (
        <button
          key={id}
          type="button"
          title={description}
          disabled={disabled}
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={`flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${value === id ? 'bg-accent text-accent-ink' : 'text-secondary hover:bg-bg-secondary'}`}
        >
          <Icon size={14} />
          {label}
        </button>
      ))}
    </div>
  );
}
