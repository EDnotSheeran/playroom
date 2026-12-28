---
name: playroom-add-game
description: "Add a new standalone browser game to PLAYROOM or integrate an existing HTML game. Use when creating a game folder, importing game assets, defining achievements, or updating game catalog metadata."
---

# Add a Game to PLAYROOM

Use this workflow when adding a new game or integrating an existing browser game.

## Required reading

- `AGENTS.md`
- `.agents/rules/project.md`
- `.github/instructions/games.instructions.md`
- `docs/game-development.md`

## Workflow

1. Inspect `public/games/`, the shared storage helper, and the catalog discovery script before changing anything.
2. Confirm the intended game slug. Use lowercase letters, numbers, hyphens, and underscores; keep it stable.
3. Create the game as an independent folder at `public/games/<slug>/`.
4. Provide an `index.html` entry point. Keep game assets inside that folder and use paths relative to the HTML file.
5. Add optional `cover.svg` or `cover.png` and `icon.svg` or `icon.png` only when appropriate. Follow the visual conventions of existing games.
6. Keep the game independent of Next.js runtime APIs and server-side functionality. It must run as static browser content inside the PLAYROOM iframe.
7. If the game tracks achievements or statistics, load `../shared/playroom-storage.js` before the game script and use `window.PlayroomStorage`.
8. Define achievements in `achievements.json` when applicable. Use stable achievement IDs and preserve the documented schema.
9. Run `npm run catalog` after changing game folders. Inspect the generated `src/data/games.json` diff; do not discard unrelated generated changes.
10. Run `npm run dev` and verify the game directly and through its PLAYROOM player when the environment allows it.

## Preserve existing behavior

- Do not modify another game's files or mechanics.
- Do not change the storage schema or helper to accommodate one game without explicit approval.
- Do not rename an existing slug casually; saved progress is keyed by slug.
- Do not add dependencies to the main application for a standalone game unless explicitly approved.
- Respect GitHub Pages hosting under the `/playroom` base path.

## Completion report

List the new game files, catalog changes, storage/achievement integration, and the checks actually performed. Clearly state any browser checks the project owner still needs to run.
