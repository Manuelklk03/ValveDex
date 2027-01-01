import type { GameSectionId } from "./game-section";
import type { Source } from "./source";
import type { MediaAsset } from "./media-asset";
import type { DifficultyValues } from "./difficulty";

export type EntryCategory = Exclude<GameSectionId, "lore">;

export type EntryImages = {
  original?: MediaAsset;
  hd?: MediaAsset;
  // Modelos .glb convertidos desde el juego (scripts/mdl-to-glb.mjs), para girar la pieza en 3D
  models?: { original: string; hd?: string };
  // Variantes por equipo (RED/BLU): el mismo modelo con la piel de ese equipo
  teams?: Record<string, MediaAsset>;
  // Varios modelos de lo mismo (rehenes, infectados comunes) para pasar de uno a otro
  variants?: MediaAsset[];
  // Otras poses del mismo modelo; la principal es siempre la de reposo (idle)
  poses?: { label: string; original: MediaAsset; hd?: MediaAsset }[];
};

export type EntryAppearance = {
  gameId: string;
  summary?: string;
  images?: EntryImages;
};

type EntryBase = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  // Datos de desarrollo y curiosidades, cada uno respaldado por las fuentes de la ficha
  notes?: string[];
  // Lo que cuentan los cómics oficiales; «spoilers» se muestra plegado
  comics?: { realName?: string; facts: string[]; spoilers: string[] };
  appearances: EntryAppearance[];
  sources: Source[];
};

export type WeaponDetails = {
  // Las granadas no ocupan ranura
  slot?: number;
  ammo?: string;
  maxAmmo?: number;
  damage?: DifficultyValues;
};

export type MapDetails = {
  // 0 = Hazard Course (entrenamiento opcional, fuera de la numeración del juego)
  // Sin capítulo: mapa multijugador, fuera de la campaña
  chapter?: number;
  mapFiles: string[];
  designers?: string[];
};

export type CharacterDetails = {
  affiliation: string;
  voiceActor?: string;
  designers?: string[];
};

export type EnemyDetails = {
  origin: string;
  health?: DifficultyValues;
};

export type Entry =
  | (EntryBase & { category: "weapons"; details: WeaponDetails })
  | (EntryBase & { category: "maps"; details: MapDetails })
  | (EntryBase & { category: "characters"; details: CharacterDetails })
  | (EntryBase & { category: "enemies"; details: EnemyDetails })
  | (EntryBase & {
      category:
        | "trivia"
        | "easter-eggs"
        | "modes"
        | "teams"
        | "gloves"
        | "cosmetics"
        | "taunts";
    });

export function isEntryCategory(
  sectionId: GameSectionId,
): sectionId is EntryCategory {
  return sectionId !== "lore";
}
