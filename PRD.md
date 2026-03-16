# Interviewr — Product Requirements Document (PRD)

**Document owner:** Product

**Last updated:** 2026-03-16

## 1) Summary

Interviewr is a desktop app (Electron) that helps candidates practice interviewing for a specific role. A user can paste a job description (JD) or provide a link to a job posting, then complete a structured AI-led interview that lasts ~15–20 minutes. At the end, the AI produces actionable feedback (strengths, gaps, suggested answers, and a practice plan).

## 2) Problem / Opportunity

Candidates often struggle to:

- Identify what a role actually prioritizes from a long JD.
- Practice under realistic time pressure with evolving follow-up questions.
- Get timely, concrete feedback comparable to a human interview.

Interviewr provides realistic, role-specific practice and candid, structured feedback in minutes.

## 3) Goals and Non-Goals

### Goals

- Enable a user to start a role-specific practice interview in under 2 minutes.
- Deliver a 15–20 minute AI interview experience with natural follow-ups.
- Provide clear, helpful post-interview feedback and next steps.
- Make it easy to repeat interviews and track improvement over time.

### Non-Goals (initially)

- Replacing real hiring interviews or providing hiring decisions.
- Verifying identity, proctoring, or detecting cheating.
- Guaranteed accuracy of company-specific processes.
- Deep integration with ATS/HCM systems.
- Building the MVP under a strict “no paid services” constraint (commercial AI APIs are allowed; the product can still be free to users).

## 4) Target Users & Personas

### Primary persona: Active job seeker

- Wants targeted practice before real interviews.
- Needs feedback that’s specific to the JD and their answers.

### Secondary persona: Career switcher / student

- Needs help translating experience into relevant examples.
- Benefits from coaching and vocabulary aligned with the role.

### Tertiary persona (later): Career coach

- Wants to run sessions with clients and export notes.

## 5) Key Use Cases / User Stories

1. **Paste JD and start**
   - As a candidate, I paste a job description and start an interview quickly.
2. **Link to a posting**
   - As a candidate, I provide a URL and the app extracts the job description.
3. **Role-specific interview**
   - As a candidate, I answer questions tailored to the responsibilities and qualifications.
4. **Follow-ups and probing**
   - As a candidate, I receive follow-up questions when my answer is vague.
5. **Feedback report**
   - As a candidate, I receive a structured review and recommendations.
6. **Retry and improve**
   - As a candidate, I can repeat an interview and see deltas.

## 6) Scope (MVP)

### 6.1 Core flow

1. App launch → “Start interview”
2. JD input (paste text) OR job-post URL
3. Optional: user adds context
   - Resume paste/upload (optional for MVP; paste text is simplest)
   - Experience level (intern/junior/mid/senior)
   - Interview type (screening / behavioral / technical / mixed)
4. Interview session (15–20 minutes)
5. Post-interview feedback report
6. Save session to user account (optional sign-in for MVP; see assumptions)

### 6.2 Interview experience requirements

- Interview feels like a real recruiter/hiring manager flow:
  - Warm-up question
  - 6–10 main questions depending on depth
  - Follow-ups based on candidate responses
  - Time pacing to finish within 15–20 minutes
- Question types supported in MVP:
  - Behavioral (STAR)
  - Role knowledge
  - Situational
  - Light technical (conceptual) — deeper coding can be later
- Input modes (MVP):
  - **Voice interview (browser mic) with live transcription**
  - (Optional) Text chat later

### 6.3 Feedback report requirements

Feedback should include:

- **Overall assessment**: concise summary and confidence.
- **Role fit map**: key JD competencies vs. evidence in answers (good / partial / missing).
- **Top strengths** (3–5 bullets).
- **Top improvement areas** (3–5 bullets) with examples of better phrasing.
- **Missed opportunities**: what the candidate could have mentioned.
- **Answer coaching**: STAR structure guidance for 1–2 answers.
- **Practice plan**: 7-day plan with suggested topics.
- **Suggested questions to ask the interviewer** (tailored to role).

## 7) Out of Scope (MVP)

- Live collaborative interviews with other humans.
- Real-time code execution environments.
- Company-specific question banks that imply insider knowledge.
- Automated resume scoring or hard pass/fail.

## 8) Assumptions

- MVP can start as **unauthenticated** with a simple “download report” option, OR require a lightweight email login to save results.
- Job-post URL extraction will work for a subset of common websites; if blocked, user will be asked to paste the JD text.
- Model usage costs are acceptable for ~20 minute sessions with guardrails.
- The product experience can be **free to users**, while the backend may rely on **commercial AI APIs** (LLM / STT / TTS). We must implement usage limits and cost controls.

## 9) Success Metrics (MVP)

### Activation

- % of visitors who start an interview
- Time from landing → first question

### Engagement

- Interview completion rate
- Median interview duration (target 15–20 minutes)
- Follow-up depth (avg follow-ups per main question)

### Satisfaction & value

- Post-session rating (thumbs or 1–5)
- % who run a second interview within 7 days
- Self-reported confidence improvement

### Business (if monetized)

- Trial-to-paid conversion
- Cost per completed interview
- Gross margin per interview

## 10) Functional Requirements

### 10.1 JD ingestion

