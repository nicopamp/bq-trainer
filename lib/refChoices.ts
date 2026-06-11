/**
 * Multiple-choice reference options for Audio Mode's learning-state ref phase.
 * Returns the correct reference plus three unique nearby distractors, shuffled.
 * Distractors prefer the same chapter (forces precise verse knowledge) and the
 * adjacent chapter below, so no hardcoded book-length cap is needed.
 */
export function generateRefChoices(
  book: string,
  chapter: number,
  verse: number,
  rand: () => number = Math.random,
): string[] {
  const correct = `${book} ${chapter}:${verse}`;
  const adjacentChapter = chapter > 1 ? chapter - 1 : chapter + 1;
  const candidates: Array<[number, number]> = [
    [chapter, verse === 1 ? verse + 1 : verse - 1],
    [chapter, verse + 1],
    [adjacentChapter, verse],
    [chapter, verse + 2],
    [adjacentChapter, Math.max(1, verse - 2)],
    [chapter, verse + 3],
  ];

  const distractors: string[] = [];
  for (const [c, v] of candidates) {
    const ref = `${book} ${c}:${v}`;
    if (ref !== correct && !distractors.includes(ref)) distractors.push(ref);
    if (distractors.length === 3) break;
  }

  const all = [correct, ...distractors];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}
