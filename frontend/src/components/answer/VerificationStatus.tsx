import type { Verdict } from '../../types/research';

const META: Record<Verdict, { label: string; className: string }> = {
  PASS: { label: 'Evidence review passed.', className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300' },
  PARTIAL: { label: 'Partially supported answer.', className: 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300' },
  INSUFFICIENT: { label: 'Insufficient evidence.', className: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
  ERROR: { label: 'Research failed.', className: 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300' },
  CLARIFY: { label: '', className: 'bg-sky-100 text-sky-800 dark:bg-sky-950/40 dark:text-sky-300' },
};

export function VerificationStatus({ verdict, question }: { verdict: Verdict; question?: string }) {
  const meta = META[verdict];
  return (
    <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium ${meta.className}`}>
      {verdict === 'CLARIFY' ? (question || 'Clarification needed.') : meta.label}
    </span>
  );
}
