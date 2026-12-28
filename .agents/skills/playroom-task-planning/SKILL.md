---
name: playroom-task-planning
description: "Turn a PLAYROOM request into a scoped, evidence-based implementation plan with acceptance criteria, risks, and validation steps. Use before substantial multi-file, architectural, or cross-cutting work."
---

# PLAYROOM Task Planning

Use this skill to plan substantial work before implementation. This is a planning workflow, not permission to implement.

## Required context

1. Read `AGENTS.md`, `.agents/README.md`, and `.agents/rules/project.md`.
2. Read `.agents/memory/README.md` and relevant entries in `.agents/memory/decisions.md`.
3. Read applicable Copilot instructions, project docs, and skills.
4. Inspect the current code and configuration related to the request.

## Planning workflow

1. Restate the desired outcome in observable terms.
2. Separate explicit requirements from assumptions and open questions.
3. Inspect existing architecture and identify the smallest viable change.
4. Identify affected routes, components, hooks, data, dictionaries, game folders, configuration, and generated files.
5. Identify dependencies and whether any action requires explicit owner approval.
6. Break the work into small, reviewable stages.
7. Define acceptance criteria for each stage.
8. Include relevant automated and manual validation. Do not claim validation has happened during planning.
9. Identify rollback considerations and likely regressions.
10. Save a plan based on `.agents/planning/TEMPLATE.md` only for substantial work. Use a descriptive filename and keep it current.

## Decision handling

- Do not turn assumptions into decisions.
- Do not expand scope to include optional improvements without owner approval.
- If requirements conflict with project rules or approved decisions, explain the conflict and ask the owner.
- Clearly label proposals that change architecture, dependencies, data formats, hosting, release policy, or game mechanics.

## Output

Present a concise summary of:
- Goal and scope.
- Proposed stages.
- Affected areas.
- Acceptance criteria.
- Risks and approvals needed.
- Validation plan.

Stop after planning unless the owner explicitly asks to proceed with implementation.
