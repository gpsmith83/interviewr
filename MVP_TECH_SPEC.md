# Interviewr — MVP Technical Spec (Voice Interview)

**Last updated:** 2026-03-16

## 0) Purpose

This document translates the product requirements in `PRD.md` into an implementation-ready specification for the MVP.

MVP headline: **Paste/confirm a job description → complete a 15–20 minute voice interview in an Electron desktop app → receive a structured feedback report.**

Business constraint: **the product should be free to users.** The implementation **may use commercial AI APIs** (LLM/STT/TTS), so we need strong cost controls.

## 1) MVP Contract (what must be true)

### Inputs

- Job description:
  - pasted text OR extracted from a URL then user-confirmed
- Candidate settings:
  - experience level
  - interview type (behavioral / mixed / technical-lite)
- Candidate responses:
  - voice via browser mic (primary)

### Outputs

- A completed interview session with:
  - transcript (with timestamps)
  - optional audio segment metadata
- A feedback report:
  - summary, strengths, gaps vs JD, rubric, rewrite suggestions, and practice plan

### Error modes

- Mic permission denied / no audio device
- Speech-to-text fails / low confidence
- Model/provider transient failures
- URL extraction blocked

## 2) Architecture (logical)

### Components

- **Electron client**
  - JD entry + confirmation
  - Voice interview UI (mic control, captions, playback)
  - Feedback report UI
- **Backend API**
  - Session creation / state
  - JD URL ingestion & extraction
  - Orchestration: interview turn-taking, pacing, summarization
  - Feedback report generation
- **LLM + speech providers**
  - STT (speech-to-text)
  - TTS (text-to-speech)
  - LLM (interview + feedback)
- **Storage**
  - Sessions, transcripts, reports
  - (Optional) audio blobs; can be deferred

### Key design choice: voice ≠ “streaming chat”

We still treat the interaction as **turn-based** (question → answer → next question), but the transport is audio + transcript.

## 3) Client UX / State Machine (voice interview)

### States

1. `idle` (pre-session)
2. `requesting_mic_permission`
3. `ready_to_record`
4. `recording_user_answer`
5. `transcribing`
6. `sending_turn`
8. `ai_thinking`
9. `ai_speaking`
10. `ended`

### UX requirements

- Always show:
  - current question (text)
  - elapsed time + “target remaining” indicator
  - transcript so far
- Recording:
  - big Start/Stop button
  - visual indicator (level meter)
- Desktop permission handling:
  - show clear instructions when mic access is denied at OS level
  - provide a “Retry mic access” action
- Auto-send transcript (MVP):
  - after STT returns, immediately send the transcript as the user turn.
  - show the transcript in the UI as it’s sent.
  - (Nice-to-have) allow “Edit last answer and resend” if the user notices a transcription error.

## 4) Interview Orchestration

### Interview plan object

At session start, generate an **interview plan** from the JD:

- role title guess
- top competencies (e.g., 6–10)
- question pool by type
- pacing parameters (max questions, max follow-ups)

### Turn-taking policy

- Aim for 7–9 questions total including warm-up and closing.
- Follow-ups:
  - 0–2 per core question
  - only when needed (vague answer, missing evidence, contradictions)
- Summarize periodically:
  - after every 2–3 answers, produce an internal “session summary” to keep context small and control cost.

### Timeboxing

- Maintain `target_end_time = start + 20m` with a soft target of 15m.
- If behind schedule:
  - reduce follow-ups
  - ask shorter prompts
  - skip lower-priority competencies

## 5) AI Prompting (high level)

### System prompt (interviewer)

- Persona: professional interviewer (friendly, direct)
- Must ground questions in JD and user-provided context
- Must avoid illegal/protected-class questions
- Must keep pacing to 15–20 minutes
- Must produce a JSON “turn result” including:
  - `next_question`
  - `question_intent`
  - `should_follow_up`
  - `follow_up_question` (optional)
  - `pacing_adjustment` (e.g., accelerate/normal)

### Feedback prompt

- Inputs:
  - JD
  - interview plan
  - transcript OR rolling summaries + selected quotes
- Output: structured report (JSON) matching the report UI.

