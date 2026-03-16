# Interviewr

Interviewr is an Electron desktop app for role-specific AI interview practice.

- Input: job description text (paste) or a job post URL (extract then confirm)
- Experience: ~15–20 minute voice interview (STT + LLM orchestration + TTS)
- Output: structured feedback report + practice plan

## Repository docs

- `PRD.md` — product requirements
- `ENGINEERING_BRIEF.md` — engineering handoff
- `MVP_TECH_SPEC.md` — technical spec
- `ARCHITECTURE.md` — Electron architecture + security boundaries
- `API_CONTRACTS.md` — backend API contracts
- `BACKLOG.md` — epics and tickets
- `WORKFLOW.md` — Symphony workflow contract (Linear)

## Status

This repo contains planning docs and a scaffolded codebase:

- `apps/renderer` — Angular renderer
- `apps/desktop` — Electron desktop container
- `apps/backend` — Node/TypeScript backend

## Development

Run development commands from the **repo root** (recommended and expected):

- `npm run dev` — starts backend + Angular dev server + Electron
- `npm run lint`
- `npm run test`
- `npm run build`

Notes:

- Running `npm run dev` from `apps/desktop` alone isn’t expected to work unless the Angular dev server is already running.

- `lint`
- `test`
- `build`
- `dev`

## Symphony / Linear automation

This repo includes `WORKFLOW.md` configured for the Linear project slug:

- `interviewr-aa03cdb0682a`

Symphony uses `WORKFLOW.md` (YAML front matter + prompt template) to run per-issue coding sessions in isolated workspaces.

> Note: the operator must provide `LINEAR_API_KEY` for Linear access. `WORKFLOW.md` clones this repo via a fixed HTTPS URL.
