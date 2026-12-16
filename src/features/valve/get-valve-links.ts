import { getEntries } from "@/features/catalog/get-entries";
import { getValveMilestones } from "@/features/valve/get-valve-milestones";
import type { Entry } from "@/domain/entry";
import type { Milestone } from "@/domain/milestone";

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// Hitos de la historia cuyo título o descripción nombran el término (sin tildes ni mayúsculas)
export function getMilestonesMentioning(term: string): Milestone[] {
  const needle = normalize(term);
  return getValveMilestones().filter((milestone) =>
    normalize(`${milestone.title} ${milestone.description}`).includes(needle),
  );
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
