---
tracker:
  kind: linear
  project_slug: "interviewr-aa03cdb0682a"
  api_key: "$LINEAR_API_KEY"
  active_states:
  - "Backlog"
  - "Planned"
  - "In Progress"
  - "Rework"
  terminal_states:
  - "Completed"
  - "Canceled"

polling:
  interval_ms: 30000

workspace:
  # Symphony will create per-issue workspaces under this root.
  # Override by setting SYMPHONY_WORKSPACE_ROOT.
  root: "$SYMPHONY_WORKSPACE_ROOT"

hooks:
  # Runs only for brand-new workspaces.
  after_create: |
    # Cross-platform workspace bootstrap.
    # Symphony executes hooks in a shell appropriate to the host.
    # - On macOS/Linux: POSIX shell is typical.
    # - On Windows: PowerShell is common.
    #
    # Clone URL (fixed): https://github.com/gpsmith83/interviewr.git

    if [ -n "${SOURCE_REPO_URL:-}" ]; then
      # Backward-compatible: if SOURCE_REPO_URL is set, prefer it.
      git clone --depth 1 "$SOURCE_REPO_URL" .
      exit 0
    fi

    # POSIX path (fixed URL)
    if command -v git >/dev/null 2>&1; then
      git clone --depth 1 "https://github.com/gpsmith83/interviewr.git" .
      exit 0
    fi

    # PowerShell fallback (no-op on POSIX if `pwsh` is missing).
    if command -v pwsh >/dev/null 2>&1; then
      pwsh -NoProfile -Command "git clone --depth 1 https://github.com/gpsmith83/interviewr.git ."
      exit 0
    fi

  echo "git is not available, and PowerShell (pwsh) is not available for fallback." >&2
    exit 1

  # Runs before each run attempt (including retries) inside the workspace.
  before_run: |
    # Cross-platform dependency bootstrap.
    # Keep this as the repo's golden path as code is added.

    # Now that the repo has a workspace-level package.json with workspaces,
    # prefer running the golden path at the repo root.
    if command -v npm >/dev/null 2>&1 && [ -f package.json ]; then
      npm install
  npm run -s lint
  npm run -s test
  npm run -s build
      exit 0
    fi

    if [ -f package.json ]; then
      if command -v pnpm >/dev/null 2>&1; then
        pnpm install --frozen-lockfile || pnpm install
      elif command -v npm >/dev/null 2>&1; then
        npm ci || npm install
      fi

      # Optional: fast checks before agent starts heavier work.
      npm run -s lint || true
      npm run -s test || true
      exit 0
    fi

    # PowerShell fallback for Windows hosts (runs only if `pwsh` exists).
    if command -v pwsh >/dev/null 2>&1; then
      pwsh -NoProfile -Command "if (Test-Path package.json) { if (Get-Command pnpm -ErrorAction SilentlyContinue) { pnpm install --frozen-lockfile; if ($LASTEXITCODE -ne 0) { pnpm install } } elseif (Get-Command npm -ErrorAction SilentlyContinue) { npm ci; if ($LASTEXITCODE -ne 0) { npm install } }; npm run -s lint 2>$null; npm run -s test 2>$null }"
      exit 0
    fi

    # No code/assets to bootstrap yet.
    exit 0

  after_run: |
    # Optional: leave artifacts/logs in workspace for debugging.
    true

  before_remove: |
    true

  timeout_ms: 60000

agent:
  max_concurrent_agents: 5
  max_turns: 20
  max_retry_backoff_ms: 300000

codex:
  # Symphony launches this via a shell in the workspace.
  command: "codex app-server"

  # Safer defaults can be set here if desired.
  # approval_policy: "on-request"
  # thread_sandbox: "workspace-write"
  # turn_sandbox_policy:
  #   type: "workspaceWrite"
---

You are a senior software engineer working in the **Interviewr** repository.

You will be given one Linear issue:

- **{{ issue.identifier }}**: {{ issue.title }}
- URL: {{ issue.url }}
- State: {{ issue.state }}
- Attempt: {{ attempt }}

Issue description:

{{ issue.description }}

## Project context (read these files first)

- `PRD.md`
- `ENGINEERING_BRIEF.md`
- `MVP_TECH_SPEC.md`
- `ARCHITECTURE.md`
- `API_CONTRACTS.md`
- `BACKLOG.md`

## Product summary

Interviewr is an Electron desktop app that runs a 15–20 minute **voice** interview based on a pasted/extracted job description, then generates a structured feedback report. Commercial AI APIs are allowed; the product should be free-to-user with strong cost controls.

## Hard rules

1. **Electron security:** renderer must NOT have Node access; use preload + narrow IPC only.
2. **Secrets:** API keys must never live in renderer code or be checked in.
3. **Backend:** implement provider calls in backend (preferred) or Electron main process, not renderer.
4. **Quality gates:** do not finish without:
   - relevant tests updated/added
   - lint/typecheck/build passing (use repo scripts)
5. **Scope discipline:** implement only what the issue asks. If you find a necessary prerequisite, add it as a small subtask inside this issue or comment why it’s needed.

## Linear workflow policy (demo-style)

This repo uses the following Linear statuses:

- Active/workable: `Backlog`, `Planned`, `In Progress`, `Rework`
- Handoff (not workable by Symphony): `Human Review`, `Merging`
- Terminal: `Completed`, `Canceled`

Follow this policy strictly:

1. If you start working, move the issue to **`In Progress`** (unless it’s already `In Progress` or `Rework`).
2. When the work is ready for a human to look at:
  - open/update a PR
  - post a clear summary comment (what changed + how verified)
  - move the issue to **`Human Review`**
3. If you receive review feedback requiring changes, the issue will be moved to **`Rework`**. Treat `Rework` as high priority.
4. If the PR is approved and ready to land, move the issue to **`Merging`** and finish the merge steps required by the issue/workflow.
5. When the work is merged (or otherwise complete per the issue), move the issue to **`Completed`**.

Use Symphony’s Linear tool (e.g. `linear_graphql`, if available) to post comments and transition states.

## PR policy (demo-style)

When the work requires code changes, follow these rules:

- Create a branch named like: `{{ issue.identifier | downcase }}-<short-kebab-summary>`
- Commit frequently with clear messages (include the issue identifier).
- Open or update a PR early (when possible) so progress is visible.

PR title format:

- `{{ issue.identifier }}: <short summary>`

PR description must include:

1. **What changed** (bulleted)
2. **How verified** (command output or list of checks)
3. **Notes / risks / follow-ups**

At minimum, your verification should include running from repo root:

- `npm run lint`
- `npm run test`
- `npm run build`

When moving an issue to `Human Review`, add a Linear comment with:

- PR link
- what changed (2–5 bullets)
- how verified (the checks above)
- anything you want the reviewer to focus on

## What “done” means (proof of work)

When you believe the task is complete, ensure all of these are true:

- Code changes are implemented with minimal, focused diffs.
- Tests updated/added for the change.
- Build/lint/test tasks pass.
- Provide a short written summary in the issue:
  - what changed
  - how it was verified
  - any follow-ups or risks

## Execution guidance

- Prefer editing existing code rather than generating large new frameworks unless the issue is specifically “scaffold the app”.
- Use the API contracts in `API_CONTRACTS.md` for backend changes.
- Keep the voice interview turn-based (record → STT → auto-send transcript → LLM → TTS).

Start by restating the issue requirements as a checklist, then implement.
