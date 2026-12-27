# WAG Research — 1.0 Beta · Local web app

A Next.js + Tailwind CSS research interface for the existing Python WAG engine. FastAPI exposes a same-origin-proxied Server-Sent Events (SSE) research stream. The CLI (`main.py`) continues to work.

## What this bundle changes

- `web_api.py`: local API adapter with `/health` and `/search`, validated request bodies, single active research request, stage events, reviewed result metadata, and cited sources. Provider credentials are read from the existing root `.env`, never from the browser.
- `frontend/`: Next.js App Router UI, responsive desktop/mobile layout, research modes (Auto / Quick / Smart / Deep), session-only conversation and follow-ups, stop control, stage activity, clickable citations, copy answer, source links and timing diagnostics. Answers are **not streamed as unreviewed tokens**: actual stage events stream, then the reviewed result appears.
- `adaptive.py`: the latest **claim-ledger update** plus one optional `on_stage` keyword argument and stage notification inside the existing `timed()` helper. No changes to planning, search, ranking, generation, verification, claim handling, cooldowns, or answer selection.
- `requirements-web.txt`, `test_web_api.py`, `test_log_web.txt`: additional dependencies and local/offline tests.

### Prerequisite / compatibility

Use the engine version you just tested from `web_search_claim_ledger_update.zip`. The GitHub main branch inspected during this task still held the pre-claim-ledger `adaptive.py` and `token_budget.py`, while the local benchmark uses the claim-ledger version. This ZIP is **an add-on for that tested local version**, not a complete fresh clone. If working from a fresh checkout, apply the claim-ledger ZIP first (including `token_budget.py` and `diagnostics.py`), then this ZIP. Do not overwrite newer custom edits without checking the diff. No changes were made to the remote repository.

## 1. Install in the existing engine directory

Download the ZIP and extract it directly into `Web_Augemented_Regeration` (the same directory as `main.py`):

```bash
conda activate web-env
cd ~/Desktop/Web_Search/Web_Augemented_Regeration
# If the downloaded ZIP is in ~/Downloads:
unzip -o ~/Downloads/wag_research_webapp_beta.zip -d .
python -m pip install -r requirements-web.txt
```

Your existing `.env` remains untouched. Retain the tested `GROQ_API_KEY`, `GROQ_API_KEY_01`, `COHERE_API_KEY`, provider routes, Yahoo-only search configuration and retry settings. Do not copy any API key into `frontend/.env*` or any `NEXT_PUBLIC_*` variable.

## 2. Start the local API (terminal 1)

```bash
conda activate web-env
cd ~/Desktop/Web_Search/Web_Augemented_Regeration
python -m uvicorn web_api:app --host 127.0.0.1 --port 8000 --workers 1
```

Optional liveness check from a separate terminal:

```bash
curl http://127.0.0.1:8000/health
```

This is a process liveness check, not confirmation of working API credentials or provider quotas. Use a single worker; the in-memory gate and cooldown are process-local. Avoid simultaneous CLI and browser requests, which cannot share this gate.

## 3. Start the frontend (terminal 2)

Node.js 20.9+ is required by the selected Next.js major; a maintained Node.js 22+ release is recommended. If Node is not installed, install a supported Node version first. The provided `package.json` allows patched Next 16, React 19 and Tailwind 4 releases within their major versions. npm must be able to reach its registry.

```bash
cd ~/Desktop/Web_Search/Web_Augemented_Regeration/frontend
node -v
npm install
npm run dev
```

Open **http://127.0.0.1:3000** in your browser. The server-only proxy uses `http://127.0.0.1:8000` by default. If needed, copy `.env.example` to `.env.local` and edit `WAG_API_URL` (loopback HTTP only). The default local port is 3000; use that port to avoid ambiguity in this beta setup.

For a build check:

```bash
npm test
npm run build
npm start
```

Stop the dev server before running `npm start` on the same port. After installing, retain the generated `package-lock.json` and use `npm ci` for repeatable installs. Keep `.env` files, `node_modules/`, `.next/` and other build caches out of Git. No lockfile is supplied because the npm registry could not be reached in the authoring environment.

## 4. Test the interface

1. Choose Smart, then ask `Explain me Bloom Filter`.
2. Observe the actual six stage events. A stage can repeat during recovery. Completion of an individual stage does not mean the whole answer passed verification.
3. When the result appears, check the verdict, source links, citations and diagnostics. PASS means the engine's own checks passed; it is **not** independent factual verification. PARTIAL remains clearly labeled.
4. Ask a follow-up; the browser sends up to three prior reviewed/clarification turns as bounded history. New research clears the visible session and this context. Refresh clears it too.
5. Test Deep mode with `Explain me Reciprocal Rank Fusion`. If Groq returns a quota cooldown, respect it; no automatic key rotation or hidden retry is introduced.
6. Stop a running query. The browser aborts its request. Cancellation is best-effort; a blocking DDGS worker, a provider call, or the Next proxy may continue briefly. The API gate prevents another request while the running coroutine is active. No unchecked draft is shown.

## API contract

`POST /search` with JSON:

```json
{"question":"Explain me Bloom Filter","mode":"smart","history":[]}
```

Streaming response uses SSE event names `start`, `stage`, `result`, `error`, plus heartbeat comments. `stage` supplies `stage`, `status`, `round`, and elapsed seconds when completed or interrupted. `result` supplies the reviewed `answer`, `verdict`, `verified`, `sources`, `timings`, `elapsed`, selected mode, rounds, call counts and diagnostics. Only cited source metadata is sent, not the raw evidence passages or internal ledger. Diagnostics may describe unsupported claims, but these are not part of the answer. Browser renders text through React rather than injecting raw HTML.

## Validation completed

- 160 existing engine regression tests passed on the claim-ledger baseline with the new optional stage hook.
- 10 new offline API tests passed (mocked research engine).
- 5 JavaScript stream-parser tests passed (no npm dependency installation needed).
- Python and JavaScript non-JSX syntax checks completed. Next.js dependencies could not be installed in this environment because npm registry DNS failed; no actual Next build, browser render, end-to-end provider test, or independent accuracy benchmark has been completed. See `test_log_web.txt`.

## Beta boundaries

Local development only. Not suitable for public exposure without authentication, authorization, request and concurrency limits, persistent isolation, SSRF/redirect/DNS hardening of the crawler, secret management, observability, and independent evaluation. The existing Yahoo reliability, incomplete verification, and Groq quota limitations remain. This UI does not improve factual accuracy or eliminate provider failures. No database or permanent research history is introduced. Server logs and upstream providers may still process research queries. Do not submit confidential data.
