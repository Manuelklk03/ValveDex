import { ammoBoxes } from "@/data/ammo";
import { galleryShots } from "@/data/entry-gallery";
import { decorImages } from "@/data/decor-images";
import { gameCovers } from "@/data/game-covers";
import { entries } from "@/data/entries";
import { gameLore } from "@/data/game-lore";
import { games } from "@/data/games";
import { universes } from "@/data/universes";
import { engineNotes } from "@/data/engine-notes";
import { steamEras } from "@/data/steam-eras";
import { valveMilestones } from "@/data/valve-milestones";
import { valvePeople } from "@/data/valve-people";
import { valveHardware } from "@/data/valve-hardware";
import type { MediaAsset } from "@/domain/media-asset";
import type { Source } from "@/domain/source";
import { createTranslator, type Translate } from "@/lib/i18n/translate";

// Apartado de la página: el id de una saga, o «valve» para la empresa, Steam, el hardware y lo general
export type CreditGroup = string;

export type SourceCredit = {
  source: Source;
  usedIn: string[];
  group: CreditGroup;
};

export type ImageCredit = {
  image: MediaAsset;
  usedIn: string;
  group: CreditGroup;
};

export const creditGroups: { id: CreditGroup; name: string }[] = [
  ...universes.map(({ id, name }) => ({ id, name })),
  { id: "valve", name: "Valve y Steam" },
];

const gameGroups = new Map(games.map((game) => [game.id, game.universeId]));

function getGameGroup(gameId: string): CreditGroup {
  return gameGroups.get(gameId) ?? "valve";
}

function getEntryGroup(entry: (typeof entries)[number] | undefined) {
  return getGameGroup(entry?.appearances[0]?.gameId ?? "");
}

// Las cajas de munición no llevan juego: se reconoce por la página de Steam de su fuente
const ammoGroups: [app: string, group: CreditGroup][] = [
  ["/440/", "team-fortress"],
  ["/500/", "left-4-dead"],
  ["/70/", "half-life"],
  ["/220/", "half-life"],
];

const gameNames = new Map(games.map((game) => [game.id, game.name]));

function getGameName(gameId: string): string {
  return gameNames.get(gameId) ?? gameId;
}

// Sin traductor, «usada en» sale en español; la página pasa el de su idioma
const spanish = createTranslator("es");

function collectSourceUses(
  t: Translate,
): { source: Source; usedIn: string; group: CreditGroup }[] {
  return [
    ...games.flatMap((game) =>
      game.sources.map((source) => ({
        source,
        usedIn: t(game.name),
        group: game.universeId,
      })),
    ),
    ...gameLore.flatMap((lore) =>
      lore.sources.map((source) => ({
        source,
        usedIn: t("Lore de {game}", { game: t(getGameName(lore.gameId)) }),
        group: getGameGroup(lore.gameId),
      })),
    ),
    ...entries.flatMap((entry) =>
      entry.sources.map((source) => ({
        source,
        usedIn: t(entry.name),
        group: getEntryGroup(entry),
      })),
    ),
    ...valveMilestones.flatMap((milestone) =>
      milestone.sources.map((source) => ({
        source,
        usedIn: t("Historia de Valve ({year})", { year: milestone.year }),
        group: "valve",
      })),
    ),
    ...steamEras.flatMap((era) =>
      era.events.flatMap((event) =>
        event.sources.map((source) => ({
          source,
          usedIn: t("Historia de Steam ({year})", { year: event.year }),
          group: "valve",
        })),
      ),
    ),
    ...valvePeople.flatMap((person) =>
      person.sources.map((source) => ({
        source,
        usedIn: t(person.name),
        group: "valve",
      })),
    ),
    ...valveHardware.flatMap((hardware) =>
      hardware.sources.map((source) => ({
        source,
        usedIn: t(hardware.name),
        group: "valve",
      })),
    ),
    ...Object.entries(engineNotes).flatMap(([engine, note]) =>
      note.sources.map((source) => ({
        source,
        usedIn: t("Motor {engine}", { engine }),
        group: "valve",
      })),
    ),
  ];
}

export function getSourceCredits(t: Translate = spanish): SourceCredit[] {
  const credits = new Map<string, SourceCredit>();

  for (const { source, usedIn, group } of collectSourceUses(t)) {
    const credit = credits.get(source.url);

    if (!credit) {
      credits.set(source.url, { source, usedIn: [usedIn], group });
    } else if (!credit.usedIn.includes(usedIn)) {
      credit.usedIn.push(usedIn);
    }
  }

  return [...credits.values()].sort((a, b) =>
    a.source.title.localeCompare(b.source.title, "es"),
  );
}

export function getImageCredits(t: Translate = spanish): ImageCredit[] {
  // Una imagen que sirve a varios juegos de la misma ficha (los operadores de Counter-Strike 2 y Global Offensive)
  // se acredita una sola vez, con todos sus juegos
  const entryImages = entries.flatMap((entry) => {
    const bySrc = new Map<string, { image: MediaAsset; games: string[] }>();
    for (const appearance of entry.appearances) {
      for (const image of [
        appearance.images?.original,
        appearance.images?.hd,
        ...(appearance.images?.variants?.slice(1) ?? []),
        ...(appearance.images?.poses ?? []).flatMap((pose) => [
          pose.original,
          pose.hd,
        ]),
      ]) {
        if (!image) continue;
        const item = bySrc.get(image.src) ?? { image, games: [] };
        item.games.push(t(getGameName(appearance.gameId)));
        bySrc.set(image.src, item);
      }
    }

    return [...bySrc.values()].map(({ image, games }) => ({
      image,
      group: getEntryGroup(entry),
      usedIn: `${t(entry.name)} · ${games.join(", ")}`,
    }));
  });

  const personImages = valvePeople.flatMap((person) =>
    person.image
      ? [{ image: person.image, usedIn: t(person.name), group: "valve" }]
      : [],
  );

  const milestoneImages = valveMilestones.flatMap((milestone) =>
    milestone.image
      ? [{ image: milestone.image, usedIn: t(milestone.title), group: "valve" }]
      : [],
  );

  const hardwareImages = valveHardware.flatMap((hardware) =>
    hardware.image
      ? [{ image: hardware.image, usedIn: t(hardware.name), group: "valve" }]
      : [],
  );

  const coverImages = Object.entries(gameCovers).map(([gameId, image]) => ({
    image,
    group: getGameGroup(gameId),
    usedIn: t("Portada en la lista de universos · {game}", {
      game: t(getGameName(gameId)),
    }),
  }));

  const galleryImages = galleryShots.map(({ image, ids }) => ({
    image,
    group: getEntryGroup(entries.find((e) => e.id === ids[0])),
    usedIn: t("En el juego · {names}", {
      names: ids
        .map((id) => t(entries.find((e) => e.id === id)?.name ?? id))
        .join(", "),
    }),
  }));
  const ammoImages = Object.values(ammoBoxes).map(({ name, image }) => ({
    image,
    usedIn: t("Munición · {name}", { name: t(name) }),
    group:
      ammoGroups.find(([app]) => image.source.url.includes(app))?.[1] ??
      "valve",
  }));

  return [
    ...entryImages,
    ...ammoImages,
    ...galleryImages,
    ...personImages,
    ...hardwareImages,
    ...milestoneImages,
    ...decorImages.map((decor) => ({ ...decor, group: "valve" })),
    ...coverImages,
  ];
}
