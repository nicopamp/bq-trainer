// @vitest-environment jsdom
import React from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LearnReadClient } from "./LearnReadClient";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/lib/actions", () => ({
  advanceLearnStep: vi.fn(),
}));

vi.mock("@/lib/tts", () => ({
  speakText: vi.fn(),
  speakVerse: vi.fn(),
  stopSpeaking: vi.fn(),
}));

const verseText = "But ye shall receive power, after that the Holy Ghost is come upon you.";

describe("LearnReadClient", () => {
  it("shows the Chunk step help as three concise bullets", () => {
    render(
      <LearnReadClient
        verseId={1}
        chapter={1}
        verseNum={8}
        text={verseText}
        initialStep={1}
        userId="user-1"
      />,
    );

    const help = screen.getByLabelText("How the phrase builder works");
    const bullets = within(help).getAllByRole("listitem");

    expect(bullets).toHaveLength(3);
    expect(within(bullets[0]).getByText("Say the highlighted phrase aloud")).toBeTruthy();
    expect(within(bullets[1]).getByText("Tap \"Got it\" to unlock the next phrase")).toBeTruthy();
    expect(within(bullets[2]).getByText("Building cumulatively locks in word order")).toBeTruthy();
    expect(help.textContent).not.toContain("all previous phrases plus the new one");
  });
});
