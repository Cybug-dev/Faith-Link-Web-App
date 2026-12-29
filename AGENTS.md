# Agent Instructions

## Start here

1. Read [`docs/progress.md`](docs/progress.md), the single record for approved plans, completed work, next steps, and open questions. Update it when finishing a task; do not maintain a separate working log.
2. Use this file as the single authoritative project guidance and overview (`CLAUDE.md`, `.cursor/rules/ui.mdc`, and `.github/copilot-instructions.md` all reference it).
3. Explicit task requirements and the owner's latest decisions take precedence over older project guidance. Follow applicable higher-priority instructions throughout.

## Project overview

Quick orientation for AI agents starting work in this repository. There is currently no PRD or `README.md` here; backend auth docs are referenced externally at `Faith-Link-Backend/docs/AI/FEATURES/auth-and-profile.md`.

### Essence

**FaithLink** is a mobile-first Christian community and Bible-learning web app where believers (many of them teenagers) learn Scripture, engage through quizzes and activities, and connect with a local church.

- Scripture translation: King James Version (KJV).
- Fixed vocabulary: *Sign in*, *Create account*, *Church*, *Lesson*, *Quiz*, *Activity*, *Achievement*, *Verification code*.

### Core pillars

- **Learn:** Bible lessons (series, topics, categories), daily devotionals, reading plans, progress tracking.
- **Play & compete:** Practice and live quizzes (WebSockets planned), live games, activities, achievements/badges, streaks, **rankings, and leaderboards** (confirmed by owner, 2026-12-23).
- **Connect & serve:** Local churches (directory, join/leave, church portal, roles), groups, events, outreach and service.

### Church & role model

Users can belong to multiple churches. Backend roles are `admin`, `pastor`, `leader`, and `member` (with customizable `roleLabels`), plus a primary-admin transfer flow. Permissions: `church.update`, `members.view`, `members.remove`, `roles.assign`, `lessons.manage`, `quizzes.manage`, `primary.transfer`.

### Current status

- **Live / backend-connected:**
  - Auth via Neon Auth (`src/features/auth/auth-client.ts`): email/password sign-in, create account, email verification code, Google sign-in, and two-step forgot/reset password (final step notifies via backend API).
  - **My Church** (`/church`, `/church/:churchId`) connected to `/api/me` and `/api/churches/*` (`src/features/church/church-api.ts`); covers, verses, stats, filters, and regions still use sample data.
- **UI-only with sample data:** Onboarding (`/onboarding`, 4 steps, once per device for new accounts), Home (`/home`), and Bible Lessons (`/lessons`).
- **Not built yet (coming-soon popup):** Quizzes, Live Games, Groups, Events, Activities, Progress, Leaderboard, Settings, plus `/terms` and `/privacy`.

### Planned direction (not yet built)

- **Rankings & leaderboards:** Owner confirmed on 2026-12-23 that rankings and leaderboards will be included (superseding the older "no ranking" note in `docs/ui/DESIGN.md`; backend points/XP/level API is not built yet).
- **Offline-first storage & sync:** Use IndexedDB (larger than `localStorage`) so user data persists when offline and syncs to the cloud server/database once online.
- **Local-network connectivity (LAN/WAN):** Enable nearby users to connect locally over LAN or WAN without relying on internet access or cloud webhooks/servers. Architecture and browser transport feasibility still need to be planned.

### Tech stack

React 19, TypeScript 7, Vite 8, React Router 8, Tailwind CSS v4 (migrating incrementally from legacy SCSS), Base UI / shadcn (`base-nova`), `motion/react`, React Hook Form + Zod, Neon Auth, Lucide icons (Phosphor trial in header), Vitest + Testing Library, `oxlint`. Light theme for now; dark mode is planned via semantic CSS token remapping (`[data-theme='dark']`).

## Plan, approval, and scope

