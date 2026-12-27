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

function collectSourceUses(): { source: Source; usedIn: string }[] {
  return [
    ...games.flatMap((game) =>
      game.sources.map((source) => ({ source, usedIn: game.name })),
    ),
    ...gameLore.flatMap((lore) =>
      lore.sources.map((source) => ({
        source,
        usedIn: `Lore de ${getGameName(lore.gameId)}`,
      })),
    ),
    ...entries.flatMap((entry) =>
      entry.sources.map((source) => ({ source, usedIn: entry.name })),
    ),
    ...valveMilestones.flatMap((milestone) =>
      milestone.sources.map((source) => ({
        source,
        usedIn: `Historia de Valve (${milestone.year})`,
      })),
    ),
    ...steamEras.flatMap((era) =>
      era.events.flatMap((event) =>
        event.sources.map((source) => ({
          source,
          usedIn: `Historia de Steam (${event.year})`,
        })),
      ),
    ),
    ...valvePeople.flatMap((person) =>
      person.sources.map((source) => ({ source, usedIn: person.name })),
    ),
    ...valveHardware.flatMap((hardware) =>
      hardware.sources.map((source) => ({ source, usedIn: hardware.name })),
    ),
    ...Object.entries(engineNotes).flatMap(([engine, note]) =>
      note.sources.map((source) => ({ source, usedIn: `Motor ${engine}` })),
    ),
  ];
}

export function getSourceCredits(): SourceCredit[] {
  const credits = new Map<string, SourceCredit>();

  for (const { source, usedIn } of collectSourceUses()) {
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

export function getImageCredits(): ImageCredit[] {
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
        item.games.push(getGameName(appearance.gameId));
        bySrc.set(image.src, item);
      }
    }

    return [...bySrc.values()].map(({ image, games }) => ({
      image,
      usedIn: `${entry.name} · ${games.join(", ")}`,
    }));
  });

  const personImages = valvePeople.flatMap((person) =>
    person.image ? [{ image: person.image, usedIn: person.name }] : [],
  );

  const milestoneImages = valveMilestones.flatMap((milestone) =>
    milestone.image
      ? [{ image: milestone.image, usedIn: milestone.title }]
      : [],
  );

  const hardwareImages = valveHardware.flatMap((hardware) =>
    hardware.image ? [{ image: hardware.image, usedIn: hardware.name }] : [],
  );

  const coverImages = Object.entries(gameCovers).map(([gameId, image]) => ({
    image,
    usedIn: `Portada en la lista de universos · ${getGameName(gameId)}`,
  }));

  const galleryImages = galleryShots.map(({ image, ids }) => ({
    image,
    usedIn: `En el juego · ${ids
      .map((id) => entries.find((e) => e.id === id)?.name ?? id)
      .join(", ")}`,
  }));
  const ammoImages = Object.values(ammoBoxes).map(({ name, image }) => ({
    image,
    usedIn: `Munición · ${name}`,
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
