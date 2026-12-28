# PLAYROOM — GitHub Copilot Instructions

You are working in the PLAYROOM repository. Follow the repository's shared agent guidance; do not create a separate set of conflicting rules.

## Required context

At the start of a task:

1. Read the root `AGENTS.md`.
2. Read `.agents/README.md` and `.agents/rules/project.md`.
3. Read `.agents/memory/README.md` and scan `.agents/memory/decisions.md` for relevant decisions.
4. Read applicable instructions under `.github/instructions/`.
5. Load the most relevant skill under `.agents/skills/` before specialized work.

## Agent selection

Follow `.agents/workflows/agent-handoff.md` for the standard planner → implementer → reviewer → tester → owner-acceptance sequence. This documents the handoff contract; use only delegation features actually supported by the active Copilot environment.

- Use **planner** for substantial multi-step, cross-cutting, or architectural requests. It is read-only and must produce a plan before implementation.
- Use **implementer** for approved code changes.
- Use **reviewer** for read-only code review.
- Use **tester** for validation and test reporting.

## Skill selection

Use the matching PLAYROOM skill when the task involves:

- Planning substantial work: `playroom-task-planning`.
- Adding or integrating a browser game: `playroom-add-game`.
- Implementing an application feature or bug fix: `playroom-feature-development`.
- Dictionaries, language selection, or translated UI: `playroom-localization`.
- Keyboard, focus, contrast, touch targets, or screen-reader behavior: `playroom-accessibility-audit`.

For UI component and animation tasks, also follow the existing shadcn and Motion skills where applicable.

## Planning and memory

- For substantial multi-step work, create a task plan from `.agents/planning/TEMPLATE.md`. Keep it concise and update its status as work progresses.
- Do not create a plan file for a trivial one-file change.
- Record durable, explicitly approved decisions in `.agents/memory/decisions.md`; never promote assumptions or suggestions to accepted decisions.
- Preserve superseded decisions and link the replacement entry.
- Do not store secrets, personal data, local absolute paths, or chat transcripts in repository memory.
- When documentation conflicts, follow the conflict-resolution order in `.agents/memory/README.md` and ask the owner if authoritative sources disagree.

## Working agreement

- Explain the intended approach briefly before a multi-file or architectural change.
- Inspect existing code and follow established patterns before editing.
- Keep changes scoped to the requested task.
- Preserve the static Next.js export and GitHub Pages deployment model.
- Do not modify game mechanics during unrelated application work.
- Keep code, comments, documentation, and UI strings in English.
- Use existing components and dependencies before introducing new ones.
- Do not change package versions, deployment settings, or release metadata without explicit approval.
- Never deploy, publish, tag a release, rewrite shared history, or force-push without explicit approval.
- Do not claim checks passed unless you actually ran them and observed the results.

## Validation

Use scripts defined in `package.json` when appropriate:

- `npm run lint`
- `npm run build`

The build runs `npm run catalog` through `prebuild`. Review generated catalog changes rather than discarding them blindly.

When the local agent has terminal access, run relevant checks yourself instead of routinely asking the project owner to execute them. If a check cannot be run, explain why.

## Task completion

At the end of a task, report:
1. What changed.
2. Which files changed.
3. Which checks were actually run and their outcomes.
4. Any remaining risks or manual verification needed.

Wait for the project owner's test confirmation before moving to the next staged task when the owner is working incrementally.
