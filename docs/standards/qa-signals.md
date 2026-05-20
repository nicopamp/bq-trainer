# QA Signals

This document explains the non-blocking QA observability layer added alongside the required CI gates.

## Blocking vs. non-blocking checks

| Check | Required to merge | Where |
|---|---|---|
| `npm test` (unit tests) | **Yes** | `ci.yml` → `test` job |
| `npm run type-check` | **Yes** | `ci.yml` → `check` job |
| `npm run lint` | **Yes** | `ci.yml` → `check` job |
| `npm run build` | **Yes** | `ci.yml` → `check` job |
| Smoke E2E (`@smoke`) | **Yes** | `smoke.yml` |
| Full E2E | No (release/nightly only) | `e2e.yml` |
| Coverage report | **No** | `ci.yml` → `qa-signals` job |
| `npm audit` | **No** | `ci.yml` → `qa-signals` job |

The `qa-signals` CI job runs with `continue-on-error: true`. A failure there appears yellow in GitHub Actions but does **not** block merging. Investigate failures separately when they appear.

## Coverage

Coverage is a **visibility signal**, not a gate. There is no minimum percentage required to merge.

### Local

```bash
npm run test:coverage
```

Output is written to `coverage/`. Open `coverage/lcov-report/index.html` in a browser for a line-by-line breakdown.

### CI

The `qa-signals` job uploads a `coverage-report` artifact (retained 14 days) on every push to `main` or `release` and on every PR. Download it from the GitHub Actions run summary to inspect coverage trends.

### What to look for

- **Uncovered branches in `lib/`** — pure business logic (FSRS, event scope, grading) should be nearly fully covered. A gap here is a gap in confidence.
- **Low coverage in `app/`** — server components and route handlers are hard to unit-test; E2E smoke covers the critical path instead.
- **Sudden drops** — a large new file with no tests is worth a quick unit-test pass.

Coverage does not measure quality. A line executed in a test that doesn't assert anything still shows as covered.

## Dependency audit

`npm audit` runs non-blocking in `qa-signals`. Critical/high vulnerabilities already appear in the blocking `check` job (`npm audit --audit-level=high || true` — note: currently also non-blocking pending a decision on gating). Review audit output in CI artifacts and upgrade vulnerable packages proactively rather than waiting for a gate failure.
