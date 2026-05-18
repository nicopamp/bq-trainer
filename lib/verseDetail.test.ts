import { describe, expect, it } from "vitest";
import { getVerseDetailActions } from "./verseDetail";

describe("getVerseDetailActions", () => {
  it("links detail CTAs to chapter, single-verse drill, and learn for new verses", () => {
    expect(getVerseDetailActions({ chapter: 3, verse: 12, verseId: 42, state: "new" })).toEqual({
      backHref: "/chapter/3",
      drillHref: "/drill?chapter=3&verse=42",
      learnHref: "/learn/3/12",
      canReset: false,
    });
  });

  it("hides the learn CTA for graduated verses", () => {
    expect(getVerseDetailActions({ chapter: 3, verse: 12, verseId: 42, state: "review" }).learnHref).toBeNull();
    expect(getVerseDetailActions({ chapter: 3, verse: 12, verseId: 42, state: "mastered" }).learnHref).toBeNull();
  });

  it("shows reset only after a verse has progress", () => {
    expect(getVerseDetailActions({ chapter: 3, verse: 12, verseId: 42, state: "new" }).canReset).toBe(false);
    expect(getVerseDetailActions({ chapter: 3, verse: 12, verseId: 42, state: "learning" }).canReset).toBe(true);
    expect(getVerseDetailActions({ chapter: 3, verse: 12, verseId: 42, state: "review" }).canReset).toBe(true);
    expect(getVerseDetailActions({ chapter: 3, verse: 12, verseId: 42, state: "mastered" }).canReset).toBe(true);
  });
});
