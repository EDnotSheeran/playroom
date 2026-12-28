# PLAYROOM Agent Workspace

This directory contains model-agnostic guidance for AI agents working on PLAYROOM.

## Structure

- `rules/`: authoritative project rules and technical constraints.
- `memory/`: durable project decisions and memory protocol.
- `planning/`: reusable task-plan template.
- `workflows/`: model-agnostic specialist-agent handoff and delivery process.
- `skills/`: reusable task workflows and tool-specific guidance.

## Agent workflow

For substantial work, follow `.agents/workflows/agent-handoff.md` to coordinate planner, implementer, reviewer, tester, and owner acceptance. This is a process contract; do not assume the active harness supports automatic delegation.

## PLAYROOM skills

- `playroom-task-planning`: scope substantial requests and create implementation plans.
- `playroom-add-game`: create or integrate a standalone browser game.
- `playroom-feature-development`: implement application features and bug fixes.
- `playroom-localization`: maintain locale dictionaries and translated UI.
- `playroom-accessibility-audit`: audit and improve accessibility.

Existing vendor and tool skills, including Motion and shadcn, remain available under `skills/`.

## Session startup

1. Read the root `AGENTS.md`.
2. Read `.agents/rules/project.md`.
3. Read `.agents/memory/README.md` and scan `.agents/memory/decisions.md` for relevant decisions.
4. Read the relevant task-specific docs, instructions, and skill.
5. Inspect the current implementation before editing.

## Working principles

- Keep durable decisions in the decision log; do not store chat transcripts or temporary task chatter.
- Use the planning template for substantial multi-step work. Do not create plans for trivial changes.
- Distinguish approved decisions, proposals, assumptions, and observations.
- Harness-specific entry points, such as GitHub Copilot instructions, should reference this workspace instead of maintaining separate copies of project rules.
- All project documentation, source code, comments, and UI strings must be written in English.
