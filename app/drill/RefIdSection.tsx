"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { DrillItem } from "./useDrillSession";

interface Props {
  item: DrillItem;
  vref: string;
  onAnswered: () => void;
}

export function RefIdSection({ item, vref, onAnswered }: Props) {
  const fullVref = `${item.book} ${vref}`;
  const isLearning = item.state === "learning";

  const [choices] = useState<string[]>(() => {
    const ch = item.chapter;
    const v = Number(item.verseNum);
    const distractors = [
      `${item.book} ${ch}:${v === 1 ? 2 : v - 1}`,
      `${item.book} ${ch === 1 ? 2 : ch - 1}:${v}`,
      `${item.book} ${ch + 1 > 9 ? ch - 1 : ch + 1}:${Math.max(1, v - 2)}`,
    ];
    return [fullVref, ...distractors].sort(() => Math.random() - 0.5);
  });

  const [refSelected, setRefSelected] = useState<string | null>(null);
  const [refInput, setRefInput] = useState("");
  const [refRevealed, setRefRevealed] = useState(false);

  // Placeholder uses a different chapter so it never reveals the answer
  const exampleChapter = item.chapter === 1 ? 2 : item.chapter - 1;
  const placeholder = `e.g. ${item.book} ${exampleChapter}:1`;

  const refCorrect = isLearning
    ? refSelected === fullVref
    : refInput.trim().toLowerCase() === fullVref.toLowerCase();

  const handleSelect = (choice: string) => {
    if (refSelected) return;
    setRefSelected(choice);
    onAnswered();
  };

  const handleCheck = () => {
    if (refInput.trim().length < 2) return;
    setRefRevealed(true);
    onAnswered();
  };

  return (
    <div className="card" style={{ padding: "14px 16px", marginTop: 10 }}>
      <div className="eyebrow" style={{ marginBottom: 12, fontSize: 10 }}>identify the reference</div>

      {isLearning ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {choices.map((choice, i) => {
            const isCorrect = choice === fullVref;
            const isSelected = choice === refSelected;
            let bg = "var(--bg-deep)";
            let border = "1px solid var(--hairline)";
            let color = "var(--ink)";
            if (refSelected) {
              if (isCorrect) { bg = "var(--leaf-500)"; border = "1px solid var(--leaf-500)"; color = "#fff"; }
              else if (isSelected) { bg = "var(--rust-500)"; border = "1px solid var(--rust-500)"; color = "#fff"; }
            }
            return (
              <button
                key={choice}
                onClick={() => handleSelect(choice)}
                style={{ background: bg, border, borderRadius: "var(--r-md)", padding: "12px 14px", display: "flex", alignItems: "center", gap: 12, cursor: refSelected ? "default" : "pointer", color, textAlign: "left", fontFamily: "var(--font-body)", width: "100%" }}
              >
                <div style={{ width: 22, height: 22, borderRadius: 11, border: refSelected && isCorrect ? "none" : "1.4px solid var(--hairline)", background: refSelected && isCorrect ? "rgba(255,255,255,.25)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
                  {refSelected && isCorrect
                    ? <Icon name="check" size={12} color="#fff" strokeWidth={2.4} />
                    : String.fromCharCode(65 + i)}
                </div>
                <span className="t-display" style={{ fontSize: 18, fontWeight: 500 }}>{choice}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <input
            type="text"
            value={refInput}
            onChange={(e) => !refRevealed && setRefInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCheck()}
            disabled={refRevealed}
            placeholder={placeholder}
            style={{ width: "100%", padding: "10px 14px", background: "var(--bg-deep)", border: "1px solid var(--hairline)", borderRadius: "var(--r-md)", fontSize: 16, fontFamily: "var(--font-display)", color: "var(--ink)", outline: "none" }}
          />
          {!refRevealed ? (
            <button
              onClick={handleCheck}
              style={{ width: "100%", padding: "10px 0", borderRadius: "var(--r-md)", border: "none", cursor: refInput.trim().length < 2 ? "default" : "pointer", background: "var(--saffron-500)", color: "#fff", fontSize: 14, fontFamily: "var(--font-body)", fontWeight: 600, opacity: refInput.trim().length < 2 ? 0.4 : 1, transition: "opacity 150ms" }}
            >
              Check
            </button>
          ) : (
            <div style={{ padding: "10px 14px", borderRadius: "var(--r-md)", background: refCorrect ? "var(--leaf-500)" : "var(--rust-500)", color: "#fff", fontSize: 14, fontWeight: 600 }}>
              {refCorrect ? "Correct!" : `Answer: ${fullVref}`}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
