---
name: playroom-localization
description: "Add, revise, or audit PLAYROOM translations and locale-aware UI. Use when changing dictionaries, translation keys, language selection, localized labels, or locale fallbacks."
---

# PLAYROOM Localization

Use this workflow for translation work and locale-aware UI.

## Required reading

- `AGENTS.md`
- `.agents/rules/project.md`
- `docs/development-workflow.md`
- Existing files under `src/dictionaries/` and the current locale-loading implementation.

## Workflow

1. Inspect the dictionary structure, supported locales, key naming conventions, and locale-loading utilities.
2. Identify the source locale and every target locale that must remain in sync.
3. Add or update keys in the existing dictionaries. Do not create a parallel translation system.
4. Preserve the existing key hierarchy and interpolation conventions.
5. Ensure all supported dictionaries expose the same required key set unless the current architecture explicitly supports optional keys.
6. Keep component source strings in English. Components should consume translated values through the existing localization mechanism.
7. Avoid concatenating sentence fragments when grammar or word order varies by locale. Prefer complete translatable messages.
8. Preserve accessible labels, tooltips, empty states, validation messages, and plural-sensitive wording.
9. Verify language-picker labels, fallback behavior, and persistence using the existing settings implementation.
10. Search for hardcoded user-facing strings in the touched UI and confirm that new visible copy is localized.

## Quality checks

- Compare dictionary keys across locales and resolve missing or obsolete keys.
- Check placeholders and interpolation tokens for exact consistency.
- Review Portuguese naturally; do not translate technical identifiers, code, or product names unnecessarily.
- Check long translated labels for truncation, wrapping, and narrow-screen overflow.
- Run the available lint/build checks when relevant and report their actual results.

## Completion report

List changed dictionaries and UI files, summarize locale coverage, and call out any keys intentionally left untranslated. Do not invent translation keys without checking the existing dictionaries.
