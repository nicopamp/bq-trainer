# Holistic review — memorization science, training workflow, UI/UX, design

**Date:** 2026-06-11 · **Scope:** full app, focused on the memorization/training workflow.
**Method:** full read of the training engine (`lib/fsrs.ts`, `lib/grading.ts`, `lib/chunking.ts`, `lib/drillRotation.ts`, Learn Flow, all four drill modes, queries/actions) plus a live run of the dev server with screenshots of every main flow at desktop (1440×900) and mobile (Pixel 5) viewports against the preview Supabase.

## Executive summary

The foundation is genuinely science-based: FSRS scheduling, retrieval practice as the core loop, multi-modal encoding (read/listen/speak/type), cumulative phrase-building, and a first-letter scaffold are all well-supported techniques. The visual design is distinctive and cohesive.

The biggest gaps, in order of impact on "training better quizzers":

1. **Grading is word-order-blind everywhere.** Bag-of-words overlap cannot detect transposed or reordered words — the canonical Quotation Question failure mode. Type-out, the designated word-perfect mode, passes "the Spirit said unto Philip" and "Philip said unto the Spirit" identically.
2. **Graduation is massed, not spaced.** The 3 Recall passes happen back-to-back in one sitting; research on expanding retrieval says spacing initial retrievals (even by minutes) builds far more durable traces.
3. **Failed verses don't recirculate.** A verse graded *Again* vanishes until FSRS makes it due again — there is no within-session relearning step.
4. **`/drill` crashes server rendering on every load** (`localStorage` in a `useState` initializer) and silently falls back to client rendering.
5. Several grade-integrity leaks (tap-through Learn steps, ref-identification never affects the grade, mic-unavailable fallback graduates in 3 taps) mean FSRS can be fed data that doesn't reflect actual recall.

Sections below give the evidence and recommended fixes; a prioritized list is at the end.

---

## 1. Memorization science — what's working

- **FSRS with fuzz and 365-day cap** (`lib/fsrs.ts`) is the state of the art for scheduling; far better than fixed-interval SM-2 variants.
- **Retrieval practice is the core loop.** Every drill mode is a recall test, not re-reading. This is the single most evidence-backed choice in the app.
- **Learn Flow structure is sound**: Read (encoding) → Chunk (cumulative build, locks serial order) → Trace (first-letter mnemonic — a well-documented scripture-memory technique) → Recall (free retrieval) → Graduate. Progressive recall thresholds (ADR-0005) force pass-to-pass improvement.
- **Desirable difficulty progression** exists in Audio Mode's Adaptive Reference Input (multiple-choice → free-type as mastery grows).
- **Multi-modal encoding**: TTS/MP3 listening, speaking aloud, typing, and visual tracing engage different encoding pathways.
- **ASR Tolerance design** (proper-noun exclusion, fuzzy morphology matching, KJV-archaism allowances) is thoughtful and well-commented.

## 2. Memorization science — gaps and recommendations

### 2.1 Word-order blindness in all graders (high impact)
`gradeTypeOut`, `gradeVoice`, and `gradeRecallPass` (`lib/grading.ts`) all use bag-of-words overlap. Word order — the thing a Quotation Question judge listens for — is never checked. A `wordResults`-style sequence alignment (LCS or word-level Levenshtein; an `editDistance` helper already exists) would catch reordering. Recommendation: make Type-out order-sensitive first (the user fully controls output there, so ADR-0001's ASR-leniency rationale doesn't apply), then consider a softer order penalty for voice modes.

### 2.2 Massed recall at graduation (high impact)
The 3 Recall passes are consecutive within a single screen. Spacing effects are strong even at minute scales (expanding retrieval practice, Karpicke & Roediger). Options, cheapest first:
- Insert a forced delay/distractor between passes (e.g., return to chunk view, or 60-s "review another verse" interlude).
- When learning multiple verses, interleave their Recall passes (A-B-A-C-B-C) instead of finishing one verse at a time.
- Schedule the first FSRS review same-day (hours, not `+1d`) so the fragile first trace gets one more retrieval before sleep. `GRADUATION_FSRS_SEED.dueDays = 1` is currently a hardcoded jump to tomorrow.

### 2.3 No within-session relearning (high impact)
`useDrillSession` advances linearly; a verse graded *Again* is gone until FSRS re-dues it. Anki-style relearning (requeue failures to the end of the session, require one pass) is standard and cheap: on grade 1, push the item back onto the queue.

