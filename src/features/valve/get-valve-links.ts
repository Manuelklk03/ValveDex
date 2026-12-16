import { getEntries } from "@/features/catalog/get-entries";
import { getValveMilestones } from "@/features/valve/get-valve-milestones";
import type { Entry } from "@/domain/entry";
import type { Milestone } from "@/domain/milestone";

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

type MentionOptions = {
  // Un dispositivo solo cuenta los hitos de su época: «Steam Controller» existe en 2015 y en 2026
  aroundYear?: number;
  // Sin descripción: el título nombra el producto; la descripción puede citarlo de pasada
  titleOnly?: boolean;
};

// Hitos de la historia que nombran el término (sin tildes ni mayúsculas)
export function getMilestonesMentioning(
  term: string,
  { aroundYear, titleOnly = false }: MentionOptions = {},
): Milestone[] {
  const needle = normalize(term);
  return getValveMilestones().filter((milestone) => {
    if (aroundYear !== undefined && Math.abs(milestone.year - aroundYear) > 1) {
      return false;
    }
    const text = titleOnly
      ? milestone.title
      : `${milestone.title} ${milestone.description}`;
    return normalize(text).includes(needle);
  });
}
export type EntryCredit = { entry: Entry; role: "Diseño" | "Voz" };

// Fichas que acreditan a la persona como diseñadora o actriz de voz; los datos ya vienen con su fuente
export function getEntryCreditsFor(name: string): EntryCredit[] {
  const needle = normalize(name);
  const credits: EntryCredit[] = [];

  for (const entry of getEntries()) {
    if (entry.category !== "characters" && entry.category !== "maps") continue;
    const { designers } = entry.details;
    if (designers?.some((designer) => normalize(designer) === needle)) {
      credits.push({ entry, role: "Diseño" });
    }
    if (
      entry.category === "characters" &&
      entry.details.voiceActor &&
      normalize(entry.details.voiceActor) === needle
    ) {
      credits.push({ entry, role: "Voz" });
    }
  }

  return credits;
}
