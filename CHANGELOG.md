# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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

[Unreleased]: https://github.com/nicopamp/bq-trainer/compare/v0.1.0...release
[0.1.0]: https://github.com/nicopamp/bq-trainer/releases/tag/v0.1.0
