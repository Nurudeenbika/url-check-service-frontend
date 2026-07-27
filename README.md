# URL List Async Check Service — Frontend

A React + TypeScript + Redux Toolkit application for creating and monitoring URL-check jobs
against the backend API.

## Features

- **Job creation form** — paste URLs one per line, submit, and the new job is selected
  automatically.
- **Job list** — polls `GET /api/jobs` every 3s, showing id, created date, status, and
  success/error counts at a glance.
- **Job detail** — polls `GET /api/jobs/:id` every 2s while the job is active (`pending` or
  `in_progress`) and **stops polling automatically** once the job reaches a terminal state
  (`completed`, `cancelled`, `failed`). Shows per-URL status, HTTP code, error message, start/end
  time, and duration.
- **Cancel job** — calls `DELETE /api/jobs/:id` from the detail view.
- **Correct polling cancellation** — the detail view's poll is keyed to the selected job id via
  RTK Query. Selecting a different job (or navigating away) tears down the previous polling
  subscription and starts a fresh one; there is never more than one active poll for the detail
  view running at a time, and no manual cleanup code is needed for this because RTK Query manages
  the subscription lifecycle per query-argument.

## Tech stack

React 18 · TypeScript · Redux Toolkit + RTK Query · Vite · Vitest + React Testing Library

## Project structure

```
src/
  api/jobsApi.ts            # RTK Query API layer — the only place that calls the backend
  app/store.ts               # Redux store setup
  app/hooks.ts                # typed useAppDispatch / useAppSelector
  features/jobs/uiSlice.ts    # global UI state: which job is selected
  components/
    JobForm.tsx / .css        # job creation form
    JobList.tsx / .css        # polling job list
    JobDetail.tsx / .css      # polling job detail + cancel button
    StatusBadge.tsx / .css    # shared status pill used by both list and detail
  types/job.ts                # types mirroring the backend contract
  App.tsx / App.css           # layout shell
  main.tsx                    # entry point, wraps App in <Provider>
__tests__/                    # Vitest + Testing Library tests
```

## Getting started

### Prerequisites

- Node.js ≥ 20
- The backend running (see `../backend/README.md`), by default at `http://localhost:3000`

### Install & run (local)

```bash
cd frontend
cp .env.example .env     # adjust VITE_API_BASE_URL if the backend isn't on localhost:3000
npm install
npm run dev              # http://localhost:5173
```

Production build:

```bash
npm run build            # outputs to dist/
npm run preview          # serve the production build locally, http://localhost:5173
```

### Run with Docker

From inside the `frontend/` directory (make sure the backend is running first).

```bash
cd frontend
docker compose up --build
```

This builds the SPA and serves it via nginx at `http://localhost:5173`. The API base URL is
baked in at build time via the `VITE_API_BASE_URL` build arg (defaults to
`http://localhost:3000`); override it if the backend isn't on the same host:

```bash
VITE_API_BASE_URL=http://your-backend-host:3000 docker compose up --build
```

### Tests

```bash
npm test          # unit/component tests (Vitest + Testing Library)
npm run lint       # eslint
```

## Configuration

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:3000` | Base URL of the backend API |

Because this is a static SPA (no server-side runtime), `VITE_API_BASE_URL` is resolved **at
build time**, not at container start time. If you need to point the same built image at a
different backend URL without rebuilding, rebuild the image with a different
`VITE_API_BASE_URL` build arg, or switch to injecting a small `window.__ENV__` script at
container start if that becomes a requirement.

## Design notes

- **API layer isolation**: every HTTP call goes through `src/api/jobsApi.ts`. Components never
  call `fetch` directly — they use the generated `useXQuery` / `useXMutation` hooks, which is
  also what makes the polling and cache-invalidation behavior declarative instead of hand-rolled
  with `useEffect` + `setInterval`.
- **Polling and cancellation**: `useGetJobsQuery(undefined, { pollingInterval: 3000 })` and
  `useGetJobDetailQuery(jobId, { pollingInterval: isLive ? 2000 : 0 })` both piggyback on RTK
  Query's built-in polling. Polling is subscription-based per query argument, so switching the
  selected job automatically cancels the old subscription's polling and starts a new one — this
  satisfies "periodic polling until completion" and "proper cancellation of previous polling"
  without extra bookkeeping.
- **Global state vs local state**: Redux (`ui` slice) holds only the one piece of state that's
  genuinely global and cross-cutting — which job is currently "active" in the detail pane. Form
  input state (the raw URL textarea) stays local to `JobForm`, since nothing else needs it.
- **Design direction**: a dark, monospace-accented "diagnostics tool" aesthetic — status-coded
  badges (amber/blue/green/red/grey), a ledger-style job list, and a data table for per-URL
  results — chosen to fit a technical utility rather than a marketing page.
