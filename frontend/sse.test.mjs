import test from 'node:test';
import assert from 'node:assert/strict';
import {createSSEParser,readSSE,safeUrl} from './sse.mjs';
test('split frames and heartbeat',()=>{const result=[];const p=createSSEParser((...args)=>result.push(args));p.push(': heart');p.push('beat\n\nevent: sta');p.push('ge\ndata: {"stage":"Planning"}\n');p.push('\nevent: result\r\ndata: {"verdict":"PARTIAL"}\r\n\r\n');p.finish();assert.deepEqual(result,[['stage',{stage:'Planning'}],['result',{verdict:'PARTIAL'}]]);});
test('truncated frame fails',()=>{const p=createSSEParser(()=>{});p.push('event: result\ndata: {');assert.throws(()=>p.finish());});
test('URL scheme and credential guards',()=>{assert.equal(safeUrl('javascript:alert(1)'),null);assert.equal(safeUrl('https://user:pass@example.com'),null);assert.equal(safeUrl('https://example.com'),'https://example.com/');});
test('UTF8 split across byte chunks',async()=>{const bytes=new TextEncoder().encode('event: result\ndata: {"answer":"中文 café"}\n\n');const stream=new ReadableStream({start(c){for(const b of bytes)c.enqueue(Uint8Array.of(b));c.close();}});let out;await readSSE(new Response(stream),(_,v)=>out=v);assert.equal(out.answer,'中文 café');});
test('HTTP error detail',async()=>{await assert.rejects(readSSE(Response.json({detail:'Busy'},{status:409}),()=>{}),/Busy/);});