## 6) API Surface (stack-agnostic)

### `POST /api/jd/extract`

- Request: `{ url: string }`
- Response: `{ extractedText: string, warnings?: string[] }`
- Notes:
  - Server-side fetch + readability extraction.
  - Return “needs confirmation” view in UI.

### `POST /api/sessions`

- Request:
  - `{ jdText: string, sourceUrl?: string, experienceLevel: string, interviewType: string }`
- Response:
  - `{ sessionId: string, firstQuestion: string, interviewPlanSummary: object }`

### `POST /api/sessions/{id}/turns`

- Request (MVP recommendation: send transcript text, not raw audio):
  - `{ userTranscript: string, clientTimestamps?: { startedAt, endedAt }, sttConfidence?: number }`
- Response:
  - `{ aiText: string, nextQuestionText: string, shouldEnd: boolean }`

### `POST /api/sessions/{id}/end`

- Response:
  - `{ report: FeedbackReport }`

## 7) Speech (MVP approach)

### MVP recommendation

- Use Chromium (Electron) audio capture.
- STT options:
  1. Browser-native (Web Speech API) where supported
  2. Commercial STT API (server-side) for consistent quality
- TTS options:
  1. Browser-native `speechSynthesis` (fast, free, variable voices)
  2. Commercial TTS API for consistency

### LLM

- Commercial LLM API is acceptable.
- Keep prompts short via rolling summaries.
- Prefer structured outputs (JSON) to reduce retries.

### Why not “full duplex” streaming voice in MVP

Full duplex real-time voice (interruptions, barge-in, partial streaming) is doable but increases:

- complexity (WebRTC, jitter buffers)
- cost (continuous streaming)
- UX edge cases

MVP can still feel real with turn-based voice + fast STT/TTS.

## 8) Data Model (minimum)

### InterviewSession

- `id`
- `createdAt`
- `jdText`
- `sourceUrl?`
- `mode = voice`
- `experienceLevel`
- `interviewType`
- `durationSeconds`

### Message (transcript)

- `id`
- `sessionId`
- `role = user | ai`
- `text`
- `timestamp`
- `metadata?`:
  - `sttConfidence?`
  - `audioRef?` (optional)

### FeedbackReport

- `sessionId`
- `overallSummary`
- `rubricScores` (competency → score)
- `strengths[]`
- `improvements[]`
- `rewriteSuggestions[]`
- `practicePlan[]`

## 9) Edge Cases to Handle

- Mic denied → offer fallback: typed answer for that turn.
- Silence / no speech detected → prompt user to retry.
- Browser STT not supported → typed-answer fallback (and keep TTS if available).
- Very long answers → client warns, server summarises.
- Profanity / unsafe content → refuse or redirect.
- URL extraction failures → paste flow.

## 10) Observability & Cost Controls

- Log per session:
  - duration
  - question count
  - completion
  - STT failures
  - average latency per turn
  - token/cost estimates
- Hard limits:
  - max turns
  - max transcript length (summarize)
  - max time

### Free-to-user guardrails (recommended MVP)

- Daily/weekly interview limits per IP or anonymous user token
- Optional lightweight sign-in to reduce abuse
- Token budgets per session (interview + report)
- Force summarization checkpoints
- Rate limiting + basic bot protection

## 11) Testing

- Unit tests (backend):
  - JD extraction parser
  - interview plan generator
  - report JSON schema validation
- Integration smoke:
  - create session → submit 2 turns → end → report produced
- Manual QA checklist:
  - mic permission flows
  - re-record
  - transcript editing
  - audio playback

## 12) Security & Privacy

- Don’t request sensitive PII.
- If storing transcripts/audio:
  - encrypt at rest
  - define retention policy
- Provide “Delete session” endpoint when accounts arrive.

## 13) Packaging & Updates (Electron-specific)

### MVP packaging target

- Windows: packaged installer
- macOS: packaged `.app` (distribution format can be decided later)

### Signing / notarization

- Not required for local development from source.
- For public distribution, plan for:
  - macOS notarization
  - Windows code signing

### Auto-updates

- Can be deferred for MVP.
- If deferred, include an in-app “Check for updates” placeholder and version display.
