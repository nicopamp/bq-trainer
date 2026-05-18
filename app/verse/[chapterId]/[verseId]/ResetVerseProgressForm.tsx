"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { resetVerseProgress } from "@/lib/actions";

export function ResetVerseProgressForm({ verseId }: { verseId: number }) {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleReset() {
    setError(null);
    startTransition(async () => {
      try {
        await resetVerseProgress(verseId);
        setIsConfirming(false);
        router.refresh();
      } catch {
        setError("Reset failed. Try again.");
      }
    });
  }

  if (!isConfirming) {
    return (
      <button
        type="button"
        className="btn btn-ghost btn-md"
        style={{ flex: "1 1 140px", display: "flex", color: "var(--rust-500)" }}
        onClick={() => setIsConfirming(true)}
      >
        Reset progress
      </button>
    );
  }

  return (
    <div style={{ flex: "1 1 160px", display: "grid", gap: 8 }}>
      <button
        type="button"
        className="btn btn-primary btn-md"
        style={{ display: "flex", background: "var(--rust-500)" }}
        onClick={handleReset}
        disabled={isPending}
      >
        {isPending ? "Resetting..." : "Confirm reset"}
      </button>
      <button
        type="button"
        className="btn btn-ghost btn-md"
        style={{ display: "flex" }}
        onClick={() => {
          setError(null);
          setIsConfirming(false);
        }}
        disabled={isPending}
      >
        Cancel
      </button>
      {error ? <p style={{ margin: 0, color: "var(--rust-500)", fontSize: 13 }}>{error}</p> : null}
    </div>
  );
}
