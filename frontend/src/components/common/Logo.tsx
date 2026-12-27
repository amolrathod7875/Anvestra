export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#101C27" />
      <path d="M12 37V16l12 19 12-19V37" fill="none" stroke="#5EEAD4" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17 29h14" stroke="#5EEAD4" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="24" cy="9" r="3.4" fill="#14B8A6" />
    </svg>
  );
}
