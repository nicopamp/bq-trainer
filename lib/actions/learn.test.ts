import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetVerseProgress } from "./learn";
import { updateUserVerse } from "../supabase/mutations";
import { withAuth } from "./withAuth";

vi.mock("./withAuth", () => ({
  withAuth: vi.fn(),
}));

vi.mock("../supabase/mutations", () => ({
  updateUserVerse: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const mockedWithAuth = vi.mocked(withAuth);
const mockedUpdateUserVerse = vi.mocked(updateUserVerse);

describe("resetVerseProgress", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedWithAuth.mockImplementation(async (fn) => fn({} as never, "user-123"));
  });

  it("resets the authenticated user's verse progress without touching reviews", async () => {
    await resetVerseProgress(42);

    expect(mockedUpdateUserVerse).toHaveBeenCalledWith({} as never, "user-123", 42, {
      state: "new",
      learn_step: 0,
      stability: null,
      difficulty: null,
      due_at: null,
      last_reviewed_at: null,
      reps: 0,
      lapses: 0,
    });
  });
});
