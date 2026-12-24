import { describe, expect, it } from "vitest";
import { dossierArt } from "./dossier-art";
import { games } from "./games";
import { universeArt } from "./universe-art";

describe("dossierArt", () => {
  it("ningún dosier repite el dibujo de la cabecera de su universo", () => {
    for (const game of games) {
      const header = universeArt[game.universeId]?.icon.src;
      const icons = dossierArt[game.id]?.icons.map((icon) => icon.src) ?? [];
      expect(icons, game.id).not.toContain(header);
    }
  });
});
