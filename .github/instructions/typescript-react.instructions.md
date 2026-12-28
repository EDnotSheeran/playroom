---
applyTo: "src/**/*.ts,src/**/*.tsx"
---

# TypeScript and React Instructions

- Follow the existing App Router structure under `src/app` and the `@/` import alias.
- Inspect neighboring components, hooks, and utilities before introducing a new abstraction.
- Keep components focused and prefer existing shared components over duplicated UI.
- Use explicit, useful TypeScript types. Avoid `any` unless there is a documented reason.
- Respect React Server Component boundaries. Add `"use client"` only when client-side state, effects, event handlers, or browser APIs require it.
- Do not access browser globals during server rendering. Guard browser-only work appropriately.
- Keep user-facing source strings in English and use the existing locale dictionaries for translations.
- Preserve semantic HTML, accessible names, keyboard interaction, and visible focus.
- Avoid unnecessary effects, duplicated state, and unstable keys.
- Check the installed Next.js documentation before using version-sensitive APIs.
- Do not introduce dependencies or change package versions without explicit approval.
