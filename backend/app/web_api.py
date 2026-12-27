"""Local FastAPI adapter for the existing WAG engine. No provider keys in the UI."""
from __future__ import annotations

import asyncio
import json
import logging
import re
import time
from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit

from dotenv import load_dotenv
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict, Field, field_validator
from starlette.middleware.trustedhost import TrustedHostMiddleware

load_dotenv(Path(__file__).resolve().parent / '.env')
log = logging.getLogger('wag.api')
app = FastAPI(title='WAG Research API', version='1.0.0-beta', docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=['localhost', '127.0.0.1', '[::1]', 'testserver'])
# A single local user / request at a time protects the existing shared quota guard.
_gate = asyncio.Lock()
STAGES = ('Planning', 'DDGS search', 'Crawling', 'Evidence ranking', 'Generation', 'Verification')
VERDICTS = {'PASS', 'PARTIAL', 'INSUFFICIENT', 'ERROR', 'CLARIFY'}

class Message(BaseModel):
    model_config = ConfigDict(extra='forbid')
    role: Literal['user', 'assistant']
    content: str = Field(min_length=1, max_length=3200)

class SearchRequest(BaseModel):
    model_config = ConfigDict(extra='forbid')
    question: str = Field(min_length=1, max_length=1000)
    mode: Literal['auto', 'quick', 'smart', 'deep'] = 'auto'
    history: list[Message] = Field(default_factory=list, max_length=6)

    @field_validator('question')
    @classmethod
    def clean_question(cls, value):
        value = value.strip()
        if not value:
            raise ValueError('Question must not be blank')
        return value

async def research(question, *, mode, history, on_stage):
    # Lazy import keeps the health check usable even if provider setup is incomplete.
    from backend.engine.adaptive import run_agent
    return await run_agent(question, mode=mode, history=history, on_stage=on_stage)


def encode_event(kind, payload):
    return f'event: {kind}\ndata: {json.dumps(payload, ensure_ascii=False, allow_nan=False)}\n\n'


def source_link(url):
    if not isinstance(url, str) or len(url) > 4096 or any(c.isspace() for c in url) or '\\' in url:
        return False
    try:
        p = urlsplit(url)
        return p.scheme in ('http', 'https') and bool(p.hostname) and p.username is None and p.password is None
    except ValueError:
        return False


def public_result(result, elapsed):
    """Only expose the reviewed answer, cited source metadata and diagnostics."""
    verdict = result.get('verdict')
    if verdict not in VERDICTS:
        verdict = 'ERROR'
    answer = str(result.get('answer') or '')
    reviewed = verdict in {'PASS', 'PARTIAL'} and result.get('verified') is True
    if verdict in {'PASS', 'PARTIAL'} and not reviewed:
        verdict = 'ERROR'
    if not reviewed and verdict != 'CLARIFY':
        # Never forward a possible unreviewed model draft on failure.
        answer = 'A verified answer could not be returned. See the research diagnostics below.'
    ids = set(re.findall(r'\[(\d+)\]', answer)) if reviewed else set()
    sources, seen = [], set()
    for item in (result.get('evidence') or []):
        if not isinstance(item, dict):
            continue
        sid, url = str(item.get('id', '')), item.get('url')
        if sid not in ids or sid in seen or not source_link(url):
            continue
        seen.add(sid)
        sources.append({'id': sid, 'title': str(item.get('title') or url)[:240], 'url': url})
    timings = {}
    for stage in STAGES:
        value = (result.get('timings') or {}).get(stage)
        if isinstance(value, (int, float)) and 0 <= value < 3600:
            timings[stage] = round(value, 3)
    plan = result.get('research_plan') or {}
    selected = plan.get('mode') if isinstance(plan, dict) else None
    return {'answer': answer, 'verdict': verdict, 'verified': reviewed,
            'sources': sources, 'timings': timings, 'elapsed': round(elapsed, 2),
            'rounds': result.get('rounds', 0), 'logical_llm_calls': result.get('logical_llm_calls', 0),
            'websites_found': result.get('websites_found', 0), 'websites_crawled': result.get('websites_crawled', 0),
            'selected_mode': selected if selected in ('quick','smart','deep') else None,
            'issues': [str(i)[:600] for i in (result.get('issues') or [])[:20]],
            'recovery_error': str(result.get('recovery_error') or '')[:600]}


@app.get('/health')
async def health():
    # Liveness, not a provider readiness assertion.
    return {'status': 'ok', 'service': 'wag-research', 'busy': _gate.locked()}


@app.post('/search')
async def search(body: SearchRequest, request: Request):
    # The browser uses the same-origin Next proxy; refuse direct cross-origin calls.
    if request.headers.get('origin') not in (None, 'http://localhost:3000', 'http://127.0.0.1:3000'):
        raise HTTPException(403, 'Cross-origin access is not allowed')
    if _gate.locked():
        raise HTTPException(409, 'Another research request is running.')

    async def events():
        # Check again inside the generator so concurrent streams cannot bypass the gate.
        if _gate.locked():
            yield encode_event('error', {'message': 'Another research request is running.'})
            return
        async with _gate:
            started = time.perf_counter()
            queue = asyncio.Queue()

            def on_stage(event):
                if event.get('stage') in STAGES and event.get('status') in ('running', 'completed', 'failed'):
                    queue.put_nowait(('stage', {k: event.get(k) for k in ('stage','status','elapsed','round')}))

            async def work():
                try:
                    history = [m.model_dump() for m in body.history][-6:]
                    result = await research(body.question, mode=body.mode, history=history, on_stage=on_stage)
                    queue.put_nowait(('result', public_result(result, time.perf_counter()-started)))
                except asyncio.CancelledError:
                    raise
                except Exception as exc:
                    log.warning('Research adapter failed: %s', type(exc).__name__)
                    queue.put_nowait(('error', {'message': 'Research could not finish. Check the local server configuration and provider availability.'}))

            worker = asyncio.create_task(work())
            try:
                yield encode_event('start', {'mode': body.mode})
                while True:
                    try:
                        kind, data = await asyncio.wait_for(queue.get(), timeout=5)
                    except asyncio.TimeoutError:
                        yield ': heartbeat\n\n'
                        continue
                    yield encode_event(kind, data)
                    if kind in ('result', 'error'):
                        break
            finally:
                if not worker.done():
                    worker.cancel()
                # Cancellation is best-effort: underlying blocking IO may finish later.
                await asyncio.gather(worker, return_exceptions=True)

    return StreamingResponse(events(), media_type='text/event-stream', headers={
        'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no', 'X-Content-Type-Options': 'nosniff'})
