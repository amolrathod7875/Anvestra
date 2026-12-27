# Anvestra Frontend

React + Vite + TypeScript (strict) frontend for the Anvestra research engine. The frontend runs independently in demonstration mode with simulated research events; no backend is contacted.

Tagline: **Search. Discover. Verify.**

## Technology stack

- React 19, React Router 7
- Vite 8, TypeScript (strict mode)
- Tailwind CSS 4 (via `@tailwindcss/vite`)
- Zustand 5 for state (preferences, conversations, research runs)
- Lucide React for icons
- react-markdown + remark-gfm + remark-math + rehype-katex for safe Markdown rendering (no raw HTML)
- Vitest + React Testing Library (+ jsdom) for unit tests
- Playwright for browser smoke tests

## Installation

```bash
cd frontend
npm install
```

Node 20.9+ is required.

## Development commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server (http://localhost:5173) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit tests |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:e2e` | Playwright smoke tests (starts the dev server) |

## Routes

- `/` — homepage (logo, heading, composer, suggestions)
- `/research/:conversationId` — conversation view with answer column and a
  right-side Sources/Evidence panel
- `/history`, `/settings`, `/about`

## Structure

```
frontend/
  index.html
  public/            favicon.svg, logo.svg
  src/
    assets/ (none)
    components/
      common/        Button, Tooltip, Dialog, Skeleton, EmptyState, ErrorState, ThemeToggle, Logo
      layout/        AppShell, Sidebar, Header, MobileDrawer
      search/        SearchComposer, ModeSelector, SearchSuggestions, ResearchProgress
      answer/        AnswerRenderer, AnswerActions, CodeBlock, VerificationStatus, RunView
      sources/       SourceCard, SourcesPanel, Citation
      verification/  EvidenceExplorer, ClaimCard
      conversation/  ConversationList, ConversationItem, ConversationThread
    hooks/          useTheme, useResearch, useKeyboardShortcuts
    pages/          Home, Research, History, Settings, About, NotFound
    services/       researchService (interface), mockResearchService, sse (SSE parser port)
    mocks/          researchFixtures, conversationFixtures, evidenceFixtures
    store/          preferencesStore, conversationStore, researchStore
    styles/         globals.css (design tokens)
    types/          research, conversation, events
    utils/          safeUrl, validators, formatters
  tests/            unit tests (src/tests) and Playwright specs (tests/e2e)
```

## Design

Dark and light themes are supported via CSS variables and the `dark` class on
`<html>`. Default is dark unless the user has a saved preference. Tokens use
the Anvestra palette:

- Dark: background `#101C27`, surface `#1C2D39`, accent `#14B8A6`, accent highlight `#5EEAD4`
- Light: background `#FFFFFF`, surface `#F1F5F9`, accent `#0D9488`

Fonts: Inter (interface) and JetBrains Mono (code).

## Research modes

`auto`, `quick`, `smart`, `deep` are selectable through the mode dropdown inside
the search composer. The mock service detects scenarios from the question and
can be forced via the "Demo scenario" selector in Settings.

## Mock scenarios

The mock service provides: reviewed answer, partial answer, insufficient
evidence, clarification request, provider quota error, network interruption,
and deep research with repeated stages. All mock data is clearly labeled.

## API-ready contracts

The frontend defines TypeScript interfaces compatible with the FastAPI
adapter contract (`question`, `mode`, `history`; SSE events `start`,
`stage`, `result`, `error`, `heartbeat`). The real service can be plugged in
by implementing `ResearchService` without rewriting UI components.

## Testing

```bash
npm test        # Vitest unit tests
npx playwright test   # browser smoke tests (needs Playwright browsers)
```

## Known limitations

- Runs in demonstration mode; no live backend integration in this phase.
- Conversation history is session-only (in-memory Zustand stores).
- Evidence Explorer shows explicitly labeled demonstration fixtures because
  the current backend does not expose claim-level evidence.
- No authentication, persistence, or deployment.
