---
name: manager-agent-start
description: >
  Initialize or load file-based project memory before starting a task. Use at
  the beginning of every substantial task. On first run, explores the repo,
  interviews the user, creates the .manager-agent/ memory directory with 6 files,
  and adds it to .gitignore. On subsequent runs, loads existing memory with
  lightweight layered loading and outputs a project snapshot. Trigger when the
  user says "/manager-agent-start", "按 manager-agent 工作流", "加载项目记忆",
  "加载项目管理", or mentions initializing project memory, loading project context,
  or starting a task with manager-agent workflow.
---

# Manager Agent — Start / Load Memory

Use this skill at the **beginning** of every substantial task to initialize or
load project memory.

---

## Overview

This is one half of the manager-agent workflow:
- **This skill** (`manager-agent-start`): load or initialize memory **before** work
- **Paired skill** (`manager-agent-update`): update memory **after** work

---

## Definitions

- **Conversation**: one Claude chat session from open to close. Each new chat window = a new conversation.
- **Session counter**: an integer stored in `MEMORY.md` under `## Session Counter`, incremented by 1 on every call to `manager-agent-start` or `manager-agent-update`. Used to track entry aging for pruning.

---

## If `./.manager-agent/` Does NOT Exist — First-Time Initialization

### Step 1 — Explore the Repository (mandatory)

1. Read README.md, CLAUDE.md, AGENTS.md, GEMINI.md, or any project docs
2. Scan directory structure (at least 2 levels deep)
3. Identify tech stack, frameworks, key modules
4. Look for existing issue trackers, TODO comments, test directories

### Step 2 — Inspect Branch Changes (mandatory)

Get all changes that happened on the current branch relative to the main branch:

```bash
git log --oneline -20
git merge-base HEAD main          # find the branch-off point
git diff <merge-base>..HEAD --stat  # all file changes on this branch
```

If `main` doesn't exist, try `master` or `origin/HEAD`. If none exist, use
`git log --oneline -20` alone and skip the diff — grouping will be best-effort
by directory structure instead of actual diff.

Present the changed files grouped by likely feature/area, then ask the user:

> "以下是当前分支相对于主分支的所有改动，请告诉我每组功能的完成状态：
> **[已完成 / 进行中 / 暂停]**
>
> - `src/auth/` (login.ts, token.ts) — ?
> - `src/api/users.ts` — ?
> - ..."

**Do not assume completion status.** Only mark something as done when the user
explicitly confirms it.

### Step 3 — Interview the User (mandatory)

After the user responds to Step 2, ask:

1. What is the project's primary goal?
2. What is the current phase or milestone?
3. Are there known active bugs or issues not visible in the diff?
4. Are there important architectural decisions to record?
5. Are there known risks or concerns?
6. Any context a new contributor would need?

### Step 4 — Create Memory Files

Create `./.manager-agent/` with 6 files. Use the templates in
`templates/` directory of this skill repository as reference.

**Language rule**: generate files in the user's current language. Once created,
the language is fixed — do not change it in later sessions unless the user
explicitly asks. The Project Snapshot output always uses the user's current
conversation language. English technical terms are OK in any language.

The 6 files:

| File | Purpose | Size Target |
|------|---------|-------------|
| `MEMORY.md` | Entry point, load policy, session counter | Short |
| `PROJECT_STATE.md` | Current state, compressed context | < 100 lines |
| `TODO.md` | Active tasks (High/Med/Low) + Done Recently | Short |
| `BUG_HISTORY.md` | Bug index + detailed entries | Grows over time |
| `DECISION_LOG.md` | Decision index + detailed entries | Grows over time |
| `RISK_REGISTER.md` | Risk index + detailed entries | Grows over time |

**MEMORY.md must include a `## Session Counter` section with an integer starting at 1.**
Increment it on every call to either skill.

**TODO.md structure:**
```
## High Priority
- [ ] Task description [LINK-ID if applicable]

## Medium Priority
- [ ] Task description

## Low Priority
- [ ] Task description

## Done Recently (keep last 10)
- [x] Completed task
```

Populate from gathered information. Use `Unknown` for anything you don't know.

### Step 5 — Add to .gitignore

- If `.gitignore` exists and does not contain `.manager-agent/`, append it
- If `.gitignore` does not exist, create it with `.manager-agent/`
- If already present, skip

Reason: project memory may contain security vulnerabilities, unfinished designs,
and internal decisions not meant for public repos.

### Step 6 — Output Snapshot

Output the Current Project Snapshot (see format below).

---

## If `./.manager-agent/` Already Exists — Subsequent Load

### Token-efficient layered loading (in order, stop early if enough context)

**Tier 1 (always read — both files must be short by design):**
- `PROJECT_STATE.md` — current goal, status, active references
- `TODO.md` — active tasks; without this, recommended next steps may conflict with in-progress work

**Tier 2 (read only on the first load of a new conversation, or if Tier 1 references it):**
- `MEMORY.md` — load policy, conventions, session counter; skip on repeat loads within the same conversation

**Tier 3 (index lines only, never full file):**
- `BUG_HISTORY.md`, `DECISION_LOG.md`, `RISK_REGISTER.md` — read index section only.
  Read full entries **only** if a specific ID is referenced in PROJECT_STATE.md
  or directly relevant to the user's current task.

**Git state (always run, cheap):**
```bash
git status --short
git branch --show-current
git log --oneline -5
```

Rules:
- If memory conflicts with actual repo state → trust the repo, flag for update
- **Version check**: on the first load of a new conversation, check if MEMORY.md
  has a `## Session Counter` section. If missing, add it (set to 1). Increment
  the counter. Do not rewrite other MEMORY.md content.
- Output the Current Project Snapshot

**Never read all memory files in full on every task. Stop loading as soon as
you have enough context to output the Project Snapshot.**

---

## Output Format — Current Project Snapshot

```markdown
## Current Project Snapshot

- **Branch**: <current branch>
- **Current goal**: <what we're working toward>
- **Current status**: <on track / blocked / in progress>
- **Relevant files**: <files most likely to be touched>
- **Known bugs**: <active bug IDs and one-line summaries>
- **Open TODOs**: <high/medium priority items>
- **Risks**: <active risk IDs and one-line summaries>
- **Next recommended step**: <what to do next>
```

---

## ID Scheme

```
Format: {TYPE}-YYYYMMDD-NNN

- TYPE: BUG | DEC | RISK
- YYYYMMDD: date the entry was created
- NNN: sequential number, resets daily (001, 002, ...)
- Check existing entries for today to determine next NNN

Examples: BUG-20260606-001, DEC-20260606-002, RISK-20260607-001
```

---

## Accuracy Rules

See `manager-agent-update` for the full list. Core rules that apply here:

1. **Never invent** project context. Use `Unknown` or `Not recorded yet`.
2. Do not mark bugs as `Fixed` unless implemented **and verified**.
3. Keep records concise and factual.

---

## When to Skip

Skip this skill when:
- The task is trivial (single file edit, quick fix)
- The project is a one-off throwaway experiment
- The user explicitly says not to use it

After this skill completes, do your work normally, then use
`manager-agent-update` to save progress.
