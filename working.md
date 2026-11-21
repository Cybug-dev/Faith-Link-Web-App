# Working plan

## 2026-11-21 — Consolidate agent instructions

- Authorization: the owner explicitly requested merging AGENT.md into AGENTS.md without duplicates and following the consolidated instructions.
- Intended result: one authoritative instruction file, retaining project-specific rules and the new collaboration, approval, design, skill, and verification guidance.
- Approach: consolidate overlapping rules; replace superseded SCSS/Stitch requirements with the owner's mobile-first Tailwind redesign direction; keep AGENT.md as a pointer.
- Approval sequence: present future plans in chat, wait for approval, then log the approved plan here before implementation. Logging is included in file accounting.
- Validation: inspect the documentation diff and check for duplicate or contradictory instructions. No application tests are needed for this documentation-only change.

### File accounting

1. AGENTS.md — merge and polish the authoritative instructions.
2. AGENT.md — replace duplicated instructions with a pointer.
3. working.md — record this approved plan.
4. docs/progress.md — record completion.

Total: 4 files. No application code, dependencies, or unrelated changes.

Status: complete. Consolidated overlapping guidance, resolved superseded styling/reference rules, preserved project-specific requirements, and reviewed the diff. git diff --check passed; application tests were not run for documentation-only changes.

## 2026-11-21 — Primary Button color refinement

- Authorization: owner approved the presented six-file plan with “ok then”.
- Goal: retain the existing amber gradient and use navy primary-button labels for readability, without recoloring other consumers of the shared on-accent token.
- Implementation: add a semantic primary-button foreground token, consume it in the primary variant, and retain the existing API, sizes, behavior, and state treatments.
- Validation: calculate default/hover/pressed contrast, run Button tests, typecheck, lint and build; obtain React and accessibility reviews; inspect in a browser if available.

### File accounting

1. src/styles/tokens.css — add the primary-button foreground token.
2. src/components/ui/button-variants.ts — consume it in the primary variant.
3. docs/ui/DESIGN.md — document the scoped color decision.
4. docs/ui/ui-registry.md — update the Button entry.
5. working.md — record the plan and outcome.
6. docs/progress.md — record completion.

Total: 6 files. No library installation, feature changes, or edits to other button variants.

Status: complete. Added the dedicated foreground token and updated only the primary variant plus its design documentation. Four Button tests passed; source lint and standalone Vite build passed. Calculated minimum contrast: default 4.89:1, hover 5.20:1, pressed 4.58:1 (brightness applied to both label and background). React and accessibility reviews reported no scoped regressions. Full typecheck and npm build fail on the existing tsconfig.app.json baseUrl setting (TS5102); whole-project lint fails on added skill scripts. No browser tools or installed browser automation were available, so no rendered inspection was performed. Unrelated changes were preserved.

## 2026-11-21 � Commit pending source-control changes

- Authorization: owner explicitly requested committing the pending source-control changes.
- Plan: stage all 90 pending paths, including installed skills, reference images, configuration changes, workspace deletion, and completed UI/documentation changes; check the staged diff and create one local commit. Do not push.
- File accounting: edit working.md and docs/progress.md only (2 existing files, both already pending). No application or configuration fixes in this task.
- Validation: prior Button tests, source lint and Vite build passed; full typecheck/build and whole-project lint retain the documented failures. Targeted private-key/token-pattern scan found no matches. Check staged whitespace and final working-tree status.
- Outcome: prepared for local commit; no push requested.
