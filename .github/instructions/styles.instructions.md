---
applyTo: "src/**/*.css,src/**/*.tsx"
---

# Styling and UI Instructions

- Follow the existing Tailwind CSS v4 setup and semantic design tokens.
- Prefer existing shadcn components and project variants over custom controls.
- The project uses shadcn with the Base UI foundation. Do not copy Radix-only APIs or examples without verifying compatibility.
- Reuse existing CSS variables, typography, spacing, radius, and color conventions.
- Avoid arbitrary hardcoded colors when semantic tokens exist.
- Keep responsive behavior intentional and test narrow and wide layouts.
- Preserve light and dark theme behavior.
- Provide visible focus states and sufficient contrast; do not remove outlines without an accessible replacement.
- Respect `prefers-reduced-motion` and existing Motion patterns.
- Avoid global CSS changes when a component-scoped solution is sufficient.
- For shadcn component work, follow `.agents/skills/shadcn/SKILL.md` and inspect the installed component implementation.
- For animation work, follow the applicable Motion skill under `.agents/skills/`.
