# PLAYROOM Agent Workspace

This directory contains model-agnostic guidance for AI agents working on PLAYROOM.

## Structure

- `rules/`: authoritative project rules and technical constraints.
- `skills/`: reusable task workflows and tool-specific guidance.

## How to use this workspace

1. Read the root `AGENTS.md` before making changes.
2. Read the relevant files in `rules/` for the task.
3. Read the matching skill before using a specialized workflow.
4. Inspect the current implementation before editing.
5. Make the smallest coherent change and validate it with the available project scripts.

Harness-specific entry points, such as GitHub Copilot instructions, should reference this workspace instead of maintaining separate copies of project rules.

All project documentation, source code, comments, and UI strings must be written in English.
