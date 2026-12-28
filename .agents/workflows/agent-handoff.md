# Agent Handoff Workflow

This workflow coordinates PLAYROOM's specialist agents across different models and harnesses. It is a process guide, not an assumption that the harness supports automatic agent delegation.

## Roles

- **Planner:** read-only discovery, scope, acceptance criteria, risks, and staged plan.
- **Implementer:** makes only the owner-approved changes within the agreed scope.
- **Reviewer:** read-only inspection of the resulting diff and surrounding code.
- **Tester:** runs appropriate validation and reports observed outcomes.
- **Owner:** approves scope, resolves product decisions, performs or delegates final acceptance, and authorizes protected operations.

## Standard sequence

1. **Understand**
   - Load the required project rules, memory, relevant instructions, and skills.
   - Inspect the current implementation and repository state.
   - Ask one focused question if a missing decision blocks safe planning.

2. **Plan (for substantial work)**
   - Planner documents the goal, included and excluded scope, current-state evidence, acceptance criteria, risks, and validation strategy.
   - Keep the plan proportional to the task; trivial changes do not need a durable plan.
   - Stop and wait for owner approval before implementation.

3. **Implement**
   - Implementer works only against the approved scope.
   - Keep changes small and reviewable. Do not bundle unrelated cleanup.
   - Report changed files, decisions made, and checks actually run.
   - If implementation reveals a scope-changing decision, stop and return to the owner or planner.

4. **Review**
   - Reviewer inspects the diff independently and reports actionable findings by severity.
   - Reviewer does not modify files.
   - Resolve findings before proceeding. If a finding requires a scope change, obtain owner approval first.
   - If no findings are identified, state the residual risks and unverified areas.

5. **Validate**
   - Tester selects checks based on the change, runs them where the environment permits, and records exact commands or manual procedures and observed results.
   - A planned or unavailable check is not a passed check.
   - Fixes return to implementation and must be reviewed again when they materially change the diff.

6. **Owner acceptance**
   - Present a concise completion report: outcome, changed files, review findings, actual validation results, and remaining limitations.
   - Wait for the owner's test/acceptance confirmation before moving to the next staged task when working incrementally.
   - Deployment, release, version changes, dependency changes, and destructive Git operations still require explicit authorization under the project rules.

## Handoff message

When passing work between roles, include:

- **Goal:** the approved user-visible outcome.
- **Scope:** included and explicitly excluded work.
- **Evidence:** relevant paths, current behavior, and inspected findings.
- **Acceptance criteria:** observable conditions that define completion.
- **Constraints:** applicable project rules and approved decisions.
- **Status:** completed work, checks actually run, open findings, and blockers.
- **Next action:** the specific responsibility of the receiving role.

Do not pass vague instructions such as "finish the feature" without the approved scope and acceptance criteria.

## Safety and integrity rules

- The owner is the authority for product intent and scope approval.
- A planner's proposal is not approval to implement.
- A review is not a test, and a test plan is not a test result.
- Never claim a command, browser check, or deployment was run unless its result was observed.
- Do not silently broaden scope to fix unrelated issues.
- Do not commit secrets, personal data, chat transcripts, or local machine paths into project memory or plans.
- Do not deploy, publish, tag releases, rewrite shared history, or force-push without explicit owner approval.
