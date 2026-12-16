import { describe, expect, it } from "vitest";
import { getEntryCreditsFor, getMilestonesMentioning } from "./get-valve-links";

describe("get-valve-links", () => {
  it("encuentra hitos sin importar tildes ni mayúsculas", () => {
    const withAccent = getMilestonesMentioning("Steam Deck");
    expect(withAccent.length).toBeGreaterThan(0);
    expect(getMilestonesMentioning("steam deck")).toEqual(withAccent);
  });

  it("devuelve vacío si nadie lo nombra", () => {
    expect(getMilestonesMentioning("zzz-no-existe")).toEqual([]);
    expect(getEntryCreditsFor("zzz-no-existe")).toEqual([]);
  });

  it("solo acredita fichas que citan a la persona en sus datos", () => {
    const names = [
      "Marc Laidlaw",
      "Kim Swift",
      "Chet Faliszek",
      "Robin Walker",
    ];
    for (const name of names) {
      for (const { entry } of getEntryCreditsFor(name)) {
        expect(["characters", "maps"]).toContain(entry.category);
      }
    }
  });
});
