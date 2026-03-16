# Interviewr — API Contracts (MVP)

**Last updated:** 2026-03-16

These contracts describe the small backend that supports the Electron client.

Principles:

- All API keys reside on the backend.
- Renderer never calls providers directly.
- Prefer JSON, explicit error codes, and idempotency where practical.

Base URL examples:

- dev: `http://localhost:<port>`

## Authentication (MVP)

MVP starts unauthenticated.

- Client generates a random **device installation id** (UUID) and sends it as:
  - `X-Interviewr-Install-Id: <uuid>`
- Backend uses this for quotas and abuse control.

## Common types

### Error response

```json
{
  "error": {
    "code": "STRING_CODE",
    "message": "Human readable",
    "details": {}
  }
}
```

### Session settings

```json
{
  "experienceLevel": "intern|junior|mid|senior",
  "interviewType": "behavioral|mixed|technical-lite"
}
```

## 1) JD extraction

### `POST /v1/jd/extract`

Request:

```json
{ "url": "https://example.com/job-post" }
```

Response 200:

```json
{
  "extractedText": "...",
  "warnings": ["optional strings"]
}
```

Errors:

- `URL_FETCH_FAILED`
- `URL_BLOCKED_OR_PAYWALLED`
- `EXTRACTION_EMPTY`

## 2) Sessions

### `POST /v1/sessions`

Creates a session and returns the first question.

Request:

```json
{
  "jobDescription": {
    "sourceType": "pasted|url",
    "sourceUrl": "https://... (optional)",
    "text": "job description text"
  },
  "settings": {
    "experienceLevel": "mid",
    "interviewType": "mixed"
  }
}
```

Response 201:

```json
{
  "sessionId": "sess_...",
  "startedAt": "2026-03-16T00:00:00.000Z",
  "firstQuestion": {
    "id": "q_1",
    "text": "...",
    "intent": "warmup"
  },
  "limits": {
    "maxDurationSeconds": 1200,
    "maxTurns": 20
  }
}
```

Errors:

- `JD_TOO_LARGE`
- `QUOTA_EXCEEDED`

### `POST /v1/sessions/{sessionId}/turns`

Submits the user’s answer (auto-sent transcript) and receives the next AI prompt.

Request:

```json
{
  "turn": {
    "userTranscript": "...",
    "startedAt": "2026-03-16T00:00:00.000Z",
    "endedAt": "2026-03-16T00:00:10.000Z",
    "sttConfidence": 0.92
  }
}
```

Response 200:

```json
{
  "ai": {
    "text": "(optional: for captions/logging)",
    "nextQuestion": {
      "id": "q_2",
      "text": "...",
      "intent": "behavioral",
      "shouldEnd": false
    },
    "pacing": {
      "mode": "normal|accelerate",
      "remainingSecondsEstimate": 800
    }
  }
}
```

Errors:

- `SESSION_NOT_FOUND`
- `TURN_INVALID`
- `TRANSCRIPT_TOO_LARGE`
- `PROVIDER_UNAVAILABLE`

### `POST /v1/sessions/{sessionId}/end`

Ends the interview and generates the feedback report.

Request:

```json
{ "reason": "userEnded|timebox|maxTurns" }
```

Response 200:

```json
{
  "report": {
    "overallSummary": "...",
    "rubricScores": { "communication": 4, "roleKnowledge": 3 },
    "strengths": ["..."],
    "improvements": ["..."],
    "rewriteSuggestions": [
      { "topic": "STAR", "before": "...", "after": "..." }
    ],
    "practicePlan": [
      { "day": 1, "focus": "...", "activity": "..." }
    ],
    "suggestedQuestions": ["..."]
  }
}
```

Errors:

- `SESSION_NOT_FOUND`
- `REPORT_GENERATION_FAILED`
- `PROVIDER_UNAVAILABLE`

## 3) Optional: TTS as a service (if not using browser TTS)

### `POST /v1/tts`

Request:

```json
{ "text": "...", "voice": "default" }
```

Response 200:

- `audio/mpeg` or `audio/wav`

## 4) Quotas & limits

Backend should enforce:

- max interviews per install id per day
- max seconds per interview
- max transcript length per turn
- global rate limits

Return 429 with:

- `QUOTA_EXCEEDED`
