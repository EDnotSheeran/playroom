---
name: playroom-accessibility-audit
description: "Audit or improve accessibility in PLAYROOM UI. Use for keyboard navigation, focus, touch targets, accessible names, contrast, dialogs, forms, reduced motion, and screen-reader behavior."
---

# PLAYROOM Accessibility Audit

Use this workflow for accessibility reviews and targeted fixes.

## Required reading

- `AGENTS.md`
- `.agents/rules/project.md`
- `.github/instructions/typescript-react.instructions.md`
- `.github/instructions/styles.instructions.md`

Inspect existing UI patterns and relevant component implementations before changing them.

## Audit checklist

### Semantics and names

- Use native semantic elements where possible.
- Ensure every interactive control has a meaningful accessible name.
- Use labels for form controls and descriptions for additional guidance.
- Avoid using placeholder text as the only label.
- Give icon-only buttons explicit accessible labels.
- Preserve heading hierarchy and landmark structure.

### Keyboard and focus

- Verify all actions are reachable and operable by keyboard.
- Ensure focus order follows the visual and reading order.
- Provide visible focus indicators.
- For dialogs and popovers, verify focus entry, containment where appropriate, dismissal, and focus restoration.
- Do not add custom keyboard handlers when native browser behavior already works.

### Visual access and motion

- Check text and interactive-state contrast in both light and dark themes.
- Verify touch target size and spacing, especially on mobile.
- Do not rely on color alone to communicate state.
- Respect `prefers-reduced-motion` and avoid unnecessary motion.
- Check zoom and narrow viewport behavior without hiding essential content.

### Dynamic feedback

- Ensure loading, success, error, and status changes are communicated appropriately.
- Use existing toast and status patterns rather than creating duplicate feedback systems.
- Avoid announcing excessively frequent or redundant updates.

## Fixing findings

1. Report concrete issues with severity and affected files.
2. Make only fixes within the requested scope.
3. Preserve the project's existing shadcn Base UI patterns.
4. Re-check keyboard, focus, and responsive behavior after changes.
5. Do not claim WCAG conformance from a partial or automated check alone.

## Completion report

Separate fixed findings from remaining risks. State which checks were automated and which require manual assistive-technology or browser testing.
