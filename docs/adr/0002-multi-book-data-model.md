# Design for multi-book from the start

## Context
Bible Quiz competition books rotate each year. Building the data model and UI around Acts 1–9 specifically would require code changes every time a new book is added — typically once per competition season.

## Decision
Design the `verses` table with `book`, `chapter`, `verse`, and `translation` columns from the start. New competition books are added by rerunning the seed script; no application code changes are required. The current deployment is seeded with Acts 1–9 KJV only.

## Alternatives considered
- **Hardcode Acts 1–9 into the data model and UI** — rejected because it would require code changes each competition year and embed a seasonal assumption into a long-lived codebase.

## Consequences
- UI components that display chapter lists, heatmaps, and navigation must treat the active book as a runtime value, not a compile-time constant.
- The `translation` column exists for future flexibility; only KJV is seeded and supported today (see scope boundaries in CONTEXT.md).
