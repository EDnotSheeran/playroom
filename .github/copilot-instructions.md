# PLAYROOM — GitHub Copilot Instructions

You are working in the PLAYROOM repository. Follow the repository's shared agent guidance; do not create a separate set of conflicting rules.

## Required context

Before making changes:

1. Read the root `AGENTS.md`.
2. Read `.agents/README.md`.
3. Read `.agents/rules/project.md`.
4. Read any task-specific instructions under `.github/instructions/` and the relevant skill under `.agents/skills/`.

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

Use the scripts defined in `package.json` when available:

- `npm run lint`
- `npm run build`

The build runs `npm run catalog` through `prebuild`. Be aware that this may update the generated game catalog when game folders change. Review generated changes rather than discarding them blindly.

If commands cannot be run in the current environment, say so and provide the exact commands the project owner should run.

## Task completion

At the end of a task, report:
1. What changed.
2. Which files changed.
3. Which checks were actually run and their outcomes.
4. Any remaining risks or manual verification needed.

Wait for the project owner's test confirmation before moving to the next staged task when the owner is working incrementally.
