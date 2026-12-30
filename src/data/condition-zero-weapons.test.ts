import { describe, expect, it } from "vitest";
import { entries } from "@/data/entries";

describe("condition zero weapons", () => {
  it("shows its own render and model, not the 1.6 ones", () => {
    const images = entries
      .find((e) => e.id === "cs-weapon-ak47")
      ?.appearances.find(
        (a) => a.gameId === "counter-strike-condition-zero",
      )?.images;
    expect(images?.original?.src).toContain("condition-zero");
    expect(images?.models?.original).toContain("cz-ak47-w");
  });
});
