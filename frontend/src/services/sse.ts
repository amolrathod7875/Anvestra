// Port of the original WAG SSE parser. Supports UTF-8 and arbitrary chunk boundaries.
export type SSEParserEvent = [event: string, data: unknown];

export function createSSEParser(onEvent: (event: string, data: unknown) => void): {
  push: (chunk: string) => void;
  finish: () => void;
} {
  let buffer = '';
  function dispatch(frame: string) {
    let eventName = 'message';
    const lines: string[] = [];
    for (const line of frame.split(/\r?\n/)) {
      if (line.startsWith(':')) continue;
      if (line.startsWith('event:')) eventName = line.slice(6).trim();
      else if (line.startsWith('data:')) lines.push(line.slice(5).replace(/^ /, ''));
    }
    if (lines.length) onEvent(eventName, JSON.parse(lines.join('\n')));
  }
  return {
    push(chunk: string) {
      buffer += chunk;
      let match: RegExpExecArray | null;
      while ((match = /\r?\n\r?\n/.exec(buffer))) {
        const frame = buffer.slice(0, match.index);
        buffer = buffer.slice(match.index + match[0].length);
        dispatch(frame);
      }
      if (buffer.length > 2000000) throw new Error('Research response is too large.');
    },
    finish() {
      if (buffer.trim()) throw new Error('Research stream ended unexpectedly.');
    },
  };
}

export async function readSSE(
  response: Response,
  onEvent: (event: string, data: unknown) => void,
): Promise<void> {
  if (!response.ok) {
    let detail = 'Research request failed.';
    try {
      const data = (await response.json()) as { detail?: unknown };
      if (typeof data.detail === 'string') detail = data.detail;
    } catch {
      // ignore body parse failures
    }
    throw new Error(detail);
  }
  if (!response.body) throw new Error('Research stream unavailable.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const parser = createSSEParser(onEvent);
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      parser.push(decoder.decode(value, { stream: true }));
    }
    parser.push(decoder.decode());
    parser.finish();
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
