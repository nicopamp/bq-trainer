"use client";

import { useState, useEffect, useCallback } from "react";
import { submitReview } from "@/lib/actions/reviews";
import type { DrillMode } from "@/lib/supabase/types";
import { shuffleRotation } from "@/lib/drillRotation";

type Mode = "audio" | "finish_it" | "type_out" | "ref_to_verse";

export interface DrillItemInput {
  verseId: number;
  book: string;
  chapter: number;
  verseNum: string | number;
  text: string;
  state: string;
  cueText: string;
}

export interface DrillItem extends DrillItemInput {
  mode: Mode;
}

export interface DrillSessionResult {
  grade: number;
  mode: string;
}

export interface ModeProgress {
  mode: Mode;
  total: number;
  completed: number;
  status: "done" | "active" | "queued";
}

export interface DrillSession {
  /** undefined until modes are assigned on the client (and after the last item) */
  current: DrillItem | undefined;
  idx: number;
  total: number;
  progress: number;
  vref: string;
  results: DrillSessionResult[];
  done: boolean;
  modeProgress: ModeProgress[];
  handleResult: (grade: 1 | 2 | 3 | 4, transcript?: string, accuracy?: number) => Promise<void>;
  /** Advance without recording a review (true skip — no FSRS impact). */
  skip: () => void;
}

export function useDrillSession(items: DrillItemInput[]): DrillSession {
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState(false);
  const [results, setResults] = useState<DrillSessionResult[]>([]);

  // Mode assignment reads localStorage and shuffles, so it must run only on the
  // client after mount — in render it would crash SSR (no localStorage) and the
  // random order would never match between server and client (hydration mismatch).
  const [orderedItems, setOrderedItems] = useState<DrillItem[]>([]);
  useEffect(() => {
    const order = localStorage.getItem("bqt_drill_order") ?? "mixed";
    const rotation = shuffleRotation(order) as Mode[];
    setOrderedItems(items.map((item, i) => ({ ...item, mode: rotation[i % rotation.length] })));
  }, [items]);

  const current = orderedItems[idx];

  const advance = useCallback(() => {
    if (idx + 1 >= orderedItems.length) {
      setDone(true);
    } else {
      setIdx(idx + 1);
    }
  }, [idx, orderedItems.length]);

  const handleResult = useCallback(async (grade: 1 | 2 | 3 | 4, transcript?: string, accuracy?: number) => {
    if (!current) return;
    setResults((r) => [...r, { grade, mode: current.mode }]);

    await submitReview({
      verseId: current.verseId,
      drillMode: current.mode as DrillMode,
      grade,
      transcript,
      accuracy,
    });

    advance();
  }, [current, advance]);

  // Derive per-mode progress in first-appearance order
  const seenModes: Mode[] = [];
  for (const item of orderedItems) {
    if (!seenModes.includes(item.mode)) seenModes.push(item.mode);
  }
  const currentMode = done ? undefined : orderedItems[idx]?.mode;
  const modeProgress: ModeProgress[] = seenModes.map(mode => {
    const total = orderedItems.filter(i => i.mode === mode).length;
    const completed = results.filter(r => r.mode === mode).length;
    const status: "done" | "active" | "queued" =
      completed === total ? "done" :
      mode === currentMode ? "active" :
      "queued";
    return { mode, total, completed, status };
  });

  return {
    current,
    idx,
    total: orderedItems.length,
    progress: orderedItems.length > 0 ? idx / orderedItems.length : 0,
    vref: current ? `${current.chapter}:${current.verseNum}` : "",
    results,
    done,
    modeProgress,
    handleResult,
    skip: advance,
  };
}
