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

This repo currently contains planning docs and will also contain the application code.

## Development (to be filled in once code exists)

When the code scaffold is added, keep these scripts stable so agents and humans have a single golden path:

- `lint`
- `test`
- `build`
- `dev`

## Symphony / Linear automation

This repo includes `WORKFLOW.md` configured for the Linear project slug:

- `interviewr-aa03cdb0682a`

Symphony uses `WORKFLOW.md` (YAML front matter + prompt template) to run per-issue coding sessions in isolated workspaces.

> Note: the operator must provide `LINEAR_API_KEY` and a `SOURCE_REPO_URL` for workspace cloning.
