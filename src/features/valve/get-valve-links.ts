import { getEntries } from "@/features/catalog/get-entries";
import { getValveHardware } from "@/features/valve/get-valve-hardware";
import { getValveMilestones } from "@/features/valve/get-valve-milestones";
import { getValvePeople } from "@/features/valve/get-valve-people";
import { milestoneGames } from "@/data/milestone-kinds";
import { getGameCover } from "@/data/game-covers";
import {
  getGameById,
  getUniverseById,
} from "@/features/universes/get-universes";
import type { Entry } from "@/domain/entry";
import type { MediaAsset } from "@/domain/media-asset";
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

export type MilestoneLink = {
  label: string;
  href: string;
  kind: "device" | "person";
};

// Páginas de Valve que un hito nombra: los dispositivos de su época (por título) y las personas (por título o texto)
export function getMilestoneLinks(milestone: Milestone): MilestoneLink[] {
  const title = normalize(milestone.title);
  const text = normalize(`${milestone.title} ${milestone.description}`);

  const matched = getValveHardware()
    .map((device) => ({
      device,
      term: normalize(device.name.replace(/\s*\(.*\)$/, "")),
    }))
    .filter(({ term }) => title.includes(term))
    .filter(({ device }) => Math.abs(device.year - milestone.year) <= 1);

  // Si un nombre contiene a otro («Steam Deck OLED» y «Steam Deck»), solo cuenta el más específico
  const devices = matched
    .filter(
      ({ term }) =>
        !matched.some(
          ({ term: other }) => other !== term && other.includes(term),
        ),
    )
    .map(({ device }) => ({
      label: device.name,
      href: `/valve/hardware/${device.slug}`,
      kind: "device" as const,
    }));
  const people = getValvePeople()
    .filter((person) => text.includes(normalize(person.name)))
    .map((person) => ({
      label: person.name,
      href: `/valve/personas/${person.slug}`,
      kind: "person" as const,
    }));

  return [...devices, ...people];
}

// Hitos de un dispositivo: los mismos que lo enlazan desde la historia, así que un nombre más largo
// («Steam Deck OLED») no cuenta para el más corto («Steam Deck»)
export function getMilestonesForDevice(slug: string): Milestone[] {
  const href = `/valve/hardware/${slug}`;
  return getValveMilestones().filter((milestone) =>
    getMilestoneLinks(milestone).some((link) => link.href === href),
  );
}

export type MilestoneGame = {
  name: string;
  href: string;
  cover?: MediaAsset;
};

// El juego cuyo lanzamiento es el hito, con su hub y su portada; undefined si el hito no es de un solo juego
export function getMilestoneGame(
  milestoneId: string,
): MilestoneGame | undefined {
  const game = getGameById(milestoneGames[milestoneId] ?? "");
  const universe = game ? getUniverseById(game.universeId) : undefined;

  if (!game || !universe) return undefined;

  return {
    name: game.name,
    href: `/universos/${universe.slug}/${game.slug}`,
    cover: getGameCover(game.id),
  };
}
