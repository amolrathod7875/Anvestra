import { useRef, useState } from 'react';
import { Eraser, Square } from 'lucide-react';
import { validateQuestion } from '../../utils/validators';

interface SearchComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  running?: boolean;
  onStop?: () => void;
  placeholder?: string;
  maxLength?: number;
}

export function SearchComposer({ value, onChange, onSubmit, running = false, onStop, placeholder, maxLength = 1000 }: SearchComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [error, setError] = useState<string | null>(null);

  function adjustHeight() {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 240)}px`;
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
      <div className="overflow-hidden rounded-lg border border-border bg-elevated shadow-sm focus-within:border-accent">
        <textarea
          ref={ref}
          value={value}
          rows={2}
          maxLength={maxLength}
          placeholder={placeholder ?? 'Ask anything about a topic…'}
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
          className="block w-full resize-none bg-transparent px-4 py-3 text-sm text-ink outline-none placeholder:text-secondary"
        />
        <div className="flex items-center justify-between gap-2 border-t border-border px-2 py-2">
          <div className="flex items-center gap-1">
            <button type="button" className="rounded p-1.5 text-secondary hover:bg-surface" onClick={() => { onChange(''); setError(null); ref.current?.focus(); }} aria-label="Clear input">
              <Eraser size={15} />
            </button>
            <span className="text-xs text-secondary">{value.length}/{maxLength}</span>
          </div>
          <div className="flex items-center gap-2">
            {running ? (
              <button type="button" className="rounded bg-red-600 p-1.5 text-white" onClick={onStop} aria-label="Stop research">
                <Square size={14} />
              </button>
            ) : (
              <button type="button" className="rounded bg-accent p-1.5 text-accent-ink disabled:opacity-40" onClick={submit} disabled={!value.trim()} aria-label="Submit research">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 19V5m-6 6 6-6 6 6" />
                </svg>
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
    </div>
  );
}
