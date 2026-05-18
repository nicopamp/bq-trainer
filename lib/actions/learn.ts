"use server";

import { revalidatePath } from "next/cache";
import { GRADUATION_FSRS_SEED } from "../fsrs";
import { withAuth } from "./withAuth";
import { updateUserVerse } from "../supabase/mutations";
import { advanceLearnStepSchema, resetVerseProgressSchema } from "./schemas";

export async function advanceLearnStep(verseId: number, nextStep: number) {
  advanceLearnStepSchema.parse({ verseId, nextStep });
  return withAuth(async (supabase, userId) => {
    const isGraduating = nextStep >= 5;
    await updateUserVerse(supabase, userId, verseId, {
      learn_step: isGraduating ? 0 : nextStep,
      state: isGraduating ? "review" : "learning",
      ...(isGraduating && {
        stability: GRADUATION_FSRS_SEED.stability,
        difficulty: GRADUATION_FSRS_SEED.difficulty,
        due_at: new Date(Date.now() + GRADUATION_FSRS_SEED.dueDays * 86_400_000).toISOString(),
      }),
    });
  });
}

export async function resetVerseProgress(verseId: number) {
  resetVerseProgressSchema.parse({ verseId });
  return withAuth(async (supabase, userId) => {
    await updateUserVerse(supabase, userId, verseId, {
      state: "new",
      learn_step: 0,
      stability: null,
      difficulty: null,
      due_at: null,
      last_reviewed_at: null,
      reps: 0,
      lapses: 0,
    });

    revalidatePath("/verse/[chapterId]/[verseId]", "page");
    revalidatePath("/chapter/[id]", "page");
  });
}
