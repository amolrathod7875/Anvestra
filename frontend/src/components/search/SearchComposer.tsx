import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ChevronDown, CircleStop } from 'lucide-react';
import { validateQuestion } from '../../utils/validators';
import { MODES } from './ModeSelector';
import type { ResearchMode } from '../../types/research';

interface SearchComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  running?: boolean;
  onStop?: () => void;
  placeholder?: string;
  maxLength?: number;
  mode?: ResearchMode;
  onModeChange?: (mode: ResearchMode) => void;
}

export function SearchComposer({ value, onChange, onSubmit, running = false, onStop, placeholder, maxLength = 1000, mode = 'auto', onModeChange }: SearchComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [modeOpen, setModeOpen] = useState(false);

  useEffect(() => {
    if (!modeOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (!(event.target as HTMLElement).closest('[data-mode-dropdown]')) setModeOpen(false);
    }
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [modeOpen]);

  function adjustHeight() {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }

  function submit() {
    const problem = validateQuestion(value);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    onSubmit();
  }

  return (
    <div className="w-full">
      <div className="min-h-[124px] overflow-hidden rounded-2xl border border-border bg-elevated shadow-sm focus-within:border-accent">
        <textarea
          ref={ref}
          value={value}
          rows={2}
          maxLength={maxLength}
          placeholder={placeholder ?? 'Ask anything...'}
          aria-label="Research question"
          data-composer-input
          onChange={(e) => {
            onChange(e.target.value);
            setError(null);
            adjustHeight();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          className="composer-input block w-full resize-none bg-transparent px-5 py-3 leading-relaxed text-ink outline-none placeholder:text-secondary"
        />
        <div className="flex items-center justify-between gap-3 border-t border-border/70 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <div className="relative" data-mode-dropdown>
              <button type="button" className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-bg-secondary" onClick={() => setModeOpen((v) => !v)} aria-haspopup="menu" aria-expanded={modeOpen}>
                {(() => {
                  const current = MODES.find((m) => m.id === mode)!;
                  const Icon = current.icon;
                  return <><Icon size={14} /> {current.label}</>;
                })()}
                <ChevronDown size={14} className="text-secondary" />
              </button>
              {modeOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setModeOpen(false)} />
                  <div role="menu" className="absolute left-0 z-50 mt-1 w-56 overflow-hidden rounded-lg border border-border bg-elevated py-1 shadow-md">
                    {MODES.map(({ id, label, description, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={mode === id}
                        className={`flex w-full items-start gap-2 px-3 py-2 text-left text-sm ${mode === id ? 'bg-accent/10 text-accent' : 'text-ink hover:bg-bg-secondary'}`}
                        onClick={() => { onModeChange?.(id); setModeOpen(false); }}
                      >
                        <Icon size={15} className="mt-0.5 shrink-0" />
                        <span>
                          <span className="block font-medium">{label}</span>
                          <span className="block text-xs text-secondary">{description}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <span className="flex items-center gap-1.5 text-xs text-secondary">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              Web research
            </span>
          </div>
          <div className="flex items-center gap-2">
            {running ? (
              <button type="button" className="grid h-10 w-10 place-items-center rounded-xl bg-red-600 text-white hover:opacity-90" onClick={onStop} aria-label="Stop research">
                <CircleStop size={17} />
              </button>
            ) : (
              <button type="button" className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-ink hover:opacity-90 disabled:opacity-40" onClick={submit} disabled={!value.trim()} aria-label="Submit research">
                <ArrowUp size={17} />
              </button>
            )}
          </div>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
      {!running && value.length > maxLength - 100 && (
        <p className="mt-1 text-right text-[11px] text-secondary">
          {value.length}/{maxLength}
        </p>
      )}
    </div>
  );
}
