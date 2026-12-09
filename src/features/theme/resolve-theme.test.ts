import { describe, expect, it } from "vitest";
import { games } from "@/data/games";
import { gameThemes, universeThemes } from "@/data/themes";
import { universes } from "@/data/universes";
import { universePalettes } from "@/data/universe-palettes";
import { isWorldUniverse, resolveTheme, worldStyle } from "./resolve-theme";

const hex = /^#[0-9a-f]{6}$/i;

describe("resolveTheme", () => {
  it("un juego sin colores propios hereda los de su universo", () => {
    const theme = resolveTheme({
      universeId: "half-life",
      gameId: "half-life",
    });

    expect(theme.colors.accent).toBe(universePalettes["half-life"].accent);
  });

  it("un juego con colores propios sobrescribe los del universo", () => {
    const theme = resolveTheme({
      universeId: "half-life",
      gameId: "half-life-opposing-force",
    });

    expect(theme.colors.accent).toBe("#9bd23c");
    expect(theme.colors.accent).not.toBe(universePalettes["half-life"].accent);
  });

  it("un juego que no define suelo usa el de serie, con su luz", () => {
    const theme = resolveTheme({
      universeId: "half-life",
      gameId: "half-life-blue-shift",
    });

    expect(theme.world?.light).toBe("#8a8aff");
    expect(theme.world?.floor).toContain("var(--world-light)");
  });

  it("las salas de Portal son claras y las de Portal 2 oscuras", () => {
    expect(resolveTheme({ universeId: "portal", gameId: "portal" }).rooms).toBe(
      "light",
    );
    expect(
      resolveTheme({ universeId: "portal", gameId: "portal-2" }).rooms,
    ).toBeUndefined();
  });

  it("la cabecera de apartado depende del universo y el lore no la usa", () => {
    const banner = (universeId: string, gameId: string, sectionId = "maps") =>
      resolveTheme({
        universeId,
        gameId,
        sectionId: sectionId as "maps" | "lore",
      }).banner;

    expect(banner("half-life", "half-life-2")).toBe("dark");
    expect(banner("portal", "portal")).toBe("light");
    expect(banner("portal", "portal-2")).toBe("dark");
    expect(banner("team-fortress", "team-fortress-2")).toBe("dark");
    expect(banner("left-4-dead", "left-4-dead")).toBe("dark");
    expect(banner("counter-strike", "counter-strike-2")).toBe("dark");
    expect(banner("half-life", "half-life-2", "lore")).toBeUndefined();
  });

  it("Counter-Strike es un mundo con la luz propia de cada juego", () => {
    const light = (gameId: string) =>
      resolveTheme({ universeId: "counter-strike", gameId }).world?.light;

    expect(isWorldUniverse("counter-strike")).toBe(true);
    expect(light("counter-strike-global-offensive")).toBe("#f0a23a");
    expect(light("counter-strike-2")).toBe("#6ab6ff");
    expect(light("counter-strike")).not.toBe(light("counter-strike-source"));
  });

  it("un universo sin tema de mundo no tiene luz ni suelo", () => {
    expect(isWorldUniverse("sin-tema")).toBe(false);
    expect(worldStyle(undefined)).toBeUndefined();
  });
});

describe("registro de temas", () => {
  it("solo hay temas de universos y juegos reales", () => {
    const universeIds = new Set(universes.map((universe) => universe.id));
    const gameIds = new Set(games.map((game) => game.id));

    for (const id of Object.keys(universeThemes)) {
      expect(universeIds.has(id), id).toBe(true);
    }
    for (const id of Object.keys(gameThemes)) {
      expect(gameIds.has(id), id).toBe(true);
    }
  });

  it("cada juego de un universo con mundo tiene su luz propia", () => {
    for (const game of games) {
      if (!universeThemes[game.universeId]?.world) continue;
      if (game.status !== "released" || game.baseGameId) continue;

      expect(gameThemes[game.id]?.world?.light, game.id).toMatch(hex);
    }
  });

  it("todos los colores son hexadecimales de seis cifras", () => {
    for (const [id, theme] of Object.entries(gameThemes)) {
      for (const [name, color] of Object.entries(theme.colors ?? {})) {
        expect(color, `${id}.${name}`).toMatch(hex);
      }
    }
  });

  // Los juegos de un mismo universo tienen que reconocerse sin leer el título. Esta es la regla mínima
  // (acento propio); los pares de abajo son deuda conocida y se cierran con su rediseño.
  it("los juegos de un mismo universo no comparten acento", () => {
    const knownGaps = new Set(["team-fortress:team-fortress-2"]);

    for (const universe of universes) {
      const seen = new Map<string, string>();

      // Los mods y los cancelados heredan la identidad de su juego base
      const official = games.filter(
        (g) =>
          g.universeId === universe.id &&
          g.status === "released" &&
          !g.baseGameId,
      );

      for (const game of official) {
        const accent =
          gameThemes[game.id]?.colors?.accent ??
          universePalettes[universe.id]?.accent;
        const other = seen.get(accent);

        if (other) {
          expect(
            knownGaps.has(`${universe.id}:${game.id}`) ||
              knownGaps.has(`${universe.id}:${other}`),
            `${game.id} y ${other} comparten acento ${accent}`,
          ).toBe(true);
        }
        seen.set(accent, game.id);
      }
    }
  });
});
