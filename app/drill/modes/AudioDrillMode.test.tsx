// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AudioDrillMode } from "./AudioDrillMode";
import type { VoiceGradingState } from "@/lib/useVoiceGrading";
import type { DrillItem } from "../useDrillSession";
import type { ShortcutHandlers } from "../drillTypes";

let voiceState: VoiceGradingState;
const start = vi.fn();

vi.mock("@/lib/tts", () => ({
  speakCue: vi.fn(),
  stopSpeaking: vi.fn(),
}));

vi.mock("@/lib/useVoiceGrading", () => ({
  useVoiceGrading: () => voiceState,
}));

const item: DrillItem = {
  verseId: 1,
  book: "Acts",
  chapter: 1,
  verseNum: 8,
  text: "But ye shall receive power, after that the Holy Ghost is come upon you.",
  state: "review",
  cueText: "But ye shall receive power,",
  mode: "audio",
};

function renderAudioMode() {
  const shortcuts = { current: { grade: null, reveal: null } satisfies ShortcutHandlers };

  return render(
    <AudioDrillMode
      header={null}
      item={item}
      vref="1:8"
      onResult={vi.fn()}
      shortcuts={shortcuts}
    />,
  );
}

function audioModeElement() {
  return (
    <AudioDrillMode
      header={null}
      item={item}
      vref="1:8"
      onResult={vi.fn()}
      shortcuts={{ current: { grade: null, reveal: null } }}
    />
  );
}

describe("AudioDrillMode", () => {
  beforeEach(() => {
    start.mockReset();
    voiceState = {
      start,
      isListening: false,
      transcript: "",
      gradeResult: null,
      autoGrade: null,
      voiceUnavailable: false,
      showManualGrade: false,
    };
  });

  it("reveals the full verse after a failed speak attempt, then hides it on retry", () => {
    const { rerender } = renderAudioMode();

    fireEvent.click(screen.getByRole("button", { name: /ready to speak/i }));
    expect(document.body.textContent).not.toContain(item.text);

    voiceState = {
      ...voiceState,
      transcript: "after that",
      gradeResult: { pass: false, accuracy: 0.25, wordResults: [] },
      autoGrade: 1,
      showManualGrade: true,
    };
    rerender(audioModeElement());

    expect(document.body.textContent).toContain(item.text);
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));

    expect(document.body.textContent).not.toContain(item.text);
    expect(screen.getByRole("button", { name: /tap & speak/i })).toBeTruthy();
  });

  it("reveals the full verse and reference step immediately after a passed speak attempt", () => {
    const { rerender } = renderAudioMode();

    fireEvent.click(screen.getByRole("button", { name: /ready to speak/i }));
    voiceState = {
      ...voiceState,
      transcript: "after that the Holy Ghost is come upon you",
      gradeResult: { pass: true, accuracy: 0.9, wordResults: [] },
      autoGrade: 4,
      showManualGrade: true,
    };
    rerender(audioModeElement());

    expect(document.body.textContent).toContain(item.text);
    expect(screen.getByRole("button", { name: /identify the reference/i })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /try again/i })).toBeNull();
  });
});
