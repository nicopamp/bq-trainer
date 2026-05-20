import { beforeEach, describe, expect, it, vi } from "vitest";
import { advanceLearnStep, resetVerseProgress } from "./learn";
import { updateUserVerse } from "../supabase/mutations";
import { withAuth } from "./withAuth";
import { GRADUATION_FSRS_SEED } from "../fsrs";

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

describe("advanceLearnStep", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedWithAuth.mockImplementation(async (fn) => fn({} as never, "user-123"));
  });

  it("mid-step: sets state to learning and records nextStep", async () => {
    await advanceLearnStep(7, 2);

    expect(mockedUpdateUserVerse).toHaveBeenCalledWith({} as never, "user-123", 7, {
      learn_step: 2,
      state: "learning",
    });
  });

  it("graduation (nextStep=5): sets state to review and resets learn_step to 0", async () => {
    await advanceLearnStep(7, 5);

    const call = mockedUpdateUserVerse.mock.calls[0];
    expect(call[3]).toMatchObject({ state: "review", learn_step: 0 });
  });

  it("graduation seeds FSRS stability and difficulty from GRADUATION_FSRS_SEED", async () => {
    await advanceLearnStep(7, 5);

    const call = mockedUpdateUserVerse.mock.calls[0];
    expect(call[3]).toMatchObject({
      stability: GRADUATION_FSRS_SEED.stability,
      difficulty: GRADUATION_FSRS_SEED.difficulty,
    });
  });

  it("graduation sets due_at approximately 1 day from now (drill eligibility)", async () => {
    const before = Date.now();
    await advanceLearnStep(7, 5);
    const after = Date.now();

    const call = mockedUpdateUserVerse.mock.calls[0];
    const dueAt = call[3].due_at as string;
    expect(typeof dueAt).toBe("string");

    const dueMs = new Date(dueAt).getTime();
    const oneDayMs = GRADUATION_FSRS_SEED.dueDays * 86_400_000;
    expect(dueMs).toBeGreaterThanOrEqual(before + oneDayMs);
    expect(dueMs).toBeLessThanOrEqual(after + oneDayMs);
  });

  it("mid-step: does not set FSRS fields", async () => {
    await advanceLearnStep(7, 3);

    const call = mockedUpdateUserVerse.mock.calls[0];
    expect(call[3]).not.toHaveProperty("stability");
    expect(call[3]).not.toHaveProperty("difficulty");
    expect(call[3]).not.toHaveProperty("due_at");
  });
});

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
