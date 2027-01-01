import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { entries } from "./entries";
import { galleryShots } from "./entry-gallery";

describe("galería «En el juego»", () => {
  it("cada captura tiene su archivo y apunta a fichas que existen", () => {
    const ids = new Set(entries.map((entry) => entry.id));
    for (const { image, ids: used } of galleryShots) {
      expect(existsSync(`public${image.src}`), image.src).toBe(true);
      for (const id of used) expect(ids.has(id), id).toBe(true);
    }
  });

  it("cada captura es de un juego en el que sale la ficha", () => {
    // Página de la tienda de la que viene la captura → juego del catálogo
    const games: Record<string, string> = {
      "70": "half-life",
      "80": "counter-strike-condition-zero",
      "50": "half-life-opposing-force",
      "130": "half-life-blue-shift",
      "220": "half-life-2",
      "380": "half-life-2-episode-one",
      "420": "half-life-2-episode-two",
      "546560": "half-life-alyx",
      "10": "counter-strike",
      "240": "counter-strike-source",
      "730": "counter-strike-2",
      "20": "team-fortress-classic",
      "440": "team-fortress-2",
      "500": "left-4-dead",
      "550": "left-4-dead-2",
      "400": "portal",
      "620": "portal-2",
    };
    // Solo las capturas de la tienda son de un juego concreto; los cómics no
    const inStore = galleryShots.filter(({ image }) =>
      image.source.url.includes("/app/"),
    );
    const wrong = inStore.flatMap(({ image, ids }) => {
      const app = image.source.url.match(/app\/(\d+)/)![1];
      return ids
        .filter((id) =>
          entries
            .find((entry) => entry.id === id)!
            .appearances.every((a) =>
              // Condition Zero y Deleted Scenes comparten página en la tienda
              app === "80"
                ? !a.gameId.startsWith(games[app])
                : a.gameId !== games[app],
            ),
        )
        .map((id) => `${id} no sale en ${games[app]} (${image.src})`);
    });
    expect(wrong).toEqual([]);
  });
});
