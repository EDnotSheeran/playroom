# Game projects

Each immediate subfolder in this directory is treated as an independent game when it contains an `index.html` file.

## Required structure

```text
public/games/
└── my-game/
    ├── index.html
    ├── cover.svg
    ├── icon.svg
    ├── styles/
    ├── scripts/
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
