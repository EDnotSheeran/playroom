# Agent Project Memory

This directory stores durable project knowledge that should survive model, harness, and session changes.

## Memory sources

- `decisions.md`: approved architectural and product decisions with their rationale.
- `../rules/project.md`: current non-negotiable project constraints.
- `../../docs/`: maintained technical and contributor documentation.

## Memory protocol

At the start of a task:

1. Read the root `AGENTS.md` and `.agents/rules/project.md`.
2. Read this memory guide and scan `decisions.md` for relevant decisions.
3. Read task-specific docs and inspect the current implementation. Documentation is context, not a substitute for checking the code.

When a decision is made:

- Record only durable decisions that were explicitly approved by the project owner or are directly established by repository configuration.
- Include the date, status, decision, rationale, and affected areas.
- Mark proposals as proposals. Never turn a suggestion, assumption, or temporary workaround into an approved decision.
- If a decision is superseded, preserve the old entry and add a new entry that links to it.
- Do not store credentials, personal data, local absolute paths, chat transcripts, or speculative user preferences.

When work is completed:

- Update the relevant decision only if a durable project rule actually changed.
- Do not use this directory as a noisy daily activity log.
- Keep task status and temporary plans in the active task conversation unless the project owner asks for a repository task tracker.

## Conflict resolution

Use this order:

1. Explicit, current instruction from the project owner.
2. Current repository configuration and implementation.
3. Approved entries in `decisions.md`.
4. General rules and supporting documentation.
5. Agent assumptions.

If two authoritative sources conflict, stop and ask instead of silently choosing.