### 2.4 Grade-integrity leaks (medium-high)
FSRS output quality depends on honest inputs. Current leaks:
- **Learn steps 0–2 are tap-through** — acceptable (they're encoding steps), but combined with the Recall fallback below, a verse can graduate with zero verified recall.
- **Recall step with no speech support**: `handleMicTap` counts a pass per tap — three taps graduates the verse. Fall back to *typed* recall (grade with `gradeTypeOut`) instead of free passes.
- **Audio Mode ref phase never affects the grade**: `confirmedGrade` comes only from the completion attempt; picking the wrong reference costs nothing and isn't recorded. Competition requires the ref. At minimum cap the grade at Hard on a ref miss, and persist ref correctness in `reviews`.
- **Manual grade buttons remain after auto-grading**, allowing "Easy" after a 40% attempt. Reasonable for ASR-mistrust, but consider capping the manual grade at one level above the auto-grade.

### 2.5 Mode difficulty confounds FSRS state (medium)
One verse meets Type-out (hard) today and Audio (cued, lenient) next week; FSRS attributes the grade variance to memory strength. Mitigation options: keep per-mode performance visible in observability (reviews already store `drill_mode`), or bias hard modes toward verses with higher stability.

### 2.6 Fluency/latency is unmeasured (medium — ties to "competition-ready")
`submitReview` accepts `durationMs` but **no drill mode ever passes it** — the column is always null. Competition recall is time-pressured; response latency is the cheapest proxy for fluency and the natural backbone for the not-yet-defined "competition-ready" signal (flagged ambiguity in `CONTEXT.md`). Quick win: timestamp prompt-shown → answer-submitted in each mode and pass it through.

### 2.7 Event-aware retention (low, idea)
FSRS runs at default `request_retention` (0.90). With Events already modeled, desired retention could rise (e.g., 0.95) for in-scope verses as an Event approaches — sharper intervals exactly when word-perfect reliability matters.

## 3. Bugs found (verified)

| # | Severity | Bug | Where |
|---|---|---|---|
| 1 | High | `/drill` throws `TypeError: Cannot read properties of undefined (reading 'getItem')` during SSR on every load; React falls back to client rendering (confirmed in dev-server log). `localStorage` is read in a `useState` initializer. | `app/drill/useDrillSession.ts:54` |
| 2 | Medium | Audio Mode multiple-choice generates **duplicate distractors** for early verses (e.g., Acts 1:1 → "Acts 2:1" twice) and hardcodes the 9-chapter cap (`ch + 1 > 9`), breaking multi-book support (ADR-0002). | `app/drill/modes/AudioDrillMode.tsx:23-31` |
| 3 | Medium | Hardcoded `ACTS` badge in Finish-it and Type-out modes; `item.book` is available. MP3 paths also hardcode `acts_` (`lib/tts.ts:125,132`). | `FinishItDrillMode.tsx:39`, `TypeOutDrillMode.tsx:40` |
| 4 | Medium | Keyboard shortcut `↓` is labeled **"Skip"** in the drill sidebar but submits grade 1 (*Again*) — recording a lapse and hurting the verse's schedule. Either label it honestly or implement a true skip. | `DrillClient.tsx:195-197` |
| 5 | Low | Home CTA per-mode chips come from a fictional 35/40/15/10 split (`allocateDrillModes`); `Math.ceil` makes the chip counts sum to more than the verses due (screenshot: "6 verses due" with chips 3+3+1+1), and the real session assigns modes round-robin from a shuffled rotation. | `lib/home.ts:36-48` |
| 6 | Low | Mobile "Up next to learn" card always says "**First** verse in Acts N" even when pointing at e.g. 1:15. | `app/home/page.tsx:282` |
| 7 | Low | "Daily session goal" setting is written to `localStorage` and read by nothing — a dead preference. | `app/settings/SettingsClient.tsx` |
| 8 | Low | Audio Mode typed-ref check requires exact `"Acts 1:1"` format; `"1:1"` or `"acts 1.1"` are judged wrong. | `AudioDrillMode.tsx:192-193` |

## 4. UI/UX — desktop and mobile

Verified by screenshots at 1440×900 and Pixel 5.

**Good:** mobile-first screens are tight and legible; the home rail + heatmap on desktop is genuinely useful; learn/progress/chapter read well in the 600 px column; bottom CTAs are thumb-reachable; keyboard shortcuts exist for desktop drilling.

**Issues:**
- **Desktop drill is unconstrained.** `.drill-main > .bqt-screen { max-width: none }` makes the Type-out textarea and cards stretch ~1100 px with a huge dead zone below (screenshot: `desktop-drill`). Cap the drill content column (~640–720 px, centered) while keeping the sidebar.
- **Light-on-dark header collision.** `DrillHeader` uses light-theme tokens (`--ink-soft` close icon, `--bg-deep` progress track) but Audio Mode renders on `var(--ink)` near-black — low-contrast controls (screenshot: `mobile-drill`). Pass a `dark` variant or derive from mode.
- **Heatmap cells are ~11 px tap targets on mobile** (30-col grid at 393 px) yet are links to verse pages. Consider tap-to-zoom-row or a minimum 24 px hit area.
- **`maximumScale: 1`** in `app/layout.tsx` viewport blocks pinch-zoom — WCAG 1.4.4 failure and a real problem for a youth+parent audience. Remove it.
- **Muted-ink contrast:** `--ink-muted` (#8a7e6c) on `--bg` (#f6efe0) is ≈3.2:1 and is used at 10–11 px (eyebrows, mono labels) — below WCAG AA for body-size text. Darken a step for small sizes.
- Home legend omits the `stale` state that the heatmap can render.
- `submitReview` is awaited between cards with no error surface — a failed write (offline, flaky network at a quiz meet) silently loses the review; consider fire-and-forget with retry or a toast.

## 5. Visual design

The parchment/ink/saffron system with Fraunces display type is distinctive and consistently applied — no generic-AI look. Suggestions, all incremental:

- **Self-host fonts via `next/font`** instead of the render-blocking Google Fonts `@import` in `globals.css` (also removes a third-party request — relevant since SECURITY.md exists).
- **Add `:focus-visible` styles** to `.btn` and interactive cards; the drill flow advertises keyboard use but focus states are browser-default and visually inconsistent with the system.
- **Graduation schedule preview is fiction**: the +1d/+4d/+12d/+32d dots in `GraduateStep` don't come from FSRS. Either compute the real preview from the seeded card or soften the copy ("roughly: tomorrow, then a few days…").
- Inline-style density is very high (every page hand-rolls layout styles); not user-visible, but extracting the recurring patterns (feedback banner, grade-button row, stat cell) into components would keep future screens consistent. The grade-button row is currently re-implemented in four files.

## 6. Documentation drift found

- **ADR-0005** said Recall thresholds were 80/90/95; code uses 80/85/90 with a deliberate (commented) 0.90 cap for ASR on KJV archaisms. → ADR amended in this PR.
- **CLAUDE.md / AGENTS.md** said all drill modes "live in `app/drill/DrillClient.tsx`"; they were extracted to `app/drill/modes/*`. → fixed in this PR.
- `lib/grading.ts` header comment calls Type-out "strict character match"; it is a 95% bag-of-words overlap (ADR-0001 says word-overlap). Worth fixing alongside any grading change.

## 7. Prioritized recommendations

**Now (bugs, small):**
1. Guard the `localStorage` read in `useDrillSession` (SSR crash) — bug #1.
2. Fix "Skip" shortcut semantics — bug #4.
3. De-duplicate Audio Mode distractors + de-hardcode chapter cap and `ACTS` labels — bugs #2, #3.
4. Remove `maximumScale: 1`; fix "First verse in…" copy; make home mode chips honest (or drop the per-mode counts).

**Next (highest training value):**
5. Requeue *Again* verses within the drill session (2.3).
6. Order-sensitive grading for Type-out (2.1).
7. Replace the no-mic Recall fallback with typed recall; factor ref identification into the Audio Mode grade (2.4).
8. Pass `durationMs` from all drill modes (2.6) — unlocks fluency analytics and a future competition-ready signal.

**Later (design-level):**
9. Space the graduation retrievals / same-day first review (2.2) — likely the largest single retention win; deserves its own ADR.
10. Desktop drill layout cap, dark-header variant, focus-visible styles, `next/font`, contrast pass.
11. Event-aware retention targets (2.7).

Items 5–11 are good candidates for `/to-issues` to turn into tracked work.
