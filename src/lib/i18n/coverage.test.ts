import { describe, expect, it } from "vitest";
import { entries } from "@/data/entries";
import { gameLore } from "@/data/game-lore";
import { games } from "@/data/games";
import { steamEras } from "@/data/steam-eras";
import { universes } from "@/data/universes";
import { valveHardware } from "@/data/valve-hardware";
import { valveMilestones } from "@/data/valve-milestones";
import { valvePeople } from "@/data/valve-people";
import { createContentTranslator } from "./content";

// Claves cuyo valor no se lee en pantalla (identificadores, rutas, direcciones)
const skip = new Set([
  "id",
  "slug",
  "src",
  "url",
  "href",
  "gameId",
  "gameIds",
  "ids",
  "universeId",
  "eraId",
  "stageId",
  "baseGameId",
  "maps",
  "mapFiles",
  "file",
]);
const looksSpanish =
  /[áéíóúñ¿¡]|(^|\s)(de|del|el|la|los|las|una|que|con|para|por|como|según)(\s|$)/i;

// Nombres propios que en inglés se escriben igual
const sameInEnglish = new Set(["Los Muertos"]);

function texts(value: unknown, found: Set<string>) {
  if (typeof value === "string") found.add(value);
  else if (value && typeof value === "object")
    for (const [key, item] of Object.entries(value))
      if (!skip.has(key)) texts(item, found);
}

// Si esto falla, falta el inglés de un texto nuevo: añádelo a src/i18n/en/content.json
describe("English coverage", () => {
  it("leaves no Spanish content behind", () => {
    const t = createContentTranslator("en");
    const found = new Set<string>();
    texts(
      [
        entries,
        games,
        universes,
        gameLore,
        valveMilestones,
        steamEras,
        valvePeople,
        valveHardware,
      ],
      found,
    );

    const missing = [...found].filter(
      (text) =>
        looksSpanish.test(text) && !sameInEnglish.has(text) && t(text) === text,
    );
    expect(missing).toEqual([]);
  });
});
