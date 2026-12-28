# Development Workflow

This document describes the internal development and release process for PLAYROOM. It is intended for project contributors, not end users.

## Commit conventions

All commits must follow Conventional Commits:

```text
<type>(<scope>): <description>
```

Examples:

- `feat(dashboard): add game filtering`
- `fix(player): handle fullscreen exit`
- `docs(games): clarify game folder structure`
- `ci(release): deploy only on version tags`

Use a concise, meaningful scope and describe the change in the imperative mood. Keep project source, UI strings, comments, and documentation in English.

## Versioning

PLAYROOM follows Semantic Versioning (SemVer):

- `MAJOR`: incompatible changes to the project.
- `MINOR`: new functionality that remains backward-compatible.
- `PATCH`: backward-compatible fixes.

The initial project version is `0.1.0`. The version is declared in the root `package.json` and displayed in the dashboard. The dashboard reads the value from package metadata; do not hardcode a separate version string in the UI.

Versions are decided manually by the project owner. Commits and merges never create versions automatically.

## Changelog

The root `CHANGELOG.md` follows Keep a Changelog and is the user-facing record of changes in published releases.

During development, relevant changes may be accumulated under `[Unreleased]`. When a release is approved:

1. Review the accumulated changes and organize them under the appropriate categories (Added, Changed, Deprecated, Removed, Fixed, or Security).
2. Move the completed entries from `[Unreleased]` into a dated section named for the new version.
3. Leave a fresh `[Unreleased]` section for subsequent work.
4. Update the `version` field in the root `package.json` to match the release.

Do not create a release or tag unless the project owner explicitly approves it.

## Release and deployment

The GitHub Pages workflow is configured to run only when a version tag matching `v*.*.*` is pushed. Commits pushed to `main` do not trigger a build or deployment.

After the version and changelog updates have been committed to `main`:

1. Create an annotated tag matching the package version. For example, for version `0.1.0`:

   ```bash
   git tag -a v0.1.0 -m "PLAYROOM v0.1.0"
   ```

2. Push that tag:

   ```bash
   git push origin v0.1.0
   ```

3. GitHub Actions checks that the tag version matches `package.json`, runs the production build, and deploys the generated `out/` directory to GitHub Pages.

A mismatched tag and package version fails validation before the build. Never push a tag merely to test the workflow; tags represent approved releases.
