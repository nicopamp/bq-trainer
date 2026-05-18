# Staging branch model: main = staging, release = production, tests gate both

## Context
Every merge to `main` previously deployed directly to production via Vercel. With the release process established in ADR-0007, batched releases need a QA gate before code reaches users. Without a staging environment, there is no way to manually smoke-test a release candidate or run automated tests against a pre-production build. Additionally, the app has no automated test suite — adding one requires a branch model where tests can gate merges before they reach production.

## Decision
Introduce a `release` branch as the production target. `main` becomes the staging branch. Vercel production is remapped from `main` to `release`; Vercel staging tracks `main`. Automated tests run on every PR to `main` (catching regressions early) and again on the release PR (`main` → `release`) as a final gate. A manual smoke test on staging is required before opening a release PR. Tests are introduced incrementally: unit tests for pure logic (FSRS scheduling, grading thresholds) first, then E2E tests for critical user paths (Learn Flow, Drill, auth).

## Alternatives considered
- **`develop` = staging, `main` = production** — rejected because it requires retargeting all existing PRs and agent workflows to `develop`. The `main`-as-staging model preserves the existing day-to-day workflow with minimal disruption.
- **Gate tests on `release` only** — rejected because regressions caught only at release time have already accumulated across multiple merged PRs, making them harder to isolate. Gating on both `main` and `release` catches issues at the source.
- **Gate tests on `main` only** — rejected as insufficient. The release PR is the last line of defence before production; skipping a final test run removes the safety net for any environment-specific issues.
- **No staging environment** — rejected because manual QA requires a stable pre-production URL that is not the live production app.

## Consequences
- The `release` branch must be created from `main` before Vercel is remapped.
- Vercel production environment must be reconfigured to track `release` instead of `main`.
- CLAUDE.md and AGENTS.md must clarify that day-to-day PRs target `main`; release PRs target `release`.
- A GitHub Actions workflow must exist for the test suite. Initially a stub; expanded as unit and E2E tests are written.
- The release process (ADR-0007) gains a mandatory step: open the release PR only after the staging deployment passes manual smoke test.
- `1.0.0` = MVP remains the version milestone; it will be the first release cut under this new model.
