export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#101C27" />
      <path d="M13 37V15l11 14 11-14v22" fill="none" stroke="#5EEAD4" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 22h1.5v-6h-1.5z" fill="#14B8A6" />
    </svg>
  );
}
