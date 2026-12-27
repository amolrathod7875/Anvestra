export function sourceAnchorId(prefix: string, id: string): string {
  return `source-${prefix}-${id}`;
}

export function citationHref(prefix: string, id: string): string {
  return `#${sourceAnchorId(prefix, id)}`;
}

export function requestSourceHighlight(id: string): void {
  window.dispatchEvent(new CustomEvent('anvestra:highlight-source', { detail: { id } }));
}

export function onSourceHighlight(callback: (id: string) => void): () => void {
  function handler(event: Event) {
    const detail = (event as CustomEvent<{ id?: string }>).detail;
    if (detail?.id) callback(detail.id);
  }
  window.addEventListener('anvestra:highlight-source', handler);
  return () => window.removeEventListener('anvestra:highlight-source', handler);
}
