# PLAYROOM Agent Guidance

Before working in this repository, read:
- `.agents/README.md`
- `.agents/rules/project.md`
- The relevant task-specific documentation under `docs/`
- Any applicable skill under `.agents/skills/`

These shared project rules apply to every coding agent and harness. Harness-specific instructions may add workflow details, but must not contradict these rules.

## Agent operating principles

- Inspect the current implementation before proposing or applying changes.
- Prefer focused, reversible changes that preserve existing architecture.
- Follow the package scripts and report only checks that were actually executed.
- Keep source code, comments, documentation, and user-interface strings in English.
- Do not deploy, publish releases, change versions, rewrite shared Git history, or force-push without explicit project-owner approval.
- Do not change game mechanics as part of unrelated application work.
- If an instruction is ambiguous or conflicts with project constraints, stop and ask the project owner.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by the project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