- Before changing files, inspect only the necessary context and present a short plan: intended result, affected areas, important tradeoffs, and validation.
- End every plan with **File accounting**: list every file to create, edit, or delete and the exact total, including planning and progress files.
- Wait for explicit approval before file changes, dependency or skill installation, or commands that change project state. Read-only investigation is allowed before approval. An explicit instruction to carry out the stated work counts as authorization; questions and suggestions alone do not.
- Present the plan in chat first. After approval, record it in `docs/progress.md` before implementation; include this write in the approved file accounting. Update that same record with the outcome rather than duplicating it elsewhere. Do not write an unapproved plan merely to satisfy the logging rule.
- Build incrementally, section by section and component by component. Complete approved work and checks without asking about every file. Seek renewed approval if scope, dependencies, architecture, or visual direction materially changes.
- Preserve unrelated work. No drive-by refactors or formatting churn; suggest optional improvements instead.
- Do not commit, push, deploy, publish, or perform destructive operations without authorization for that action. Hooks execute code and require approval before installation or enabling.

## Token discipline (mandatory)

- Locate before reading. For UI work, use [`docs/ui/ui-registry.md`](docs/ui/ui-registry.md) to find components and screens, then search the exact symbol, prop, class, route, or message.
- Before reading, identify the target file or symbol and why it is needed. Prefer `rg --files` or `fd` for paths, scoped `rg` for text, and `ast-grep` for structural matching when available and appropriate.
- Read the smallest useful slice. Open a whole file only when small or when the task genuinely touches most of it. Do not reread unchanged files.
- Search relevant directories and file types first; use literal matching and filename-only results when appropriate. Broaden when evidence requires it, not to get a general feel for the repo.
- Dependencies, lockfiles, generated output, coverage, and third-party types are excluded from ordinary discovery. When directly relevant, search narrowly rather than dumping their contents.
- Batch independent read-only lookups; keep dependent operations sequential. Keep command output quiet, preserving failures and summaries.
- Efficiency must preserve correctness, relevant edge cases, and required verification. Do not add dependencies, scripts, agents, or abstractions solely to appear thorough.

## Judgement and communication

- Treat owner suggestions as proposals to evaluate. Check assumptions, concrete edge cases, and reasonable alternatives; recommend a better option when evidence supports it.
- Check the actual project and installed versions before recommending tools or migrations. Do not treat a proposed stack as an approved decision.
- Respect the owner's informed final decision. Never silently change the goal or expand scope. Ask focused questions when missing information blocks a sound decision; otherwise state reasonable assumptions in the plan.
- Explain important ideas in plain FaithLink terms first, then name the programming concept: "One church must not see another church's private data. This is tenant isolation." Briefly say why it matters to the product. Keep technical terms accurate without assuming the owner already knows them; do not repeat definitions once understood.
- Answer questions first with a clear recommendation and reasons, using short sections when useful. Put unresolved decisions in a numbered **Questions** list, one decision per item with a short bold label, plain options, and a recommendation. Number design inconsistencies and suggest fixes. No code in these explanations unless requested.
- Avoid filler, flattery, exaggerated claims, repetitive summaries, unnecessary jargon, and unsupported certainty. Do not expose private reasoning or claim measured savings without measurements.
- Progress updates cover findings, decisions, blockers, and the next meaningful step, not every command. Finish implementation tasks with what changed, what was checked, and material limitations. Never claim unperformed tests or browser reviews.

## UI / UX context

Before frontend work, read in this order, stopping when the task has enough context:

1. [`frontend-ui-ux-engineering-rules.md`](frontend-ui-ux-engineering-rules.md): workflow, component/state rules, and conflict handling.
2. [`docs/ui/ui-registry.md`](docs/ui/ui-registry.md): component and screen index; keep it updated for UI changes.
3. [`docs/ui/DESIGN.md`](docs/ui/DESIGN.md): product vocabulary, design intent, and constraints.
4. Relevant sections of [`src/styles/tokens.css`](src/styles/tokens.css), [`src/styles/typography.css`](src/styles/typography.css), and [`src/styles/theme.css`](src/styles/theme.css).

