import { ammoBoxes } from "@/data/ammo";
import { galleryShots } from "@/data/entry-gallery";
import { decorImages } from "@/data/decor-images";
import { gameCovers } from "@/data/game-covers";
import { entries } from "@/data/entries";
import { gameLore } from "@/data/game-lore";
import { games } from "@/data/games";
import { engineNotes } from "@/data/engine-notes";
import { steamEras } from "@/data/steam-eras";
import { valveMilestones } from "@/data/valve-milestones";
import { valvePeople } from "@/data/valve-people";
import { valveHardware } from "@/data/valve-hardware";
import type { MediaAsset } from "@/domain/media-asset";
import type { Source } from "@/domain/source";
import { createTranslator, type Translate } from "@/lib/i18n/translate";

export type SourceCredit = {
  source: Source;
  usedIn: string[];
};

export type ImageCredit = {
  image: MediaAsset;
  usedIn: string;
};

const gameNames = new Map(games.map((game) => [game.id, game.name]));

function getGameName(gameId: string): string {
  return gameNames.get(gameId) ?? gameId;
}

// Sin traductor, «usada en» sale en español; la página pasa el de su idioma
const spanish = createTranslator("es");

function collectSourceUses(t: Translate): { source: Source; usedIn: string }[] {
  return [
    ...games.flatMap((game) =>
      game.sources.map((source) => ({ source, usedIn: t(game.name) })),
    ),
    ...gameLore.flatMap((lore) =>
      lore.sources.map((source) => ({
        source,
        usedIn: t("Lore de {game}", { game: t(getGameName(lore.gameId)) }),
      })),
    ),
    ...entries.flatMap((entry) =>
      entry.sources.map((source) => ({ source, usedIn: t(entry.name) })),
    ),
    ...valveMilestones.flatMap((milestone) =>
      milestone.sources.map((source) => ({
        source,
        usedIn: t("Historia de Valve ({year})", { year: milestone.year }),
      })),
    ),
    ...steamEras.flatMap((era) =>
      era.events.flatMap((event) =>
        event.sources.map((source) => ({
          source,
          usedIn: t("Historia de Steam ({year})", { year: event.year }),
        })),
      ),
    ),
    ...valvePeople.flatMap((person) =>
      person.sources.map((source) => ({ source, usedIn: t(person.name) })),
    ),
    ...valveHardware.flatMap((hardware) =>
      hardware.sources.map((source) => ({ source, usedIn: t(hardware.name) })),
    ),
    ...Object.entries(engineNotes).flatMap(([engine, note]) =>
      note.sources.map((source) => ({
        source,
        usedIn: t("Motor {engine}", { engine }),
      })),
    ),
  ];
}

export function getSourceCredits(t: Translate = spanish): SourceCredit[] {
  const credits = new Map<string, SourceCredit>();

  for (const { source, usedIn } of collectSourceUses(t)) {
    const credit = credits.get(source.url);

    if (!credit) {
      credits.set(source.url, { source, usedIn: [usedIn] });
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
      usedIn: `${t(entry.name)} · ${games.join(", ")}`,
    }));
  });

  const personImages = valvePeople.flatMap((person) =>
    person.image ? [{ image: person.image, usedIn: t(person.name) }] : [],
  );

  const milestoneImages = valveMilestones.flatMap((milestone) =>
    milestone.image
      ? [{ image: milestone.image, usedIn: t(milestone.title) }]
      : [],
  );

  const hardwareImages = valveHardware.flatMap((hardware) =>
    hardware.image ? [{ image: hardware.image, usedIn: t(hardware.name) }] : [],
  );

  const coverImages = Object.entries(gameCovers).map(([gameId, image]) => ({
    image,
    usedIn: t("Portada en la lista de universos · {game}", {
      game: t(getGameName(gameId)),
    }),
  }));

  const galleryImages = galleryShots.map(({ image, ids }) => ({
    image,
    usedIn: t("En el juego · {names}", {
      names: ids
        .map((id) => t(entries.find((e) => e.id === id)?.name ?? id))
        .join(", "),
    }),
  }));
  const ammoImages = Object.values(ammoBoxes).map(({ name, image }) => ({
    image,
    usedIn: t("Munición · {name}", { name: t(name) }),
  }));

  return [
    ...entryImages,
    ...ammoImages,
    ...galleryImages,
    ...personImages,
    ...hardwareImages,
    ...milestoneImages,
    ...decorImages,
    ...coverImages,
  ];
}
