# Interviewr — MVP Backlog (Electron + Small Backend)

**Last updated:** 2026-03-16

This backlog is prioritized for an MVP that’s voice-first and free-to-user, with commercial AI APIs allowed.

## Epics (MVP)

- **E1 Electron app scaffold (secure)**
- **E2 Backend scaffold + API contracts**
- **E3 JD ingestion (paste + URL extract)**
- **E4 Voice capture + STT + auto-send**
- **E5 Interview orchestration (pacing + follow-ups + summarization)**
- **E6 TTS playback + captions**
- **E7 Feedback report generation + UI**
- **E8 Cost controls + abuse prevention**
- **E9 Packaging (macOS/Windows) + release process**
- **E10 Observability + analytics**

---

## Sprint 0 (Spikes) — 3–5 days

### T0.1 End-to-end voice loop spike

**Goal:** demonstrate: record → STT → LLM → next question → TTS playback.

**Acceptance criteria:**

- Can complete 3 turns end-to-end.
- Latency measured for: STT, LLM, TTS.
- Transcript shown and auto-sent.

### T0.2 Provider selection + cost estimate

**Acceptance criteria:**

- Pick initial providers/models for LLM/STT/TTS.
- Estimate per-interview cost (avg + worst-case) and define budgets.

### T0.3 Electron security baseline spike

**Acceptance criteria:**

- `nodeIntegration:false`, `contextIsolation:true`
- Preload exposes a minimal API
- IPC validation demo

---

## Sprint 1 (Foundation)

### E1 Electron app scaffold (secure)

- **T1.1** Create Electron app skeleton with main/renderer/preload structure
  - AC: app launches; renderer has no Node; preload API present.
- **T1.2** Implement IPC layer with request/response patterns and input validation
  - AC: invalid payloads rejected; errors surfaced in UI.
- **T1.3** Add UI routing for: Start → Interview → Report
  - AC: navigation works; state persists within session.

### E2 Backend scaffold + API contracts

- **T1.4** Create backend service skeleton (REST) following `API_CONTRACTS.md`
  - AC: health endpoint; `/v1/sessions` returns dummy first question.
- **T1.5** Add configuration + secrets handling for provider keys
  - AC: keys loaded from env; never returned to client.

### E3 JD ingestion (paste + URL extract)

- **T1.6** UI: JD paste with validation and size limits
  - AC: prevents empty/over-limit submissions.
- **T1.7** Backend: `/v1/jd/extract` fetch + readability parse
  - AC: extraction returns text for a known test URL; fallback error codes.
- **T1.8** UI: URL extract preview + user confirmation
  - AC: extracted text is editable and must be confirmed.

### E4 Voice capture + STT + auto-send

- **T1.9** Renderer: mic permission handling + record/stop UI
  - AC: clear states; handles denied permissions.
- **T1.10** STT integration (initial provider)
  - AC: transcript returned for a test audio clip.
- **T1.11** Auto-send transcript turn to backend
  - AC: transcript sent immediately after STT completes.

---

## Sprint 2 (Core experience)

### E5 Interview orchestration (pacing + follow-ups + summarization)

- **T2.1** Backend: interview plan generation from JD
  - AC: returns structured competencies + question plan.
- **T2.2** Backend: turn handler that chooses next question and follow-ups
  - AC: follow-up triggers on vague answers.
- **T2.3** Backend: pacing/timebox enforcement (15–20 min)
  - AC: accelerates when behind schedule; ends when timebox hit.
- **T2.4** Backend: summarization checkpoints
  - AC: transcript is summarized every N turns; context stays bounded.

### E6 TTS playback + captions

- **T2.5** Renderer: play AI question via TTS + show captions
  - AC: audio plays; caption text always shown.
- **T2.6** Fallback behavior
  - AC: if TTS fails, text-only continues.

### E7 Feedback report generation + UI

- **T2.7** Backend: `/v1/sessions/{id}/end` generates structured report JSON
  - AC: report validates schema; includes required sections.
- **T2.8** Renderer: report UI
  - AC: renders summary, rubric, strengths, improvements, plan.
- **T2.9** Export/copy
  - AC: user can copy report to clipboard.

---

## Sprint 3 (Hardening + Release)

### E8 Cost controls + abuse prevention

- **T3.1** Quotas per install id + IP
  - AC: 429 with `QUOTA_EXCEEDED`.
- **T3.2** Token/time budgets per session
  - AC: hard stop or accelerated mode when budget hit.

### E10 Observability + analytics

- **T3.3** Backend structured logs + cost attribution per session
  - AC: logs include sessionId, provider latency, estimated cost.
- **T3.4** Minimal analytics events
  - AC: start, completion, duration, errors.

### E9 Packaging + release

- **T3.5** Windows packaging pipeline
  - AC: produces installable artifact.
- **T3.6** macOS packaging pipeline
  - AC: produces `.app` artifact for internal distribution.

---

## Nice-to-haves (post-MVP)

- Edit/rerun last answer
- Session history UI
- Login + cloud sync
- PDF export
- Barge-in / interruption