### Current redesign direction (owner, 2026-11-21)

- FaithLink is mobile first: design phone layouts intentionally, then adapt for wider screens. Verify small screens, touch controls, long text, missing images, and empty content as relevant.
- Redesign appearance and improve interactions and user flow while preserving existing features, business rules, permissions, and API contracts. Do not reopen product priorities or add/remove features as a side effect of redesign.
- The preferred visual reference is [`faithlink-mobile-concept-amber-v1.png`](docs/ui/reference-images/faithlink-mobile-concept-amber-v1.png): illustrated, expressive mobile UI with warm cream, navy, amber, supporting blue, and soft tinted surfaces. Treat its content and exact values as illustrative, not verified requirements.
- Retain the existing color family as a starting point; refine its application and contrast rather than inventing an unrelated palette. Exact replacement values still need agreement and verification.
- Stitch boards are historical references, not the current redesign spec. Their index remains [`docs/ui/stitch-sources.md`](docs/ui/stitch-sources.md). Do not generate or edit Stitch screens unless asked.
- Work component by component, migrating relevant styling and organizing affected files together. A whole-repository rewrite or file move is not implied.

### Styling, tokens, and reusable components

- The target styling approach is Tailwind across the app. Existing SCSS stays until its component is migrated; do not bulk-convert untouched screens or rename onboarding's older BEM classes without approval.
- `tokens.css` owns design values, `typography.css` owns shared type definitions, and `theme.css` maps tokens to Tailwind utilities. Use CSS for this foundation, not a Sass preprocessing layer around Tailwind.
- Centralize reusable colors, spacing, sizes, borders, radii, shadows, and motion values. Components consume semantic tokens; do not scatter hardcoded values or duplicate them in competing theme systems.
- Most component styling belongs in Tailwind utilities and central variants. Separate CSS files are for justified custom styling, not a mandatory file beside every component. While maintaining legacy SCSS, use plain kebab-case classes scoped under the component root, no new BEM, and `@use '@/styles/mixins' as *;` for helpers. Avoid mixing SCSS and Tailwind for the same component during migration.
- Reuse existing buttons, links, fields, containers, cards, overlays, and visual patterns. Inspect variants before creating another component. Controls with the same role share styling and behavior; primary, secondary, and destructive variants are defined centrally.
- Share code representing the same responsibility; avoid giant configurable components and premature abstractions. Features may use shared foundations; shared foundations must not depend on feature-specific code.
- Keep feature-specific pages, components, hooks, API access, and data together. Separate presentation, layout, and data responsibilities; use readable names and add subfolders only when they improve navigation.
- Preserve hover, pressed, focus-visible, disabled, loading, error, and success states where relevant. Keep keyboard operation and readable contrast. Inspect nearby consumers before changing shared interfaces.
- The owner approved a Phosphor icon trial in the header on 2026-11-22; keep its icons regular-weight and consistent. Other areas retain Lucide until a broader migration is agreed. The owner approved shadcn/ui adoption on 2026-11-21, using the existing base-nova configuration and Base UI primitives. Adapt components individually to FaithLink's tokens and existing APIs; do not bulk-overwrite the UI kit or ship registry defaults unchanged.
- Use imagery, composition, typography, and purposeful interaction to express the approved brand. Do not add generic sections, fabricated testimonials, unnecessary copy, or unapproved decorative patterns.

### Motion and sample data

- Retain the existing motion policy unless explicitly changed: smooth, restrained transitions that explain state or screen changes, no bouncing or decorative loops, and account for reduced motion and slower phones.
- Use `motion/react` with `LazyMotion` + `domAnimation` and `MotionConfig reducedMotion="user"` on lazy-loaded routes; use CSS transitions for small state changes. Agree on major effects before adding them. Do not add overlapping animation libraries without approval.
- Use clearly identified sample data in a `*-sample-data.ts` file within the feature when building before its API or previewing the redesign; include intentional empty states. Keep presentation independent of the data source so API integration preserves UI structure. Do not replace working live integrations silently.
- Visible unbuilt features open the shared coming-soon popup through `useComingSoon()` from `src/components/coming-soon/`, rather than navigating to empty pages.
- Do not invent personal details, credentials, social links, or factual claims. Use supplied information or clearly identified placeholders.

