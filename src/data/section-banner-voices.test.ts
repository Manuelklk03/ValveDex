import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gameSections } from "@/data/game-sections";
import { gameThemes, universeThemes } from "@/data/themes";
import { universes } from "@/data/universes";
import { games } from "@/data/games";
import { getDossierLook } from "@/features/games/dossier-looks";
import { bannerVoices, defaultBannerVoice } from "./section-banner-voices";

const css = readFileSync(
  "src/features/games/components/section-banner.module.css",
  "utf8",
);
const sectionIds = gameSections
  .map((section) => section.id)
  // «Modos» y «Equipos» solo los nombran los juegos multijugador; la voz de serie sí los tiene
  .filter(
    (id) =>
      !["lore", "modes", "teams", "gloves", "cosmetics", "taunts"].includes(id),
  );

describe("voces de la cabecera de apartado", () => {
  it("cada voz nombra los seis apartados", () => {
    for (const [variant, voice] of Object.entries({
      default: defaultBannerVoice,
      ...bannerVoices,
    })) {
      expect(voice.roomWord, variant).not.toBe("");
      for (const id of sectionIds) {
        const room = voice.sections[id as keyof typeof voice.sections];
        expect(room?.sign, `${variant}.${id}`).toBeTruthy();
        expect(room?.note, `${variant}.${id}`).toBeTruthy();
      }
    }
  });

  it("la voz de serie nombra también modos y equipos, para cualquier juego", () => {
    for (const id of ["modes", "teams"] as const) {
      expect(defaultBannerVoice.sections[id].sign, id).toBeTruthy();
      expect(defaultBannerVoice.sections[id].note, id).toBeTruthy();
    }
  });

  it("cada voz tiene su material en el CSS", () => {
    for (const variant of Object.keys(bannerVoices)) {
      expect(css, variant).toContain(`.section-banner--game-${variant}`);
    }
  });

  it("los juegos con cabecera de apartado tienen voz propia", () => {
    // Todo universo que es un mundo con cabecera de apartado
    const worldIds = new Set(
      universes.filter((u) => universeThemes[u.id]?.banner).map((u) => u.id),
    );

    for (const game of games) {
      if (!worldIds.has(game.universeId)) continue;
      if (game.status !== "released" || game.baseGameId) continue;
      if (!gameThemes[game.id]) continue;
      const look = getDossierLook(game.id);
      if (!look) continue;
      expect(bannerVoices[look.variant], game.id).toBeDefined();
    }
  });
});
