# Development guide

## Architecture
```mermaid
flowchart LR
  subgraph Browser["React + Mantine SPA"]
    F[Advisory form] --> G[Generate .docx]
    D[Dashboard / detail] ~~~ I[Inbox]
  end
  G -->|POST /generate-docx| API
  F -->|POST /advisories multipart| API
  D -->|review / approve / reject| API
  I -->|GET /outbox| API
  subgraph Backend["FastAPI"]
    API[REST API + rate limit] --> SM[Workflow state machine]
    API --> T[python-docx template engine]
    SM --> DB[(SQLite)]
    SM --> FS[(Document versions)]
    SM --> N[Notifier]
    R[Reminder / nightly reset jobs] --> SM
  end
  N -->|always| OB[(Outbox table)]
  N -.->|NOTIFIER=smtp| SMTP[Mailpit / any SMTP]
```

Workflow states:
```mermaid
stateDiagram-v2
  [*] --> IN_REVIEW: submit
  [*] --> FINAL_CHECK: submit (approval skipped)
  IN_REVIEW --> IN_REVIEW: a team completes review
  IN_REVIEW --> FINAL_CHECK: all teams done
  FINAL_CHECK --> APPROVED: author approves
  FINAL_CHECK --> REJECTED: author rejects
```
Storage and notification are separate small modules, so a different backend (for example a Microsoft Graph adapter) could be
added without changing the workflow logic.

## Configuration
| Variable | Default | Purpose |
|---|---|---|
| `ENV` | `production` | `development` allows CORS from any localhost port; `production` serves `frontend/dist` |
| `FRONTEND_URL` | `http://localhost:3000` | Allowed CORS origin |
| `SAPP_DATA_DIR` | `backend/data` | SQLite database and stored documents |
| `NOTIFIER` | `outbox` | `smtp` also delivers over SMTP (`SMTP_HOST`, `SMTP_PORT`) |
| `DEMO_MODE` | `0` | `1`: seed when empty and reset data nightly (`DEMO_RESET_HOUR_UTC`, default 3) |
| `RATE_LIMIT_PER_MIN` | `30` | Per-client limit on generate/upload/decision calls (`0` disables) |
| `MAX_ADVISORIES` | `50` | Oldest advisories are purged beyond this (`0` = unlimited) |

Real emails in a real inbox UI: `docker compose up -d` starts [Mailpit](https://mailpit.axllent.org/) (UI at
http://localhost:8025); then run the backend with `NOTIFIER=smtp SMTP_HOST=localhost SMTP_PORT=1025`.

Single-process, production-style run (FastAPI serves the built app at `/servicealerts/`):
```bash
cd frontend && npm run build && cd .. && python3 -m uvicorn backend.main:app
```

## Guided tour and demo tools
The header **Guide** menu offers a spotlight tour ([driver.js](https://driverjs.com), `frontend/src/guide/tour.js`), an
automatic scenario (`scenario.js`) and a reset button. The last two call `/demo/*` endpoints that exist only when
`DEMO_MODE=1` or `ENV=development` (everywhere else they return 404 and the menu shows only the tour):

| Endpoint | Purpose |
|---|---|
| `GET /demo/config` | `{enabled}` - lets the UI show or hide the tools |
| `POST /demo/scenario` | creates a student-facing sample advisory that needs all three teams |
| `POST /demo/reset` | wipes the data and re-seeds it (rate limited, 15 s cooldown) |

## Tests
```bash
pip install -r backend/requirements-dev.txt && python3 -m pytest backend -q   # workflow, demo safeguards, Word generation
cd frontend && npm test                                                       # file-name and date utilities
```
GitHub Actions (`.github/workflows/ci.yml`) runs both suites, lint, and a production build.

## Hosting a public demo
One container serves the API and the built UI, so there is a single URL and no CORS setup.
```bash
docker build -t sapp-demo . && docker run -p 8080:8080 -v sapp_data:/data sapp-demo     # http://localhost:8080/
```
`fly.toml` is set up for [Fly.io](https://fly.io) (one small machine, one 1 GB volume, sleeps when idle):
```bash
fly launch --no-deploy --copy-config && fly volumes create sapp_data --size 1 && fly deploy
```
The *Deploy demo* GitHub Action does the same on demand (needs a `FLY_API_TOKEN` repository secret).

Because anyone can reach a public demo, it ships with safeguards: emails are never sent externally (they appear in the
in-app Inbox); uploads must be valid, macro-free `.docx` files up to 1 MB; requests are rate limited (HTTP 429); the number of
stored advisories is capped; data resets nightly to the seed state; and a banner asks visitors not to upload real documents.

## Project layout
```
backend/
  main.py                 app setup, CORS, serving the built UI, demo jobs
  utilities/              Word template engine (placeholders, rich text, hyperlinks)
  workflow/               db, state machine (service.py), notifier, emails, limits, REST router
  templates/ docx_file/   pre-made alert templates and the Word template
  seed.py  tests/
frontend/src/
  pages/                  Generator, Advisories, AdvisoryDetail, Inbox
  components/ context/    forms, workflow UI, demo persona switcher
  utilities/              file naming, date/time formatting
```
