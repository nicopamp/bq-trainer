import { describe, it, expect } from "vitest";
import { generateRefChoices } from "./refChoices";

describe("generateRefChoices", () => {
  it("returns four unique options including the correct reference", () => {
    const choices = generateRefChoices("Acts", 2, 14);
    expect(choices).toHaveLength(4);
    expect(new Set(choices).size).toBe(4);
    expect(choices).toContain("Acts 2:14");
  });

  it("produces no duplicates for Acts 1:1 (regression: old logic emitted 2:1 twice)", () => {
    const choices = generateRefChoices("Acts", 1, 1);
    expect(new Set(choices).size).toBe(4);
    expect(choices).toContain("Acts 1:1");
  });

  it("produces unique options across every chapter/verse edge case", () => {
    for (let ch = 1; ch <= 28; ch++) {
      for (const v of [1, 2, 3, 26, 47, 60]) {
        const choices = generateRefChoices("Acts", ch, v);
        expect(new Set(choices).size).toBe(4);
        expect(choices).toContain(`Acts ${ch}:${v}`);
      }
    }
  });

  it("never emits chapter 0 or verse 0", () => {
    for (const choices of [generateRefChoices("Acts", 1, 1), generateRefChoices("Acts", 1, 2)]) {
      for (const ref of choices) {
        expect(ref).not.toMatch(/ 0:|:0$/);
      }
    }
  });

  it("shuffles with the injected random source", () => {
    const first = generateRefChoices("Acts", 3, 5, () => 0);
    const last = generateRefChoices("Acts", 3, 5, () => 0.999);
    expect(new Set(first)).toEqual(new Set(last));
    expect(first).not.toEqual(last);
  });
});
