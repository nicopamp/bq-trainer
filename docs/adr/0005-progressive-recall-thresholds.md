# Progressive recall thresholds in the Learn Flow

> **Amended 2026-06-11:** the implemented thresholds are **80% / 85% / 90%** (`RECALL_THRESHOLDS` in `lib/grading.ts`), not the 80/90/95 originally decided below. The final pass is capped at 0.90 because KJV archaic words ("treatise", "saith") are reliably misheard by ASR even when spoken correctly; proper-noun exclusion and fuzzy matching absorb most errors, and the 0.90 cap absorbs the rest. The progressive-curve rationale is unchanged.

## Context
The Recall step (step 3 of the Learn Flow) requires 3 passing recitations before a verse Graduates. Pass/fail is determined by ASR Tolerance — word-overlap between the user's spoken transcript and the KJV target text.

A flat 75% threshold was too lenient: a user could graduate a verse they hadn't internalized, since 75% word overlap leaves room for missing key words. But a flat 100% threshold causes false failures on KJV archaisms ("thereof," "brethren," "aforetime"), proper names, and non-native accents, where ASR accuracy is systematically lower.

## Decision
Replace the flat 75% threshold with a progressive curve across the three passes: Pass 1 at 80%, Pass 2 at 90%, Pass 3 at 95%. Implemented as a `RECALL_THRESHOLDS` array indexed by pass number in `lib/grading.ts`.

## Alternatives considered
- **Flat 75% threshold** — rejected as too lenient; users could graduate on 3 identical low-overlap attempts without meaningfully improving.
- **Flat 100% threshold** — rejected because ASR artifacts on KJV vocabulary cause false failures that penalize ASR quality rather than the quizzer's recall.
- **Requiring more than 3 passes** — rejected because it increases friction without addressing the threshold problem. The three-pass structure is retained; only the thresholds change.

## Consequences
- Users must genuinely improve pass-to-pass to Graduate; coasting on a floor score is no longer sufficient.
- The mistake-highlighting UI (target verse with missed words highlighted) becomes more important — users need to see exactly which words they're missing to close the gap between passes.
- Threshold values are surfaced in `RECALL_THRESHOLDS` (not magic numbers) so they can be tuned if ASR quality degrades in a future browser update.
