# Split grading standard by input mode: strict for Type-out, lenient for voice

## Context
The app trains word-perfect recall to match the Quotation Question competition standard. Applying strict grading to voice drill modes would penalize quizzers for speech recognition errors rather than actual recall failures — a particular problem for users with accents, where ASR accuracy is systematically lower on KJV archaisms ("thereof," "brethren," "aforetime") and proper names.

## Decision
Apply strict word-overlap grading (95% threshold, binary pass/fail, punctuation ignored) to Type-out only. Apply ASR Tolerance (≥ 75% word-overlap) to all voice modes (Finish-it, Ref-to-verse, Audio Mode completion).

## Alternatives considered
- **Strict grading for all modes** — rejected because ASR artifacts on KJV vocabulary and accented speech cause false failures that reflect ASR quality, not the quizzer's recall.
- **Lenient grading for all modes** — rejected because it would remove the rigorous training path. Type-out is the one mode where the quizzer fully controls the output, making strict grading fair.

## Consequences
- Type-out Mode is the only path to word-perfect training; voice modes are accessible but not strictly graded.
- The 95% Type-out threshold (amended from 100% on 2026-05-18) absorbs minor typos without blurring the pass/fail line into a gradient. Voice modes continue to use the full 1–4 ASR Tolerance scale.
- A quizzer who only uses voice modes may not be prepared for the word-perfect standard of a Quotation Question.
