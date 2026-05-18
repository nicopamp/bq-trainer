// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";

// Capture the onError callback that useVoiceGrading passes to useSpeechRecognition
let capturedOnError: (() => void) | undefined;
let mockIsSupported = true;

vi.mock("@/lib/useSpeechRecognition", () => ({
  useSpeechRecognition: (opts: { onError?: () => void }) => {
    capturedOnError = opts.onError;
    return {
      startListening: vi.fn(),
      transcript: "",
      isListening: false,
      isGrading: false,
      isSupported: mockIsSupported,
    };
  },
}));

import { useVoiceGrading } from "@/lib/useVoiceGrading";

describe("useVoiceGrading", () => {
  beforeEach(() => {
    capturedOnError = undefined;
    mockIsSupported = true;
  });

  it("voiceUnavailable starts as false", () => {
    const { result } = renderHook(() => useVoiceGrading("test target"));
    expect(result.current.voiceUnavailable).toBe(false);
  });

  it("voiceUnavailable becomes true when SR API is absent and start() is called", () => {
    mockIsSupported = false;
    const { result } = renderHook(() => useVoiceGrading("test target"));
    act(() => { result.current.start(); });
    expect(result.current.voiceUnavailable).toBe(true);
  });

  it("voiceUnavailable becomes true when SR session fires an error", () => {
    const { result } = renderHook(() => useVoiceGrading("test target"));
    expect(result.current.voiceUnavailable).toBe(false);
    act(() => { capturedOnError?.(); });
    expect(result.current.voiceUnavailable).toBe(true);
  });

  it("options.onError is still called when SR error fires", () => {
    const onError = vi.fn();
    renderHook(() => useVoiceGrading("test target", { onError }));
    act(() => { capturedOnError?.(); });
    expect(onError).toHaveBeenCalledOnce();
  });

  it("showManualGrade becomes true when voiceUnavailable is true", () => {
    mockIsSupported = false;
    const { result } = renderHook(() => useVoiceGrading("test target"));
    act(() => { result.current.start(); });
    expect(result.current.showManualGrade).toBe(true);
  });
});
