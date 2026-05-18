import type { VerseState } from "./supabase/types";

interface VerseDetailActionInput {
  chapter: number;
  verse: number;
  verseId: number;
  state: VerseState;
}

export function getVerseDetailActions({ chapter, verse, verseId, state }: VerseDetailActionInput) {
  const canLearn = state === "new" || state === "learning";

  return {
    backHref: `/chapter/${chapter}`,
    drillHref: `/drill?chapter=${chapter}&verse=${verseId}`,
    learnHref: canLearn ? `/learn/${chapter}/${verse}` : null,
    canReset: state !== "new",
  };
}
