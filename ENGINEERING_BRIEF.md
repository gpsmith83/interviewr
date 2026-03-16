# Interviewr — Engineering Brief (MVP)

**Last updated:** 2026-03-16

This is the engineering handoff companion to `PRD.md`, `MVP_TECH_SPEC.md`, and `ARCHITECTURE.md`.

## Checklist: what MVP must deliver

- Electron desktop client (macOS + Windows)
- JD input: paste text + URL extraction (with user confirmation)
- Voice interview (~15–20 minutes)
  - auto-send transcript per turn
  - follow-ups and pacing
  - TTS playback + captions
- Post-interview feedback report (structured, actionable)
- Small backend service for:
  - JD URL extraction
  - session orchestration and persistence
  - LLM/STT/TTS provider calls (keys never in renderer)
- Cost controls so experience can be free-to-user

## MVP decisions (locked for estimates)

- **Client:** Electron (Chromium) with secure defaults (see `ARCHITECTURE.md`).
- **Backend:** small HTTP API (REST) with a single service.
- **AI providers:** commercial APIs allowed; pick one set for implementation (LLM + STT + TTS).
- **Auth:** optional for MVP; start with anonymous device identifier + rate limits. Add login later if abuse/cost requires.
- **Persistence:** backend stores sessions, transcripts, and reports. Audio storage is optional / deferred.

## Non-functional constraints

- **Latency:** target < ~3–5 seconds between “stop speaking” and AI voice response beginning.
- **Reliability:** gracefully degrade to text-only if TTS fails; allow typed fallback if STT fails.
- **Security:** renderer has no secrets; narrow IPC; backend keyed secrets.
- **Cost controls:** per-device / per-IP daily quotas, session budgets, summarization checkpoints.

## Milestones (suggested)

### M0 — Spikes (3–5 days)

- End-to-end voice loop demo (record → STT → LLM → TTS).
- Cost envelope measurement (per interview).
- Electron security posture validated.

### M1 — MVP Alpha (1–2 sprints)

- Electron UI: start → interview → report.
- Backend: sessions + orchestration + provider adapters.
- Basic packaging for macOS/Windows (no signing required for internal).

### M2 — MVP Beta (1 sprint)

- URL extraction robustness.
- Better pacing and summarization.
- Abuse protection and quotas.
- Telemetry dashboards.

## Acceptance criteria (MVP)

- A new user can complete a voice interview and receive a report within one session.
- Interview ends within 15–20 minutes for typical use.
- Report includes: summary, strengths, improvements, JD competency gaps, practice plan.
- If STT fails, user can continue via typed answers.
- If TTS fails, user can continue with on-screen text.

## Out of scope (MVP)

- Barge-in / interruption handling
- On-device model inference
- Accounts + cloud sync
- Real-time coding exercises

## Repo docs

- `PRD.md` — product intent and scope
- `MVP_TECH_SPEC.md` — implementation spec
- `ARCHITECTURE.md` — Electron boundaries and security
- `API_CONTRACTS.md` — backend endpoints and schemas
- `BACKLOG.md` — epics and tickets
- `WORKFLOW.md` — Symphony workflow contract (Linear polling + Codex app-server prompt)
