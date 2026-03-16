# Interviewr — Architecture (Electron MVP)

**Last updated:** 2026-03-16

This document describes a recommended architecture for Interviewr’s Electron-based MVP, with an emphasis on secure Electron patterns and clear boundaries between UI code and privileged capabilities.

## Goals

- Keep the app **desktop-first** (Electron) and **voice-first** (mic input, TTS output).
- Minimize Electron security risk by:
  - disabling Node in the renderer
  - using a `preload` script + `contextBridge`
  - using narrow, validated IPC
- Make it easy to evolve:
  - swap STT/TTS/LLM providers
  - optionally add a backend service later

## Non-goals (MVP)

- Multi-process audio DSP pipeline with barge-in/full duplex voice.
- Complex plugin system.

## High-level components

### 1) Electron Main process (privileged)

Responsibilities:

- Owns the application lifecycle, windows, menus, auto-update wiring (optional).
- Hosts **IPC handlers** that perform privileged work:
  - filesystem access (if needed)
  - network calls to commercial AI APIs (recommended)
  - local persistence (e.g., SQLite) if chosen
- Enforces:
  - input validation
  - rate limiting / request budgeting
  - logging and redaction

### 2) Renderer (UI)

Responsibilities:

- The entire UI: JD input, interview screen, feedback report.
- Captures audio via Web APIs (MediaDevices) and displays transcription.
- Does **not** have direct access to:
  - Node.js
  - filesystem
  - secrets

### 3) Preload (bridge)

Responsibilities:

- Exposes a minimal, typed API to the renderer:
  - `startSession()`
  - `submitTurn()`
  - `endSession()`
  - `extractJobDescriptionFromUrl()`
- Uses `contextBridge.exposeInMainWorld()`.
- No business logic; just translation + minimal validation.

### 4) Optional Backend service (later)

Not required for MVP. Introduce if you need:

- centralized auth, session history across devices
- shared analytics
- stronger secret management

## Trust boundaries & data flow

### Core flow (voice interview)

1. Renderer: user enters JD text or a URL.
2. Renderer → Main (IPC): request JD extraction (if URL).
3. Main: fetch + extract + return extracted text.
4. Renderer: user confirms JD and starts interview.
5. Renderer → Main (IPC): create session and request first question.
6. Renderer: plays AI question audio (TTS) + shows caption.
7. Renderer: records user’s answer; uses STT (browser or provider) to produce transcript.
8. Renderer → Main (IPC): submit transcript (auto-send).
9. Main: calls LLM for next question / follow-up decision.
10. Repeat until timeboxed end.
11. Renderer → Main: end session.
12. Main: generate feedback report (LLM) and return structured report.

### Where AI calls should happen (recommended)

- **LLM**: Main process (or backend), never renderer.
  - Reason: keep API keys out of the renderer.
- **STT/TTS**:
  - MVP-friendly: Renderer uses browser-native APIs where possible.
  - Highest consistency: Main calls commercial STT/TTS APIs.

A good hybrid is:

- Renderer records audio (chunks)
- Main does STT via provider (stable results)
- Renderer does TTS locally (or Main returns audio)

## Secrets & configuration

- Never ship API keys in renderer code.
- Preferred strategies:
  1. **Environment variables** at dev time (Main reads them).
  2. **OS keychain** storage for user-provided keys (advanced).
  3. A backend that vends short-lived tokens (later).

If the app is distributed publicly, any bundled secret should be treated as compromised; plan for a backend token exchange if needed.

## Electron security posture (MVP minimum)

- `nodeIntegration: false`
- `contextIsolation: true`
- `sandbox: true` (if feasible)
- Use a `preload` script and expose only a very small API surface.
- Validate and sanitize all IPC inputs.
- Do not load remote content into `BrowserWindow` without careful CSP and navigation controls.

Navigation hardening:

- `setWindowOpenHandler(() => ({ action: 'deny' }))`
- disallow arbitrary `will-navigate` to remote URLs

## IPC API (suggested)

Expose in preload (example shape):

- `jd.extractFromUrl(url: string) -> Promise<{ extractedText: string, warnings?: string[] }>`
- `session.create(payload) -> Promise<{ sessionId: string, firstQuestion: string }>`
- `session.submitTurn(sessionId, { transcript, timestamps, sttConfidence? }) -> Promise<{ nextQuestionText: string, aiTextForDisplay?: string, shouldEnd: boolean }>`
- `session.end(sessionId) -> Promise<{ report: FeedbackReport }>`

Validation rules (Main):

- max JD length
- max transcript length per turn
- max turns/time
- rate limits

## Persistence (MVP options)

- **No persistence**: sessions are ephemeral.
- **Local persistence** (recommended for desktop feel):
  - SQLite (via a safe main-process module), or
  - simple JSON store (acceptable early)

Store:

- session metadata
- transcript
- feedback report

Avoid storing raw audio in MVP unless necessary.

## Logging & telemetry

- Log events in Main with redaction.
- Consider a “copy diagnostics” option for support.
- Free-to-user cost controls rely on:
  - per-session budgets
  - per-day caps
  - consistent summarization to reduce token usage

## Packaging notes

- Local dev runs without signing.
- Distribution:
  - macOS: plan for notarization
  - Windows: plan for code signing

## Future upgrades (post-MVP)

- Full duplex voice + barge-in (WebRTC pipeline)
- On-device STT (Whisper) and/or local LLM where feasible
- Accounts + cloud sync
- Coach mode and exports
