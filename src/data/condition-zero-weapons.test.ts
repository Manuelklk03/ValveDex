import { describe, expect, it } from "vitest";
import { entries } from "@/data/entries";

describe("condition zero weapons", () => {
  it("show their own render and model, and 1.6 keeps its own", () => {
    const weapons = entries.filter(
      (e) => e.id.startsWith("cs-weapon-") && e.category === "weapons",
    );
    let checked = 0;
    for (const { id, appearances } of weapons) {
      const of = (gameId: string) =>
        appearances.find((a) => a.gameId === gameId)?.images;
      const own = of("counter-strike-condition-zero");
      if (!own?.models) continue;
      checked++;
      expect(own.original?.src, id).toContain("condition-zero");
      expect(own.models.original, id).toContain("/cz-");
      expect(of("counter-strike")?.models?.original, id).toContain("/cs16-");
    }
    expect(checked).toBe(29);
  });
});
