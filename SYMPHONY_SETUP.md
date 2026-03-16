# Symphony (Elixir) — Setup Notes for Interviewr (Windows host)

**Last updated:** 2026-03-16

This repo includes `WORKFLOW.md` configured for Linear project slug `interviewr-aa03cdb0682a`.

This Linear project uses these statuses:

- Backlog (agents should not run): `Backlog`
- Active/workable (agents run): `Todo`, `In Progress`, `Merging`, `Rework`
- Handoff (agents should not run): `Human Review`
- Terminal: `Done`, `Completed`, `Canceled`, `Duplicate`

## What you need locally

- A Linear personal API key exported as `LINEAR_API_KEY`
- Git installed and available on PATH
- Codex CLI installed and available on PATH (for `codex app-server`)
- Elixir/Erlang toolchain to run Symphony Elixir

## Environment variables

Set at minimum:

- `LINEAR_API_KEY`
- `SYMPHONY_WORKSPACE_ROOT` (recommended; a directory where per-issue workspaces will be created)

Notes:

- `WORKFLOW.md` clones this repo via HTTPS (`https://github.com/gpsmith83/interviewr.git`).

## Running Symphony Elixir (reference implementation)

Follow the upstream instructions in `openai/symphony` → `elixir/README.md`.

High-level flow:

1. Clone `openai/symphony`
2. Build/run the Elixir implementation
3. Point it at this repo’s `WORKFLOW.md`

## Windows considerations

- The Elixir reference implementation typically runs hook scripts under a POSIX shell (`bash -lc`).
  - If you run Symphony on Windows, ensure you have a compatible shell available (for example Git Bash), or adjust hooks to PowerShell-only.
- `WORKFLOW.md` includes a PowerShell fallback for cloning and bootstrapping when `pwsh` is available.

## First smoke test

Create a simple Linear issue in state `Todo` with a small docs-only change (e.g., “Add a note to README”).

Success looks like:

- Symphony finds the issue and creates a workspace
- Repo is cloned into the workspace
- Codex app-server launches
- Agent produces a PR or at least makes the requested change with a clear completion note


#### Note
Maybe we can add a flow here that will automatically move from backlog to todo when a ticket has no blockers?