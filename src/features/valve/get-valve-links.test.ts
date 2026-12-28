import { describe, expect, it } from "vitest";
import {
  getEntryCreditsFor,
  getMilestoneGame,
  getMilestoneLinks,
  getMilestonesForDevice,
  getMilestonesMentioning,
} from "./get-valve-links";
import { milestoneGames } from "@/data/milestone-kinds";
import { getValveMilestones } from "./get-valve-milestones";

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

  it("enlaza cada hito con el dispositivo de su época y no con el homónimo", () => {
    const milestones = getValveMilestones();
    const deck = milestones.find(
      (m) => m.title === "Presentación de Steam Deck",
    );
    expect(deck).toBeDefined();
    expect(getMilestoneLinks(deck!).map((l) => l.href)).toContain(
      "/valve/hardware/steam-deck",
    );

    const later = milestones.find((m) => m.title === "Nuevo Steam Controller");
    expect(later).toBeDefined();
    const hrefs = getMilestoneLinks(later!).map((l) => l.href);
    expect(hrefs).toContain("/valve/hardware/steam-controller-2026");
    expect(hrefs).not.toContain("/valve/hardware/steam-controller");
  });

  it("si un nombre contiene a otro enlaza solo con el más específico", () => {
    const oled = getValveMilestones().find(
      (m) => m.title === "Steam Deck OLED",
    );
    expect(oled).toBeDefined();
    const hrefs = getMilestoneLinks(oled!).map((l) => l.href);
    expect(hrefs).toContain("/valve/hardware/steam-deck-oled");
    expect(hrefs).not.toContain("/valve/hardware/steam-deck");
  });

  it("la ficha de un dispositivo no recoge los hitos de su variante más específica", () => {
    const deck = getMilestonesForDevice("steam-deck").map((m) => m.title);
    expect(deck).toContain("Steam Deck");
    expect(deck).not.toContain("Steam Deck OLED");
    expect(
      getMilestonesForDevice("steam-deck-oled").map((m) => m.title),
    ).toEqual(["Steam Deck OLED"]);
  });
});

describe("getMilestoneGame", () => {
  it("cada hito de juego apunta a un hito real, a un juego con portada y a su hub", () => {
    const ids = new Set(getValveMilestones().map((milestone) => milestone.id));

    for (const milestoneId of Object.keys(milestoneGames)) {
      expect(ids.has(milestoneId), milestoneId).toBe(true);

      const game = getMilestoneGame(milestoneId);
      expect(game?.cover, milestoneId).toBeDefined();
      expect(game?.href, milestoneId).toMatch(/^\/universos\/[^/]+\/[^/]+$/);
    }
  });

  it("cada hito de juego lleva al hub de su propio juego", () => {
    expect(
      Object.fromEntries(
        Object.keys(milestoneGames).map((id) => [
          id,
          getMilestoneGame(id)?.href,
        ]),
      ),
    ).toEqual({
      "half-life-release": "/universos/half-life/half-life",
      "counter-strike-source-release":
        "/universos/counter-strike/counter-strike-source",
      "opposing-force-release": "/universos/half-life/opposing-force",
      "episode-one-release": "/universos/half-life/episode-one",
      "left-4-dead-2-release": "/universos/left-4-dead/left-4-dead-2",
      "team-fortress-classic": "/universos/team-fortress/team-fortress-classic",
      "counter-strike-beta": "/universos/counter-strike/counter-strike",
      "half-life-2-release": "/universos/half-life/half-life-2",
      "left-4-dead-release": "/universos/left-4-dead/left-4-dead",
      "portal-2-release": "/universos/portal/portal-2",
      "csgo-release":
        "/universos/counter-strike/counter-strike-global-offensive",
      "half-life-alyx": "/universos/half-life/alyx",
      "counter-strike-2": "/universos/counter-strike/counter-strike-2",
    });
  });

  it("un hito que no es de un solo juego no tiene portada", () => {
    expect(getMilestoneGame("valve-founded")).toBeUndefined();
  });
});
