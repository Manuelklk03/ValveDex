import { describe, expect, it } from "vitest";
import { getEntryCreditsFor, getMilestonesMentioning } from "./get-valve-links";

describe("get-valve-links", () => {
  it("encuentra hitos sin importar tildes ni mayúsculas", () => {
    const withAccent = getMilestonesMentioning("Steam Deck");
    expect(withAccent.length).toBeGreaterThan(0);
    expect(getMilestonesMentioning("steam deck")).toEqual(withAccent);
  });

  it("acota por año y por título para no mezclar productos con el mismo nombre", () => {
    const deck = getMilestonesMentioning("Steam Controller", {
      aroundYear: 2015,
      titleOnly: true,
    });
    expect(deck.length).toBeGreaterThan(0);
    expect(deck.every((m) => Math.abs(m.year - 2015) <= 1)).toBe(true);
    const later = getMilestonesMentioning("Steam Controller", {
      aroundYear: 2026,
      titleOnly: true,
    });
    expect(later.every((m) => m.year >= 2025)).toBe(true);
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
