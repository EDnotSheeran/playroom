# Game projects

Each immediate subfolder in this directory is treated as an independent game when it contains an `index.html` file.

## Required structure

```text
public/games/
├── shared/
│   └── playroom-storage.js
└── my-game/
    ├── index.html
    ├── cover.svg
    ├── icon.svg
    ├── achievements.json
    └── game.js
    └── assets/
```

## Discovery rules

- `index.html` is required. Folders without it are ignored.
- `cover.svg` or `cover.png` is used for the library card.
- `icon.svg` or `icon.png` is used in the game player header.
- Images are optional. The interface displays a built-in fallback when they are absent.
- The folder name becomes the initial game title. Use lowercase letters, numbers, hyphens, and underscores.
- Keep game assets inside the game's own folder and use relative paths from its `index.html`.

The catalog is generated automatically by `npm run catalog` and before every production build. No dashboard edits are needed when adding a valid game folder.

Games run in an iframe on their PLAYROOM page. The player provides a fullscreen control, and the iframe also allows games to request fullscreen themselves.

## PLAYROOM storage standard

All games must use the shared `playroom-storage.js` helper for achievements and game statistics. Load it before the game's own script:

```html
<script src="../shared/playroom-storage.js" defer></script>
<script src="game.js" defer></script>
```

The helper exposes `window.PlayroomStorage` and stores data under versioned, game-specific keys:

- `playroom:game:<slug>:achievements`
- `playroom:game:<slug>:stats`

Declare each game's achievement catalogue in its `achievements.json` file. The catalog discovery script includes these definitions in `src/data/games.json`, so locked achievements are visible before a player launches the game. Achievement records saved by the game use schema version 1 and contain `gameSlug` plus an `achievements` array. Each achievement has a stable `id`, `title`, `description`, `target`, `progress`, `unlocked`, and `unlockedAt` field. Keep IDs stable between game updates so existing player progress is retained.

Available methods:

- `defineAchievements(slug, definitions)`: register the game's achievement catalogue while preserving existing progress.
- `updateAchievementProgress(slug, id, value)`: advance progress; unlocks automatically at the target.
- `unlockAchievement(slug, id)`: unlock immediately.
- `getAchievements(slug)`: read the achievement document.
- `saveStats(slug, updates)`: merge game statistics into the game's stats document.
- `getStats(slug)`: read game statistics.

Use the exact folder slug as the first argument. The dashboard reads the standard achievement document and displays its progress automatically; game-specific UI does not need to call the dashboard.

The dashboard stores favorites in `playroom:favorites` as an array of game slugs and preferences in `playroom:preferences`. All data is local to the current browser and origin; it does not synchronize across devices or browsers.
