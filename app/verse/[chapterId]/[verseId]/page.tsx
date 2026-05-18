import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { createClient } from "@/lib/supabase/server";
import { extractVerse, getActiveBook, getVerseDetail } from "@/lib/supabase/queries";
import type { VerseState } from "@/lib/supabase/types";
import { getVerseDetailActions } from "@/lib/verseDetail";
import { ResetVerseProgressForm } from "./ResetVerseProgressForm";

const stateLabels: Record<VerseState, string> = {
  new: "new",
  learning: "learning",
  review: "review",
  mastered: "mastered",
  stale: "stale",
};

export default async function VerseDetailPage({
  params,
}: {
  params: Promise<{ chapterId: string; verseId: string }>;
}) {
  const { chapterId, verseId } = await params;
  const chapter = parseInt(chapterId, 10);
  const verseNum = parseInt(verseId, 10);

  if (!Number.isFinite(chapter) || !Number.isFinite(verseNum)) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const activeBook = await getActiveBook(supabase, user.id);
  const verse = await getVerseDetail(supabase, user.id, chapter, verseNum, activeBook);
  if (!verse) notFound();

  const userVerse = extractVerse(verse.user_verses);
  const state = userVerse?.state ?? "new";
  const actions = getVerseDetailActions({
    chapter: verse.chapter,
    verse: verse.verse,
    verseId: verse.id,
    state,
  });

  return (
    <div className="bqt-screen">
      <div className="paper-grain" />

      <div style={{ position: "relative", zIndex: 1, padding: "10px 22px 14px", display: "flex", alignItems: "center", gap: 14 }}>
        <Link href={actions.backHref} style={{ lineHeight: 0, color: "var(--ink)" }} aria-label={`Back to ${verse.book} ${verse.chapter}`}>
          <Icon name="chevron-left" size={22} color="var(--ink)" />
        </Link>
        <div style={{ flex: 1 }}>
          <div className="eyebrow">{verse.book} · KJV</div>
          <div className="t-display" style={{ fontSize: 22, lineHeight: 1 }}>
            {verse.book} {verse.chapter}:{verse.verse}
          </div>
        </div>
      </div>

      <main className="screen-scroll" style={{ position: "relative", zIndex: 1, padding: "12px 22px 24px" }}>
        <div className="chip" style={{ marginBottom: 18 }}>
          <div className={`hm-cell lvl-${state}`} style={{ width: 8, height: 8 }} />
          <span>{stateLabels[state]}</span>
        </div>

        <section className="card" style={{ padding: "24px 22px", borderRadius: "var(--r-lg)" }}>
          <p className="t-display" style={{ fontSize: 25, lineHeight: 1.48, color: "var(--ink)", fontWeight: 400 }}>
            {verse.text}
          </p>
        </section>
      </main>

      <div className="bottom-bar" style={{ padding: "14px 22px 28px", display: "flex", flexWrap: "wrap", gap: 10 }}>
        {actions.learnHref ? (
          <Link href={actions.learnHref} className="btn btn-ghost btn-md" style={{ flex: "1 1 140px", display: "flex" }}>
            <Icon name="book" size={16} color="var(--ink)" />
            Learn this verse
          </Link>
        ) : null}
        {actions.canReset ? <ResetVerseProgressForm verseId={verse.id} /> : null}
        <Link href={actions.drillHref} className="btn btn-primary btn-md" style={{ flex: "1 1 150px", display: "flex" }}>
          Drill this verse
          <Icon name="chevron-right" size={16} color="var(--bg)" />
        </Link>
      </div>
    </div>
  );
}
