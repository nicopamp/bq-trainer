# Redesign Audio Mode as a two-part adaptive drill

## Context
The original Audio Mode (hear full verse → pick reference from 4 choices) was not aligned with any competition question format. Quizzers need to practice the Quotation Completion Question format: hear opening words, recall the rest, and identify the reference — in that order.

## Decision
Redesign Audio Mode to: (1) play the Verse Cue, (2) quizzer completes the verse aloud, then (3) quizzer identifies the reference. Reference identification uses Adaptive Reference Input — multiple-choice while the verse is in `learning` state, free-type once it reaches `review` state.

## Alternatives considered
- **Keep original hear-full-verse → pick-reference** — rejected because it did not model the competition format and the full verse audio gave away the content before the quizzer had to recall anything.
- **Always free-type for reference identification** — rejected because it adds cognitive load for newer verses before the quizzer has built familiarity. The Graduation boundary (learning → review) is the natural threshold since it already indicates demonstrated recall.
- **Identify reference before completing the verse** — rejected because competition order is recall-first, locate-second. Reversing the order would make the mode easier but less realistic.

## Consequences
- Audio Mode is clearly distinct from Finish-it Mode, which drills spoken completion only with no reference component.
- The `review` state boundary (Graduation from Learn Flow) now governs two behaviors: FSRS scheduling and the Adaptive Reference Input threshold.
