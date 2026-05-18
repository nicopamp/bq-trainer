# Batched GitHub Releases with Keep a Changelog format

## Context
As the app approaches MVP, there is no formal process for tracking what has shipped to production. Every PR merge deploys automatically via Vercel, but there is no versioning, no changelog, and no way to identify what code is running in production at any given time. A release process is needed to create meaningful milestones, communicate changes, and support future debugging ("what changed between now and when this bug appeared?").

## Decision
Use batched GitHub Releases with semver tags and a human-maintained `CHANGELOG.md` following the Keep a Changelog format. Releases are cut when a meaningful feature set is complete — not on every PR merge. The `package.json` version is bumped in sync with each release. Release notes in GitHub mirror the `CHANGELOG.md` entry for that version.

## Alternatives considered
- **Per-PR releases** — rejected because individual PRs are too granular to be meaningful milestones; a changelog of 50 single-fix entries conveys less than a few named releases.
- **Auto-generated changelog from conventional commits** — rejected because it adds overhead to every commit message and requires tooling (`standard-version`, `release-it`) with ongoing maintenance. Human-written entries are more readable and require no tooling.
- **CalVer or simple incremental versioning** — rejected in favor of semver, which is universally understood and naturally communicates the significance of a change (patch vs. minor vs. major).
- **In-app "what's new" UI** — deferred. The current user base is small enough that internal tracking suffices. Can be added later by piping `CHANGELOG.md` into a UI component.

## Consequences
- Cutting a release requires a PR that: (1) updates `CHANGELOG.md` (moves `[Unreleased]` entries under a new version header), (2) bumps `package.json` version, (3) runs `gh release create vX.Y.Z` after merge.
- The `[Unreleased]` section of `CHANGELOG.md` is the running log of unshipped changes — add entries there as PRs merge.
- `1.0.0` is reserved for the declared MVP milestone.
- This process is internal only; no user-facing release communication is planned for now.
