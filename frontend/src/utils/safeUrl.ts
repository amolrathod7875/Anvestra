export function safeUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 4096) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (url.username || url.password) return null;
    if (/\s/.test(value)) return null;
    if (value.includes('\\')) return null;
    return url.href;
  } catch {
    return null;
  }
}
