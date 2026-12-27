import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

function extractCode(children: unknown): string {
  if (typeof children === 'string') return children;
  if (Array.isArray(children)) return children.map(extractCode).join('');
  if (typeof children === 'object' && children !== null && 'props' in (children as Record<string, unknown>)) {
    const props = (children as { props?: { value?: unknown; children?: unknown } }).props ?? {};
    if (typeof props.value === 'string') return props.value;
    return extractCode(props.children);
  }
  return '';
}

export function CodeBlock({ children }: { children: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const code = extractCode(children);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="relative my-3 overflow-hidden rounded-lg border border-border bg-[#0d1117]">
      <div className="flex items-center justify-between border-b border-border bg-surface px-3 py-1.5 text-xs text-secondary">
        <span>code</span>
        <button type="button" className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-surface" onClick={copy} aria-label="Copy code block">
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 text-[13px] leading-relaxed text-[#e6edf3]">
        <code>{code}</code>
      </pre>
    </div>
  );
}
