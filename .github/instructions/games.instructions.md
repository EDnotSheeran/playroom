---
applyTo: "public/games/**/*"
---

# Browser Game Instructions

These rules apply when editing files inside `public/games/`.

- Treat each game folder as an independent browser application served as static files.
- Read `docs/game-development.md` before changing game structure, storage, achievements, or statistics.
- Keep game assets inside the corresponding game folder and use relative paths from its `index.html`.
- Preserve the exact game slug and the catalog discovery contract.
- Do not introduce dependencies on the Next.js runtime or server-side APIs inside games.
- Preserve iframe compatibility and ensure the game works when hosted below the GitHub Pages `/playroom` base path.
- Use `window.PlayroomStorage` for achievements and statistics; do not create competing storage formats.
- Keep achievement IDs stable so existing player progress remains valid.
- Do not alter game mechanics, scoring, difficulty, controls, or progression unless the task explicitly requests those changes.
- Keep game code, comments, and visible source strings in English.
- Test the game directly in a browser and verify its integration with the PLAYROOM player when browser access is available.