- Paste text input with character count and validation.
- URL input:
  - Fetch page content
  - Extract readable JD text (strip nav/ads)
  - Show extracted text to user for confirmation/edit
- Error handling:
  - If fetch fails (CORS, blocked, paywall), prompt for paste.

### 10.2 Interview session

- Create session with:
  - JD text
  - selected interview type
  - experience level
  - timestamp
- Real-time conversation UI (voice-first):
  - “Start recording” / “Stop” controls and mic permission handling
  - Live transcription view for the candidate (auto-sent by default)
  - Optional “Undo / edit last transcript” (nice-to-have)
  - AI speaks questions out loud (TTS) and also shows text captions
  - “End interview” button
  - “Skip question” option
  - “I don’t know” guidance
- Timebox:
  - target 15–20 minutes
  - pacing logic (see Section 12)

### 10.3 Feedback generation

- Generate report once interview ends.
- Display report in the UI.
- Export options:
  - Copy to clipboard
  - Download as PDF (can be v1.1 if not in MVP)

### 10.4 Accounts (optional MVP)

- If accounts exist:
  - Email + magic link or OAuth
  - Session history
  - Re-run interview with same JD

## 11) Non-Functional Requirements

- **Performance:** first page load < 3s on average broadband; interview responses begin streaming within a few seconds.
- **Audio latency:** AI voice responses should start within a few seconds; partial playback is acceptable as long as it’s intelligible.
- **Reliability:** handle transient model/API failures with retries and clear messaging.
- **Security & privacy:**
  - Do not expose candidate content publicly.
  - Encrypt at rest if storing transcripts.
  - Clear retention policy.
- **Compliance:** publish Terms & Privacy; avoid storing sensitive data unnecessarily.
- **Accessibility:** keyboard navigation; proper contrast; screen reader support for core flow.
- **Desktop packaging:** support macOS and Windows packaging for distribution; code signing/notarization can be deferred for early internal testing.

## 12) Experience Design — Interview Structure & Pacing

### Interview structure (default)

- 1 warm-up question (1–2 minutes)
- 5–7 core questions (2–3 minutes each including follow-ups)
- 1 closing question (candidate questions + wrap-up)

### Pacing rules

- Cap follow-ups per core question (e.g., 1–2) unless user opts into “deep dive”.
- If user responses are very long, the agent should summarize and move on.
- Keep the interview within 15–20 minutes by:
  - reducing question count
  - reducing follow-up depth
  - tightening prompts

## 13) Content & AI Behavior Requirements

- Ground questions in the provided JD. Avoid hallucinating tool stacks or company details not present.
- Use a consistent interviewer persona (e.g., friendly recruiter or hiring manager).
- Ask clarifying questions when needed.
- Provide constructive, non-judgmental feedback.
- Avoid disallowed content (e.g., protected-class questions, illegal hiring questions).

## 14) Safety & Policy Guardrails

- Avoid asking for sensitive personal data (SSN, health info, etc.).
- Disallow discriminatory content.
- If user shares highly sensitive info, advise removing it and continue.
- Include disclaimers:
  - “Practice tool, not hiring advice.”
  - “Feedback is generated and may be imperfect.”

## 15) Data Model (conceptual)

### Entities

- **JobDescription**
  - id
  - sourceType: pasted | url
  - sourceUrl (optional)
  - text
  - extractedAt
- **InterviewSession**
  - id
  - jobDescriptionId
  - createdAt
  - mode: voice (mvp)
  - experienceLevel
  - interviewType
  - transcript (messages, including timestamps)
  - audioArtifacts (optional; e.g., stored user audio segments)
  - durationSeconds
- **FeedbackReport**
  - id
  - interviewSessionId
  - summary
  - rubricScores (competency → score)
  - strengths
  - improvements
  - practicePlan

## 16) MVP UX Screens

- Landing / marketing
- Start interview
  - JD paste / URL
  - settings (type, level)
- Interview chat
- Feedback report
- (Optional) History

## 17) Milestones

- **M0:** clickable prototype in Figma (flow + key copy)
- **M1:** MVP JD paste → interview → feedback (no accounts)
- **M2:** add URL ingestion + better extraction + session saving
- **M3:** report export + basic analytics

## 18) Open Questions

- Should MVP require sign-in to view full feedback?
- Which interview types are prioritized (behavioral vs mixed vs technical)?
- Do we support resume paste/upload in MVP?
- What tone/persona options (strict vs friendly) are desired?
- What is the initial monetization model (free, credits, subscription)?

## 19) Risks & Mitigations

- **Model cost overruns:** cap token usage; summarize mid-session.
- **Poor extraction from URLs:** show extracted preview and allow manual fix.
- **Unhelpful feedback:** enforce structured rubric; include examples and rewriting.
- **User trust/privacy:** clear policy, minimal retention, opt-out of saving.

---

### Appendix A: Candidate-facing disclaimers (draft copy)

- “Interviewr is a practice tool. It doesn’t guarantee interview outcomes.”
- “Avoid sharing sensitive personal information. You can paste only what’s relevant.”

### Appendix B: Example feedback rubric (draft)

- Communication clarity
- Role knowledge
- Evidence/examples quality
- Problem solving
- Depth and specificity
- Structure (STAR) for behavioral answers
