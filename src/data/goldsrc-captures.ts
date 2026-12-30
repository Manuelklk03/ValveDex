import type { Entry, EntryImages } from "@/domain/entry";
import type { Source } from "@/domain/source";
import { goldsrcCaptures } from "./goldsrc-capture-list";

function steam(app: number, path: string, title: string): Source {
  return {
    title: `${title} en Steam (archivos del juego)`,
    url: `https://store.steampowered.com/app/${app}/${path}/`,
    kind: "official",
  };
}

const sources: Record<string, { source: Source; label: string }> = {
  "half-life": {
    source: steam(70, "HalfLife", "Half-Life"),
    label: "Half-Life",
  },
  "half-life-opposing-force": {
    source: steam(50, "HalfLife_Opposing_Force", "Half-Life: Opposing Force"),
    label: "Opposing Force",
  },
  "counter-strike": {
    source: steam(10, "CounterStrike", "Counter-Strike"),
    label: "Counter-Strike 1.6",
  },
  "counter-strike-condition-zero": {
    source: steam(80, "CounterStrike_Condition_Zero", "Condition Zero"),
    label: "Condition Zero",
  },
  "counter-strike-condition-zero-deleted-scenes": {
    source: steam(80, "CounterStrike_Condition_Zero", "Condition Zero"),
    label: "Deleted Scenes",
  },
};

// Expansiones que comparten modelos con su juego base: sin imagen propia, muestran la del base (el texto de la imagen
// ya dice de qué juego es el modelo)
const baseGame: Record<string, string> = {
  "half-life-opposing-force": "half-life",
  "half-life-blue-shift": "half-life",
  "half-life-decay": "half-life",
  "counter-strike-condition-zero": "counter-strike",
  "counter-strike-condition-zero-deleted-scenes": "counter-strike",
};

const captured = new Map(
  goldsrcCaptures.map(([entryId, gameId, width, height]) => [
    `${entryId}|${gameId}`,
    { width, height },
  ]),
);

export function ownImages(
  entry: Entry,
  gameId: string,
): EntryImages | undefined {
  const size = captured.get(`${entry.id}|${gameId}`);
  if (!size) return undefined;
  const { source, label } = sources[gameId];
  return {
    original: {
      src: `/images/entries/${entry.id}-${gameId}-gs.webp`,
      alt: `${entry.name}, con el modelo de ${label}`,
      ...size,
      source,
      credit: `Render propio del modelo del juego (${label})`,
      license: "Material del juego © Valve",
    },
  };
}

export function withGoldsrcCaptures(entry: Entry): Entry {
  const own = entry.appearances.map((appearance) =>
    appearance.images
      ? appearance
      : { ...appearance, images: ownImages(entry, appearance.gameId) },
  );
  return {
    ...entry,
    appearances: own.map((appearance) => {
      if (appearance.images) return appearance;
      const base = own.find(
        (other) => other.gameId === baseGame[appearance.gameId],
      );
      return base?.images ? { ...appearance, images: base.images } : appearance;
    }),
  };
}
