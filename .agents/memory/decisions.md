# PLAYROOM Decision Log

This file records durable decisions. It is not a chat transcript or a list of agent assumptions.

## D-001 — Static GitHub Pages architecture

- **Status:** Accepted
- **Source:** Current repository configuration and project owner direction
- **Decision:** Preserve the Next.js static-export architecture and GitHub Pages hosting. Do not migrate to a server-dependent hosting platform without explicit approval.
- **Rationale:** The project is published as a static site at the GitHub Pages URL and uses a configured base path.
- **Affected areas:** Next.js configuration, routing, assets, build workflow, deployment.

## D-002 — Independent browser games

- **Status:** Accepted
- **Source:** Existing game catalog and `docs/game-development.md`
- **Decision:** Keep games as independent static browser experiences under `public/games/<slug>/`, discovered through their `index.html` entry points and embedded by PLAYROOM.
- **Rationale:** Game isolation allows the arcade to host independent HTML games without coupling their runtime to the Next.js application.
- **Affected areas:** `public/games/`, catalog generation, iframe player, game storage integration.

## D-003 — Controlled dependency and version changes

- **Status:** Accepted
- **Source:** Project owner direction and repository workflow
- **Decision:** Do not upgrade dependencies or change the project version unless the project owner explicitly requests or approves the change.
- **Rationale:** Dependency and release changes are deliberate project-owner decisions, not incidental implementation details.
- **Affected areas:** `package.json`, lockfile, release metadata, dependency tooling.

## D-004 — Explicit release and history approval

- **Status:** Accepted
- **Source:** Project owner direction
- **Decision:** Agents must not deploy, publish releases, create or push release tags, rewrite shared Git history, or force-push without explicit approval.
- **Rationale:** These operations affect published artifacts or shared repository history and require owner control.
- **Affected areas:** Git operations, GitHub Actions, tags, GitHub Pages.

## D-005 — Model-agnostic agent guidance

- **Status:** Accepted
- **Source:** Project owner direction
- **Decision:** Keep authoritative project rules and reusable workflows in `.agents/` and expose harness-specific entry points such as GitHub Copilot instructions that reference the shared guidance.
- **Rationale:** The project owner uses GitHub Copilot Chat as the harness and can select different local models through Unsloth Desktop. Shared guidance should remain useful when the model or harness changes.
- **Affected areas:** `AGENTS.md`, `.agents/`, `.github/copilot-instructions.md`, agent definitions and skills.

## D-006 — Incremental owner-led workflow

- **Status:** Accepted
- **Source:** Project owner direction
- **Decision:** Work in reviewable stages. After completing a stage, report what changed and wait for the project owner's test confirmation before proceeding to the next planned stage.
- **Rationale:** The project owner tests changes locally and uses the confirmation “testado” to authorize progression.
- **Affected areas:** Agent task planning, implementation workflow, completion reports.

## Adding decisions

Use this format for new entries:

```markdown
## D-XXX — Short decision title

- **Status:** Proposed | Accepted | Superseded
- **Date:** YYYY-MM-DD
- **Source:** Explicit owner instruction, repository configuration, or linked decision
- **Decision:** What is decided.
- **Rationale:** Why it was decided.
- **Affected areas:** Relevant paths or systems.
- **Supersedes:** D-XXX (optional)
```

Only mark a proposal as Accepted when the owner has approved it or the repository configuration unambiguously establishes it.
