import { isEntryCategory } from "@/domain/entry";
import type { GameSection } from "@/domain/game-section";
import type { Translate } from "@/lib/i18n/translate";
import { getSectionEntries } from "./get-section-entries";
import { getGameLore } from "./get-game-lore";
import { getGameSections } from "./get-game-sections";

export type SectionStatus = {
  section: GameSection;
  entryNames: string[];
  isAvailable: boolean;
  label: string;
};

// Texto del estado en el idioma de la página: las cifras se rehacen para que la clave lleve {n}
export function translateStatusLabel(
  { entryNames, label }: SectionStatus,
  t: Translate,
): string {
  const n = entryNames.length;
  return n > 0 ? t(n === 1 ? "{n} ficha" : "{n} fichas", { n }) : t(label);
}

// Estado de cada apartado de un juego: qué fichas tiene y qué texto mostrar
export function getSectionStatuses(gameId: string): SectionStatus[] {
  return getGameSections(gameId).map((section) => {
    const entryNames = isEntryCategory(section.id)
      ? getSectionEntries(gameId, section.id).map((item) => item.entry.name)
      : [];

    const count = entryNames.length;
    const hasLore = section.id === "lore" && getGameLore(gameId) !== undefined;
    const label = hasLore
      ? "Disponible"
      : count > 0
        ? `${count} ${count === 1 ? "ficha" : "fichas"}`
        : "Próximamente";

    return { section, entryNames, isAvailable: hasLore || count > 0, label };
  });
}
