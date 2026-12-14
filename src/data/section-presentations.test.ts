import { describe, expect, it } from "vitest";
import { games } from "@/data/games";
import { getGameSections } from "@/features/games/get-game-sections";
import { getSectionEntries } from "@/features/games/get-section-entries";
import { getSectionPresentation } from "@/features/games/get-section-presentation";
import { sectionPresentations } from "./section-presentations";

describe("presentaciones propias de apartado", () => {
  it("cada composición corresponde a su juego y el resto usa la rejilla de serie", () => {
    // Fija el reparto actual: un intercambio entre juegos rompería la muestra aprobada
    expect(getSectionPresentation("half-life", "maps")).toBe(
      "chapter-register",
    );
    expect(getSectionPresentation("portal", "maps")).toBe("chamber-panel");
    // Mismo apartado en otros juegos, otros apartados y juegos inexistentes
    expect(getSectionPresentation("half-life-2", "maps")).toBeUndefined();
    expect(getSectionPresentation("portal-2", "maps")).toBeUndefined();
    expect(getSectionPresentation("half-life", "weapons")).toBeUndefined();
    expect(getSectionPresentation("no-existe", "maps")).toBeUndefined();
  });

  it("cada una apunta a un juego y a un apartado que ese juego tiene", () => {
    for (const [gameId, bySection] of Object.entries(sectionPresentations)) {
      expect(
        games.some((game) => game.id === gameId),
        gameId,
      ).toBe(true);
      const sectionIds = getGameSections(gameId).map((section) => section.id);
      for (const sectionId of Object.keys(bySection)) {
        expect(sectionIds, `${gameId} / ${sectionId}`).toContain(sectionId);
      }
    }
  });

  it("los registros y paneles de mapas solo reciben fichas de mapas con archivos", () => {
    for (const [gameId, bySection] of Object.entries(sectionPresentations)) {
      for (const [sectionId, presentation] of Object.entries(bySection)) {
        if (
          presentation !== "chapter-register" &&
          presentation !== "chamber-panel"
        )
          continue;
        // Los mapas son el apartado «maps» y la categoría «maps»
        expect(sectionId, `${gameId}`).toBe("maps");
        const entries = getSectionEntries(gameId, "maps").map(
          ({ entry }) => entry,
        );
        expect(entries.length, `${gameId} / ${sectionId}`).toBeGreaterThan(0);
        for (const entry of entries) {
          expect(entry.category, entry.id).toBe("maps");
          if (entry.category === "maps") {
            expect(entry.details.mapFiles.length, entry.id).toBeGreaterThan(0);
          }
        }
      }
    }
  });
});