## Skills

- Check available skill names and descriptions. Use relevant installed skills when they materially help, reading their instructions before applying them.
- Use brainstorming for unresolved creative decisions, design skills for visual direction and critique, and planning skills for approved multi-step work. Do not repeatedly reopen settled decisions or substitute endless planning for agreed action.
- Load skills and references selectively. Do not load every skill, duplicate guidance, invent sources or installation commands, or claim an unavailable skill was used.
- Taste, Emil Kowalski, and Humanizer are examples only: use them only if actually installed and relevant. Humanizer is not required for ordinary communication.
- Project requirements and approved design direction govern conflicts with skill advice, subject to higher-priority instructions. Explain material conflicts instead of silently switching direction. Skill installation and updates require approval.

## Implementation and verification

- Run commands from this project folder; the parent has no `package.json`. Available checks: `npm run build`, `npm run lint`, `npm run typecheck`, `npm test`; use `npm run dev` when needed for browser verification.
- Make focused changes for the approved task. Handle errors and empty states in proportion to the feature and preserve working behavior.
- Run the narrowest meaningful checks first, then applicable required checks. Expand only when failures, new changes, or unresolved concerns justify it; avoid repeating passing checks unnecessarily.
- For UI changes, inspect the rendered result with available browser tools when practical, including relevant phone and desktop layouts. State when visual inspection was unavailable.
- After UI changes, run `react-reviewer` and `a11y-architect`; also run `typescript-reviewer` for non-trivial `.ts`/`.tsx` changes.
- Review the final diff for accidental edits, duplicate components, inconsistent values, and unrelated changes. Keep progress notes and the UI registry current within approved scope.
- Comments explain only major, complex, or non-obvious code in one short line stating why. No narration of every block.
- Auth runs through `src/features/auth/auth-client.ts`; pages never import the SDK. Tests use `src/test/fake-auth-client.ts`.

## Commits

Only commit when authorized. Use a concise everyday subject `type: what changed`, imperative and under about 60 characters. Types: feat, fix, refactor, style, docs, test, chore. Follow with plain full-sentence bullets describing core changes and useful reasons. No file lists, step-by-step narration, clipped fragments, restating the diff, or attribution/Co-Authored-By lines.

## ECC (Everything Claude Code)

- Rules: `.claude/rules/ecc/{common,typescript,react,web}/`; React/web rules apply to matching files.
- Agents: `.claude/agents/` contains `react-reviewer`, `a11y-architect`, `typescript-reviewer`, `code-reviewer`, `react-build-resolver`, `performance-optimizer`, `security-reviewer`, `e2e-runner`, `tdd-guide`, `planner`, `architect`, `silent-failure-hunter`, `code-simplifier`, and `refactor-cleaner`.
- Skills: `.claude/skills/` contains `frontend-design-direction`, `frontend-a11y`, `accessibility`, `design-system`, `frontend-patterns`, `react-patterns`, `react-performance`, and `react-testing`.
- ECC's `ecc:planner` and similar names refer to these locally installed agents; invoke them by bare name.
- ECC hooks and non-web agents/languages are deliberately not installed. Do not add them without approval.
- Precedence: explicit task and product rules, this file's latest owner decisions, applicable repository UI rules/design documents, then ECC. Where old documents still prescribe SCSS-only styling or Stitch-first layouts, the migration direction above takes precedence; do not rewrite those documents outside an approved task.
- FaithLink's approved reference governs visual expression. Soft raised surfaces and warmth are intentional; keep forms clear and avoid decorative loops. ECC's instruction to avoid a default shadcn appearance means adapting approved components to FaithLink's design system.
