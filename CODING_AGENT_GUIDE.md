# Interviewr — Coding Agent Guide

**Last updated:** 2026-03-16

This guide is optimized for coding agents executing Linear issues via Symphony.

## Read first

- `ENGINEERING_BRIEF.md`
- `ARCHITECTURE.md`
- `API_CONTRACTS.md`

## Non-negotiables (security + architecture)

- Renderer must **not** have Node access.
- Use **preload + contextBridge** and narrow IPC.
- Keep API keys and secrets out of renderer code and out of git.
- Provider calls (LLM/STT/TTS) should be performed by:
  - backend (preferred), or
  - Electron main process

## MVP invariants

- Electron desktop app (macOS + Windows)
- Voice interview with auto-send transcript per answer
- 15–20 minute pacing
- Feedback report with rubric + practice plan

## Verification expectations

Before marking an issue complete:

- Add/adjust tests for behavior changes.
- Run lint + test + build.
- Provide proof (logs/CI output) in the issue comment.

## Cost controls

Because the product is free-to-user but uses paid AI APIs:

- enforce quotas
- summarize to control tokens
- cap duration/turns

## If you’re unsure

Prefer smaller diffs and ask for clarification by leaving a clear comment on the Linear issue explaining uncertainties and proposing options.
