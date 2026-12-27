import { test, expect } from 'vitest';
import { createSSEParser, readSSE } from '../services/sse';
import { safeUrl } from '../utils/safeUrl';

test('split frames and heartbeat', () => {
  const result: Array<[string, unknown]> = [];
  const parser = createSSEParser((event, data) => result.push([event, data]));
  parser.push(': heart');
  parser.push('beat\n\nevent: sta');
  parser.push('ge\ndata: {"stage":"Planning"}\n');
  parser.push('\nevent: result\r\ndata: {"verdict":"PARTIAL"}\r\n\r\n');
  parser.finish();
  expect(result).toEqual([
    ['stage', { stage: 'Planning' }],
    ['result', { verdict: 'PARTIAL' }],
  ]);
});

test('truncated frame fails', () => {
  const parser = createSSEParser(() => {});
  parser.push('event: result\ndata: {');
  expect(() => parser.finish()).toThrow(/ended unexpectedly/);
});

test('URL scheme and credential guards', () => {
  expect(safeUrl('javascript:alert(1)')).toBeNull();
  expect(safeUrl('https://user:pass@example.com')).toBeNull();
  expect(safeUrl('https://example.com')).toBe('https://example.com/');
});

test('UTF8 split across byte chunks', async () => {
  const bytes = new TextEncoder().encode('event: result\ndata: {"answer":"中文 café"}\n\n');
  const stream = new ReadableStream({
    start(controller) {
      for (const byte of bytes) controller.enqueue(new Uint8Array([byte]));
      controller.close();
    },
  });
  let out: { answer?: string } | undefined;
  await readSSE(new Response(stream), (_event, data) => {
    out = data as { answer?: string };
  });
  expect(out?.answer).toBe('中文 café');
});

test('HTTP error detail', async () => {
  const response = new Response(JSON.stringify({ detail: 'Busy' }), {
    status: 409,
    headers: { 'content-type': 'application/json' },
  });
  await expect(readSSE(response, () => {})).rejects.toThrow(/Busy/);
});
