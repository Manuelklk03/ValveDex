import { describe, expect, it } from "vitest";
import {
  getEntryBySlug,
  getEntrySummaryForGame,
} from "@/features/catalog/get-entries";
import { getSectionEntries } from "@/features/games/get-section-entries";

const names = (gameId: string, category: "modes" | "teams") =>
  getSectionEntries(gameId, category).map(({ entry }) => entry.name);

describe("modos y equipos de Team Fortress Classic", () => {
  it("Classic tiene sus tres escenarios y no los de Team Fortress 2", () => {
    const modes = names("team-fortress-classic", "modes");

    expect(modes).toEqual(
      expect.arrayContaining([
        "Capturar la bandera",
        "Control territorial",
        "Escolta",
      ]),
    );
    expect(modes).not.toContain("Carga");
    expect(modes).not.toContain("Mann vs. Machine");
  });

  it("Classic tiene solo los equipos RED y BLU", () => {
    const teams = names("team-fortress-classic", "teams");

    expect(teams).toEqual(expect.arrayContaining(["RED", "BLU"]));
    expect(teams).not.toContain("GRAY");
  });

  it("la Escolta no sale en Team Fortress 2", () => {
    expect(names("team-fortress-2", "modes")).not.toContain("Escolta");
  });

  it("las fichas compartidas no enseñan texto de Team Fortress 2 en Classic", () => {
    for (const slug of [
      "modo-capturar-la-bandera",
      "modo-control-territorial",
      "equipo-red",
      "equipo-blu",
    ]) {
      const entry = getEntryBySlug(slug);
      expect(entry).toBeDefined();
      if (!entry) continue;

      // El resumen general sirve para los dos juegos
      expect(entry.summary).not.toMatch(/Team Fortress 2|Redmond|Blutarch/);
      // Classic tiene mapas con más de dos equipos: ningún resumen puede afirmar que son solo dos
      for (const text of [
        entry.summary,
        getEntrySummaryForGame(entry, "team-fortress-classic"),
      ]) {
        expect(text).not.toMatch(
          /uno de los dos|equipos son dos|los dos equipos/,
        );
      }
      expect(getEntrySummaryForGame(entry, "team-fortress-classic")).not.toBe(
        getEntrySummaryForGame(entry, "team-fortress-2"),
      );
    }
  });
});
