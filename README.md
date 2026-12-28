# PLAYROOM

A personal arcade for discovering, collecting, and playing independent browser games.

## Stack

- Next.js 16 App Router
- React 19
- Tailwind CSS v4
- shadcn/ui with Base UI primitives
- Static export hosted on GitHub Pages

## Local development

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Add a game

Create a folder inside `public/games/`. Every game must include an `index.html` entry point.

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

The cover and icon can be SVG or PNG and are optional. The folder name becomes the initial display title. Use relative asset paths inside each game.

The catalog is discovered automatically before every production build:

```bash
npm run catalog
npm run build
```

No dashboard code changes are needed when adding or removing a valid game folder.

See [public/games/README.md](public/games/README.md) for the complete game folder convention.

## GitHub Pages

The production workflow deploys the `out/` directory to GitHub Pages only when a semantic-version tag matching `v*.*.*` is pushed (for example, `v0.1.0`). Commits pushed to `main` do not trigger a build or deployment.

## Versioning and releases

PLAYROOM follows Semantic Versioning. The current project version is `0.1.0`, declared in `package.json` and shown in the dashboard. Versions are created manually when a release is approved; commits never create versions automatically.

For each approved release:

1. Update the `version` field in `package.json`.
2. Move the completed changes from `[Unreleased]` into a dated version section in `CHANGELOG.md`.
3. Commit those changes to `main`.
4. Create and push the matching annotated tag. For example:

   ```bash
   git tag -a v0.1.0 -m "PLAYROOM v0.1.0"
   git push origin v0.1.0
   ```

The workflow verifies that the pushed tag matches the version in `package.json` before building and deploying. Only the tag push triggers GitHub Pages.

The repository project site uses:

`https://ednotsheeran.github.io/games/`

The build defaults to `NEXT_PUBLIC_BASE_PATH=/games`. In the repository settings, configure **Pages → Build and deployment → Source → GitHub Actions**.

## Future custom domain

When a custom domain is ready:

1. Add the domain to GitHub Pages settings and create the required DNS records.
2. Add a `public/CNAME` file containing the domain.
3. Change the `NEXT_PUBLIC_BASE_PATH` value in `.github/workflows/deploy.yml` from `/games` to an empty string.

The application and game folder structure do not need to change.

## Build

```bash
npm run build
```

Next.js writes the static site to `out/`.
