"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui/Icon";
import { useVoiceGrading } from "@/lib/useVoiceGrading";
import { RefIdSection } from "../RefIdSection";
import type { DrillModeProps } from "../drillTypes";

export function FinishItDrillMode({ header, item, vref, isLast, onResult, shortcuts }: DrillModeProps) {
  const words = item.text.split(" ");
  const showCount = Math.min(3, Math.floor(words.length * 0.25));
  const prompt = words.slice(0, showCount).join(" ");
  const rest = words.slice(showCount).join(" ");

  const { start, isListening, transcript, gradeResult, autoGrade, voiceUnavailable, showManualGrade } =
    useVoiceGrading(rest);

  const displayTranscript = transcript || (voiceUnavailable ? "(voice not available — tap grade)" : "");

  const [confirmedGrade, setConfirmedGrade] = useState<1 | 2 | 3 | 4 | null>(null);
  const [refAnswered, setRefAnswered] = useState(false);

  // Auto-confirm grade when voice grading completes
  useEffect(() => {
    if (autoGrade !== null && confirmedGrade === null) setConfirmedGrade(autoGrade);
  }, [autoGrade, confirmedGrade]);

  const gradeConfirmed = confirmedGrade !== null;

  // Register grade shortcuts — sets confirmedGrade, does not advance
  useEffect(() => {
    const sc = shortcuts.current;
    if (!showManualGrade) { sc.grade = null; return; }
    sc.grade = (g) => setConfirmedGrade(g);
    return () => { sc.grade = null; };
  }, [showManualGrade, shortcuts]);

  return (
    <div className="bqt-screen">
      <div className="paper-grain" />
      {header}

      <div style={{ padding: "0 22px 14px", position: "relative", zIndex: 1 }}>
        <div className="eyebrow" style={{ color: "var(--saffron-700)" }}>Finish it</div>
        <div className="t-display" style={{ fontSize: 26, lineHeight: 1.1, marginTop: 2 }}>Speak the rest aloud</div>
      </div>

      {!gradeConfirmed && (
        <div style={{ padding: "0 22px", marginBottom: 14, position: "relative", zIndex: 1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 12px", background: "var(--ink)", color: "#fff", borderRadius: 999 }}>
            <div className="t-mono" style={{ fontSize: 10, color: "var(--saffron-300)", letterSpacing: "0.1em" }}>ACTS</div>
            <div className="t-display" style={{ fontSize: 14, fontStyle: "italic" }}>{vref}</div>
          </div>
        </div>
      )}

      <div className="screen-scroll" style={{ padding: "0 22px", position: "relative", zIndex: 1 }}>
        <div className="card" style={{ padding: "24px 20px", minHeight: 200 }}>
          <div className="t-display" style={{ fontSize: 22, lineHeight: 1.5 }}>
            <span style={{ color: "var(--ink)" }}>{prompt}</span>
            <span style={{ color: "var(--ink-muted)", fontStyle: "italic" }}> {displayTranscript || "…"}</span>
          </div>
          {displayTranscript && !voiceUnavailable && (
            <div style={{ marginTop: 16, padding: "10px 14px", background: "var(--bg-deep)", borderRadius: "var(--r-md)" }}>
              <div className="eyebrow" style={{ marginBottom: 4 }}>target ending</div>
              <div className="t-display-italic" style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.4 }}>{rest}</div>
            </div>
          )}
        </div>

        {showManualGrade && (
          <div style={{ marginTop: 10, padding: "12px 16px", borderRadius: "var(--r-lg)", background: gradeResult?.pass ? "var(--leaf-500)" : "var(--rust-500)", color: "#fff" }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
              {gradeResult !== null
                ? `${gradeResult.pass ? "Well done!" : "Not quite"} · ${Math.round(gradeResult.accuracy * 100)}% accuracy`
                : "Grade manually"}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {([1, 2, 3, 4] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setConfirmedGrade(g)}
                  style={{ flex: 1, padding: "7px 4px", fontSize: 13, fontFamily: "var(--font-body)", fontWeight: 500, background: confirmedGrade === g ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.18)", color: "#fff", border: confirmedGrade === g ? "1px solid rgba(255,255,255,.7)" : "1px solid rgba(255,255,255,.3)", borderRadius: "var(--r-md)", cursor: "pointer" }}
                >
                  {["Again", "Hard", "Good", "Easy"][g - 1]}
                </button>
              ))}
            </div>
          </div>
        )}

        {gradeConfirmed && (
          <RefIdSection item={item} vref={vref} onAnswered={() => setRefAnswered(true)} />
        )}
      </div>

      <div className="bottom-bar" style={{ padding: "16px 22px 28px", display: "flex", gap: 10 }}>
        {!displayTranscript ? (
          <button
            style={{ flex: 1, height: 64, borderRadius: 32, border: "none", cursor: "pointer", background: isListening ? "var(--leaf-500)" : "var(--rust-500)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}
            onClick={start}
          >
            <Icon name="mic-fill" size={20} color="#fff" />
            <span className="t-display" style={{ fontSize: 16 }}>{isListening ? "Listening…" : "Tap & speak"}</span>
          </button>
        ) : gradeConfirmed && refAnswered && (
          <button
            className="btn btn-saffron btn-lg"
            style={{ flex: 1 }}
            onClick={() => onResult(confirmedGrade, transcript || undefined, gradeResult?.accuracy ?? undefined)}
          >
            {isLast ? "Results" : "Next"} <Icon name="chevron-right" size={18} color="#fff" />
          </button>
        )}
      </div>
    </div>
  );
}
