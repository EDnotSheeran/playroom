---
name: playroom-feature-development
description: "Plan and implement a feature or bug fix in the PLAYROOM Next.js application. Use for dashboard, library, player, settings, favorites, achievements, navigation, and shared UI work."
---

# PLAYROOM Feature Development

Use this workflow for application features and bug fixes outside standalone game implementation.

## Required reading

- `AGENTS.md`
- `.agents/rules/project.md`
- `.github/instructions/typescript-react.instructions.md`
- `.github/instructions/styles.instructions.md`
- `docs/development-workflow.md`

Read additional instructions and skills based on the files being changed.

## Discovery

1. Restate the requested behavior and identify the user-facing acceptance criteria.
2. Inspect the relevant route, component, hooks, data modules, dictionaries, and callers.
3. Identify whether the code runs on the server or client. Preserve React Server Component boundaries.
4. Check for existing shadcn components, shared UI primitives, utilities, and design tokens before creating new ones.
5. Check how the feature interacts with local browser persistence, iframe boundaries, and static export.
6. For version-sensitive Next.js APIs, read the installed documentation in `node_modules/next/dist/docs/`.

## Implementation

1. Make the smallest coherent change that satisfies the acceptance criteria.
2. Keep components focused and use existing project conventions.
3. Keep translated copy in the locale dictionaries; do not hardcode Portuguese or other translations in components.
4. Preserve responsive behavior, accessibility, focus management, and reduced-motion preferences.
5. Keep browser APIs inside client-side code and guard access where needed.
6. Preserve existing local-storage keys and data shapes unless migration is explicitly requested.
7. Avoid new dependencies, broad refactors, and unrelated generated-file changes.
8. Do not modify standalone game files unless the task explicitly includes a game integration requirement.

## Validation

- Run focused checks relevant to the changed code when available.
- Use `npm run lint` and `npm run build` for broader validation when appropriate.
- Remember that `npm run build` runs catalog generation through `prebuild`; inspect generated changes.
- Report commands and outcomes truthfully. If the local agent has terminal access, run checks rather than asking the project owner to run them by default.

## Completion report

Summarize behavior implemented, files changed, validation performed, and any remaining manual browser checks. Do not deploy or publish.
