# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- Drill `↓` shortcut is now a true skip (advances without recording an *Again* review); session-complete stats count only graded reviews
- Home review CTA shows the four drill-mode names without invented per-mode counts
- Audio Mode multiple-choice distractors are generated without duplicates and without the hardcoded 9-chapter cap (`lib/refChoices.ts`)

### Fixed
- `/drill` no longer crashes server rendering (`localStorage` read moved out of render; also fixes the hydration mismatch from shuffling during SSR)
- Finish-it and Type-out reference badges show the verse's actual book instead of hardcoded "ACTS"
- "Up next to learn" card on mobile shows the real chapter/verse instead of "First verse in …"
- Pinch-zoom is no longer blocked (`maximumScale: 1` removed from viewport)

## [1.0.0] - 2026-05-19

### Added
- CI test gate: Vitest unit tests run on every PR to `main` and `release`
- Dormant Playwright E2E workflow (ready to activate once CI Supabase secrets are provisioned)
- `release` branch as production target; `main` becomes the staging deployment
- Branch protection on both `main` and `release` requiring PR + CI to pass
- Coding standards, ADR template, and issue templates
- Release process: batched GitHub Releases with semver and Keep a Changelog

### Changed
- CHANGELOG.md `[Unreleased]` comparison link now points to `release` branch

### Fixed
- TypeOut grading: bag-of-words matching at 95% threshold (was positional/100%); grade buttons are sole path forward
- Voice unavailability detection in `useVoiceGrading`
- Fonts CSP allowlist (`fonts.googleapis.com`, `fonts.gstatic.com`)
- `allowedOrigins` uses `URL.host` instead of regex strip

## [0.1.0] - 2026-05-18

### Added
- Learn Flow: 5-step initial memorization sequence (Read → Chunk → Trace → Recall → Graduate)
- Drill modes: Audio, Finish-it, Type-out, Ref-to-verse
- FSRS spaced-repetition scheduling with `new → learning → review → mastered` state machine
- Audio Mode with adaptive reference input (multiple-choice in `learning`, free-type in `review`)
- Verse Cue system: minimum opening words to uniquely identify a verse per chapter, pre-generated as MP3s
- Home dashboard: verse heatmap, due-review CTA, streak display
- Chapter verse list with mastery states
- Verse Detail Page with Drill, Learn, and Reset CTAs
- Progress page: streak, overall progress, chapter breakdown
- Events system: user-configured milestones with name, date, and chapter scope; home screen readiness display
- Practice mode: off-schedule drill sessions available when no reviews are due
- Magic-link authentication via Supabase
- Onboarding walkthrough for first-run users
- KJV text for Acts 1–9 seeded via `npm run seed`

[Unreleased]: https://github.com/nicopamp/bq-trainer/compare/v1.0.0...release
[1.0.0]: https://github.com/nicopamp/bq-trainer/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/nicopamp/bq-trainer/releases/tag/v0.1.0
