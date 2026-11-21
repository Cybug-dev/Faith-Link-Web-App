---
name: manager-agent-update
description: >
  Update file-based project memory after completing a task. Inspects actual
  changes via git diff, proposes categorized updates (state changes, new
  entries, memory pruning), and asks the user to confirm each category
  before writing. Outputs a work summary. Trigger when the user says
  "/manager-agent-update", "更新项目记忆", "保存进度", "执行 /manager-agent-update",
  or mentions updating project memory, saving work progress, pruning memory,
  or ending a task with manager-agent workflow.
---

# Manager Agent — Update Memory

Use this skill at the **end** of every substantial task to update project memory.

---

## Overview

This is one half of the manager-agent workflow:
- **Paired skill** (`manager-agent-start`): load or initialize memory **before** work
- **This skill** (`manager-agent-update`): update memory **after** work

---

## Workflow

### Step 1 — Inspect Actual Changes

```bash
git status --short
git log --oneline -3
git show --stat HEAD
```

- `git show --stat HEAD` shows only the **last commit's** changed files — not the entire project diff.
- If there are **uncommitted changes** (shown by `git status`), also run `git diff --stat` (stat only, no full diff).
- **Never run `git diff` without `--stat`.** Full diffs of large projects waste hundreds of tokens.
- If you need to understand a specific change in detail, run `git show HEAD -- <specific-file>` for that file only.

### Step 2 — Categorize Proposed Updates

Organize all proposed changes into three categories:

**Category 1 — State Updates:**
Changes to existing content in PROJECT_STATE.md and TODO.md.

```
### Category 1: State Updates
- PROJECT_STATE.md: Change status "In progress" → "Auth module complete"
- TODO.md: Mark done "Implement auth middleware"
- PROJECT_STATE.md: Add recently completed "Rate limit Redis store"
```

**Category 2 — New Entries:**
New bugs, decisions, or risks discovered during the task.

```
### Category 2: New Entries
- BUG_HISTORY.md: New BUG-20260606-001 "Session token not refreshed"
- DECISION_LOG.md: New DEC-20260606-001 "Use refresh token rotation"
```

**Category 3 — Memory Pruning** *(only include if any detail file exceeds 150 lines)*:
Archiving resolved entries, compacting old entries, removing stale data.

```
### Category 3: Memory Pruning
- BUG-20260520-003: resolved, session delta > 3 → compact to one-line summary
- BUG-20260510-001: already compacted, session delta > 5 → propose removal
```

### Step 3 — User Confirmation (single round)

Present all applicable categories together in one message, then ask once:

```
Confirm all? [y/n/modify] — or reply per-category: "1:y 2:n 3:y"
```

- `y` → apply all categories
- `n` → skip all
- `modify` → user includes adjustments in the same reply (e.g. "modify: drop the DECISION entry, apply the rest"); apply immediately, do not re-present for confirmation
- `1:y 2:n 3:y` style → apply per-category selectively

**One confirmation round only. Do not ask separately per category.**

### Step 4 — Write Approved Changes

After confirmation, update only the relevant files. Do not touch unrelated files.

### Step 5 — Output Work Summary

```
## Work Summary

- **Completed**: <what was done>
- **Changed files**: <list of files modified>
- **Tests/checks**: <what was run, or "Tests not run">
- **Memory updated**: <which memory files were updated>
- **Remaining bugs**: <still-open bugs>
- **Remaining risks**: <still-active risks>
- **Next step**: <recommended next action>
```

---

## ID Scheme

For creating new entries:

```
Format: {TYPE}-YYYYMMDD-NNN

- TYPE: BUG | DEC | RISK
- YYYYMMDD: Date the entry was created
- NNN: Sequential number, resets daily (001, 002, ...)
- Check existing entries for today to get the next NNN

Examples: BUG-20260606-001, BUG-20260606-002, DEC-20260607-001
```

---

## Pruning Strategy

Pruning is proposed as Category 3 only when a detail file exceeds 150 lines.

### Entry Lifecycle

Active → Resolved → Archived → Compacted → Removed

### Compaction (automatic)

When any detail file (BUG_HISTORY.md, DECISION_LOG.md, RISK_REGISTER.md)
exceeds **150 lines**:

- Identify archived entries whose session counter delta (current counter minus the counter value when closed) exceeds 3
- Replace their full entries with one-line summaries in the Archived Index:
  ```
  BUG-20260606-001: Session token not refreshed on expiry — Fixed
  ```
- List compaction items in Category 3 under a **"Auto-compact (no approval needed)"** sub-header — they will be applied regardless of the confirmation response
- List deletion candidates under a **"Requires approval"** sub-header — these are only applied if the user confirms

### Deletion (requires user confirmation)

- Propose removing archived entries whose session counter delta since compaction exceeds 5
- **Deletion always requires explicit user confirmation**
- Always keep at least the 20 most recent archived entries

### TODO.md Pruning

- Move completed items to "Done Recently" (keep last 10)
- Remove items from "Done Recently" with session counter delta > 5

### PROJECT_STATE.md

- Target: under 100 lines
- If too long, move detailed context into relevant detail files

---

## What to Update (by file)

### PROJECT_STATE.md
Update: current goal, status, recently completed, in-progress, blocked items,
active references, next recommended step, last updated timestamp.

### TODO.md
- Mark completed items as done, move to "Done Recently"
- Add new tasks discovered during the work
- Link to bug/decision/risk IDs when applicable

### BUG_HISTORY.md
- New bugs found → create entry with Active Bug Index reference
- Bugs fixed → update status to Fixed, add fix details and verification
- Bugs reopened → append to existing entry, change status back to Active

### DECISION_LOG.md
- New decisions → create entry with Active Decision Index reference
- Decisions superseded → update status, reference new decision

### RISK_REGISTER.md
- New risks → create entry with Active Risk Index reference
- Risks mitigated/closed → update status, add mitigation details

---

## Accuracy Rules

1. **Never invent** project context. Use `Unknown` or `Not recorded yet`.
2. Do not mark a bug as `Fixed` unless it was implemented **and verified**.
3. If tests were not run, write `Tests not run` — do not imply verification.
4. If a command failed, record the failure honestly.
5. Do not duplicate entries — if an issue reappears, append to existing entry.
6. Do not update all files for trivial changes — update only what's relevant.
7. Keep records concise and factual. No narrative padding.

---

## Language Policy

- Memory files stay in whatever language they were initialized in — do not change them.
- The Work Summary output uses the user's current language in this conversation.
- English technical terms (function names, IDs, file paths) are always OK regardless of language.
- If the user asks to switch the memory file language, ask for explicit confirmation before rewriting.

---

## When to Skip

Skip this skill when:
- The task was trivial and nothing meaningful changed
- No files were modified
- The user explicitly says not to save progress
