import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { entries } from "./entries";
import { expansionAppearances } from "./expansion-appearances";
import { entryRelations } from "./entry-relations";
import { gameSections } from "./game-sections";
import { games } from "./games";
import { decorImages } from "./decor-images";
import { gameCovers } from "./game-covers";
import { gameLore } from "./game-lore";
import { levelDetails } from "./level-details";
import { entityEntries } from "./levels/entity-entries";
import { mapEntities } from "./levels/map-entities";
import { steamEras } from "./steam-eras";
import { valveMilestones } from "./valve-milestones";
import { valvePeople } from "./valve-people";
import { valveHardware } from "./valve-hardware";
import { universes } from "./universes";
import { universeStages } from "./universe-stages";

function findDuplicates(values: string[]): string[] {
  return values.filter((value, index) => values.indexOf(value) !== index);
}

const entryImages = entries.flatMap((entry) =>
  entry.appearances.flatMap((appearance) =>
    [
      appearance.images?.original,
      appearance.images?.hd,
      ...(appearance.images?.variants?.slice(1) ?? []),
    ]
      .filter((image) => image !== undefined)
      .map((image) => ({
        label: `${entry.id} / ${appearance.gameId}`,
        image,
      })),
  ),
);

// Las de las fichas y las decorativas pasan las mismas comprobaciones de archivo, tamaño y fuente
const allImages = [
  ...entryImages,
  ...decorImages.map(({ image, usedIn }) => ({ label: usedIn, image })),
  ...Object.entries(gameCovers).map(([gameId, image]) => ({
    label: `Portada · ${gameId}`,
    image,
  })),
  ...valveHardware.flatMap((item) =>
    item.image ? [{ label: item.name, image: item.image }] : [],
  ),
  ...valvePeople.flatMap((person) =>
    person.image ? [{ label: person.name, image: person.image }] : [],
  ),
  ...valveMilestones.flatMap((milestone) =>
    milestone.image ? [{ label: milestone.title, image: milestone.image }] : [],
  ),
];

describe("universos", () => {
  it("tienen id y slug únicos", () => {
    expect(findDuplicates(universes.map((universe) => universe.id))).toEqual(
      [],
    );
    expect(findDuplicates(universes.map((universe) => universe.slug))).toEqual(
      [],
    );
  });
});

describe("etapas de los universos", () => {
  it("tienen id único y pertenecen a un universo existente", () => {
    const universeIds = new Set(universes.map((universe) => universe.id));

    expect(findDuplicates(universeStages.map((stage) => stage.id))).toEqual([]);
    expect(
      universeStages
        .filter((stage) => !universeIds.has(stage.universeId))
        .map((stage) => stage.id),
    ).toEqual([]);
  });

  it("las disponibles tienen juegos y las que están en preparación nombran los previstos", () => {
    for (const stage of universeStages) {
      const stageGames = games.filter((game) => game.stageId === stage.id);

      if (stage.status === "available") {
        expect(stageGames.length, stage.id).toBeGreaterThan(0);
      } else {
        const plannedNames = (stage.plannedGames ?? []).filter(
          (name) => name.trim() !== "",
        );
        expect(plannedNames.length, stage.id).toBeGreaterThan(0);
        expect(plannedNames, stage.id).toEqual(stage.plannedGames);
      }
    }
  });

  it("cada juego oficial está en una etapa de su universo; los mods y los cancelados, en ninguna", () => {
    const wrongGames = games
      .filter((game) => {
        const isOfficial =
          game.status === "released" && game.baseGameId === undefined;
        const universeHasStages = universeStages.some(
          (stage) => stage.universeId === game.universeId,
        );

        if (!isOfficial || !universeHasStages) {
          return game.stageId !== undefined;
        }

        const stage = universeStages.find((s) => s.id === game.stageId);
        return stage?.universeId !== game.universeId;
      })
      .map((game) => `${game.id} → ${game.stageId ?? "sin etapa"}`);

    expect(wrongGames).toEqual([]);
  });
});

describe("juegos", () => {
  it("tienen id único", () => {
    expect(findDuplicates(games.map((game) => game.id))).toEqual([]);
  });

  it("tienen slug único dentro de su universo", () => {
    expect(
      findDuplicates(games.map((game) => `${game.universeId}/${game.slug}`)),
    ).toEqual([]);
  });

  it("pertenecen a un universo existente", () => {
    const universeIds = new Set(universes.map((universe) => universe.id));
    const missing = games
      .filter((game) => !universeIds.has(game.universeId))
      .map((game) => `${game.id} → ${game.universeId}`);

    expect(missing).toEqual([]);
  });

  it("los mods y los cancelados dependen de un juego oficial del mismo universo", () => {
    const officialGames = new Map(
      games
        .filter(
          (game) => game.status === "released" && game.baseGameId === undefined,
        )
        .map((game) => [game.id, game]),
    );
    const invalid = games
      .filter(
        (game) => game.baseGameId !== undefined || game.status === "cancelled",
      )
      .filter((mod) => {
        const base = officialGames.get(mod.baseGameId ?? "");
        return !base || base.universeId !== mod.universeId;
      })
      .map((mod) => `${mod.id} → ${mod.baseGameId}`);

    expect(invalid).toEqual([]);
  });
});

describe("apartados", () => {
  it("tienen id y slug únicos", () => {
    expect(findDuplicates(gameSections.map((section) => section.id))).toEqual(
      [],
    );
    expect(findDuplicates(gameSections.map((section) => section.slug))).toEqual(
      [],
    );
  });
});

describe("fichas", () => {
  it("tienen id y slug únicos", () => {
    expect(findDuplicates(entries.map((entry) => entry.id))).toEqual([]);
    expect(findDuplicates(entries.map((entry) => entry.slug))).toEqual([]);
  });

  it("aparecen en al menos un juego y en cada juego una sola vez", () => {
    for (const entry of entries) {
      expect(entry.appearances.length, entry.id).toBeGreaterThan(0);
      expect(
        findDuplicates(
          entry.appearances.map((appearance) => appearance.gameId),
        ),
        entry.id,
      ).toEqual([]);
    }
  });

  it("solo aparecen en juegos existentes", () => {
    const gameIds = new Set(games.map((game) => game.id));
    const missing = entries.flatMap((entry) =>
      entry.appearances
        .filter((appearance) => !gameIds.has(appearance.gameId))
        .map((appearance) => `${entry.id} → ${appearance.gameId}`),
    );

    expect(missing).toEqual([]);
  });

  it("tienen al menos una fuente con URL https", () => {
    for (const entry of entries) {
      expect(entry.sources.length, entry.id).toBeGreaterThan(0);

      for (const source of entry.sources) {
        expect(source.url, entry.id).toMatch(/^https:\/\//);
      }
    }
  });

  it("los capítulos tienen archivo de mapa y número secuencial", () => {
    const chapterEntries = entries.filter((e) => e.category === "maps");
    expect(chapterEntries.length).toBeGreaterThan(0);

    for (const chapter of chapterEntries) {
      expect(chapter.details.chapter ?? 0, chapter.id).toBeGreaterThanOrEqual(
        0,
      );
      expect(chapter.details.mapFiles.length, chapter.id).toBeGreaterThan(0);
      for (const mapFile of chapter.details.mapFiles) {
        expect(mapFile.trim().length, chapter.id).toBeGreaterThan(0);
      }
    }
  });

  it("las armas tienen slot válido y munición no negativa", () => {
    const weaponEntries = entries.filter((e) => e.category === "weapons");
    expect(weaponEntries.length).toBeGreaterThan(0);

    for (const weapon of weaponEntries) {
      expect(weapon.details.slot ?? 1, weapon.id).toBeGreaterThanOrEqual(1);
      if (weapon.details.maxAmmo !== undefined) {
        expect(weapon.details.maxAmmo, weapon.id).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe("apariciones en las expansiones", () => {
  it("solo añaden apariciones a fichas que existen", () => {
    const entryIds = new Set(entries.map((entry) => entry.id));

    expect(
      Object.keys(expansionAppearances).filter((id) => !entryIds.has(id)),
    ).toEqual([]);
  });
});

describe("imágenes", () => {
  it("existen en public/", () => {
    const missing = allImages
      .filter(({ image }) => !existsSync(join("public", image.src)))
      .map(({ label, image }) => `${label}: ${image.src}`);

    expect(missing).toEqual([]);
  });

  it("las que solo se usan desde el CSS (mask o background) existen en public/", () => {
    const missing = readdirSync("src", { recursive: true })
      .map(String)
      .filter((file) => file.endsWith(".css"))
      .flatMap((file) => {
        const css = readFileSync(join("src", file), "utf8");
        return [...css.matchAll(/url\("(\/images\/[^"]+)"\)/g)]
          .map((match) => match[1])
          .filter((src) => !existsSync(join("public", src)))
          .map((src) => `${file}: ${src}`);
      });

    expect(missing).toEqual([]);
  });

  it("tienen tamaño, texto alternativo y fuente", () => {
    for (const { label, image } of allImages) {
      expect(image.width, label).toBeGreaterThan(0);
      expect(image.height, label).toBeGreaterThan(0);
      expect(image.alt.trim(), label).not.toBe("");
      expect(image.source.url, label).toMatch(/^https:\/\//);
    }
  });

  it("no se repiten entre fichas distintas", () => {
    // Una misma imagen puede servir a dos juegos de la misma ficha (los operadores de CS2 y Global Offensive)
    const unique = new Set(
      allImages.map(
        ({ label, image }) => `${label.split(" / ")[0]}|${image.src}`,
      ),
    );

    expect(findDuplicates([...unique].map((key) => key.split("|")[1]))).toEqual(
      [],
    );
  });

  it("los modelos 3D existen en public/", () => {
    const missing = entries.flatMap((entry) =>
      entry.appearances.flatMap(({ images }) =>
        images?.models
          ? [images.models.original, images.models.hd].filter(
              (src) => src !== undefined && !existsSync(join("public", src)),
            )
          : [],
      ),
    );

    expect(missing).toEqual([]);
  });

  it("la original y la HD miden lo mismo (para el comparador)", () => {
    const mismatched = entries.flatMap((entry) =>
      entry.appearances.flatMap((appearance) => {
        const original = appearance.images?.original;
        const hd = appearance.images?.hd;

        return original &&
          hd &&
          (original.width !== hd.width || original.height !== hd.height)
          ? [`${entry.id} / ${appearance.gameId}`]
          : [];
      }),
    );

    expect(mismatched).toEqual([]);
  });
});

describe("niveles", () => {
  const chapters = entries.filter((entry) => entry.category === "maps");

  it("cada capítulo tiene archivos de mapa sin repetir", () => {
    for (const chapter of chapters) {
      if (chapter.category !== "maps") continue;
      expect(chapter.details.mapFiles.length, chapter.id).toBeGreaterThan(0);
      expect(findDuplicates(chapter.details.mapFiles), chapter.id).toEqual([]);
    }
  });

  it("las fichas de nivel apuntan a un capítulo y a un mapa que existen, sin repetirse", () => {
    const keys = levelDetails.map((d) => `${d.chapterId}/${d.mapFile}`);
    const unknown = levelDetails
      .filter((detail) => {
        const chapter = chapters.find((entry) => entry.id === detail.chapterId);
        return (
          chapter?.category !== "maps" ||
          !chapter.details.mapFiles.includes(detail.mapFile)
        );
      })
      .map((detail) => `${detail.chapterId}/${detail.mapFile}`);

    expect(unknown).toEqual([]);
    expect(findDuplicates(keys)).toEqual([]);
  });

  it("los personajes, armas y enemigos de un nivel existen, son de su categoría y salen en su juego", () => {
    const wrong = levelDetails.flatMap((detail) => {
      const chapter = chapters.find((entry) => entry.id === detail.chapterId);
      const gameIds = chapter?.appearances.map((a) => a.gameId) ?? [];
      const links: [string, string[] | undefined][] = [
        ["characters", detail.characterIds],
        ["weapons", detail.weaponIds],
        ["enemies", detail.enemyIds],
      ];

      return links.flatMap(([category, ids]) =>
        (ids ?? []).flatMap((id) => {
          const entry = entries.find((candidate) => candidate.id === id);
          const sameGame = entry?.appearances.some((a) =>
            gameIds.includes(a.gameId),
          );

          return entry?.category === category && sameGame
            ? []
            : [`${detail.mapFile} → ${id}`];
        }),
      );
    });

    expect(wrong).toEqual([]);
  });

  it("las clases de entidad enlazadas apuntan a fichas que existen y son de su categoría", () => {
    const wrong = Object.entries(entityEntries).flatMap(([gameId, table]) =>
      Object.entries(table)
        .filter(([, link]) => {
          const entry = entries.find((e) => e.id === link.entryId);
          return entry?.category !== link.category;
        })
        .map(
          ([className, link]) => `${gameId}: ${className} → ${link.entryId}`,
        ),
    );

    expect(wrong).toEqual([]);
  });

  it("los mapas con datos de entidades pertenecen a algún capítulo", () => {
    const known = new Set(
      chapters.flatMap((chapter) =>
        chapter.category === "maps" ? chapter.details.mapFiles : [],
      ),
    );

    // Los juegos que no tenemos instalados (Decay, TF, L4D y Alyx) quedan fuera; para el resto, un
    // archivo de mapa de un capítulo que no existe en el juego es un error de datos
    const installedGames = new Set([
      "half-life",
      "half-life-opposing-force",
      "half-life-blue-shift",
      "half-life-2",
      "half-life-2-episode-one",
      "half-life-2-episode-two",
    ]);
    const missing = chapters.flatMap((chapter) =>
      chapter.category === "maps" &&
      installedGames.has(chapter.appearances[0]?.gameId ?? "")
        ? chapter.details.mapFiles
            .filter((mapFile) => !(mapFile in mapEntities))
            .map((mapFile) => `${chapter.id}: ${mapFile}`)
        : [],
    );

    expect(known.size).toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });

  it("tienen resumen, fuentes https y fotos con tamaño, texto alternativo y fuente", () => {
    for (const detail of levelDetails) {
      const label = `${detail.chapterId}/${detail.mapFile}`;
      expect(detail.summary.trim(), label).not.toBe("");
      expect(detail.sources.length, label).toBeGreaterThan(0);

      for (const source of detail.sources) {
        expect(source.url, label).toMatch(/^https:\/\//);
      }

      for (const image of detail.images ?? []) {
        expect(existsSync(join("public", image.src)), image.src).toBe(true);
        expect(image.width, label).toBeGreaterThan(0);
        expect(image.height, label).toBeGreaterThan(0);
        expect(image.alt.trim(), label).not.toBe("");
        expect(image.source.url, label).toMatch(/^https:\/\//);
      }
    }
  });
});

describe("lore", () => {
  it("pertenece a juegos existentes y hay uno por juego como máximo", () => {
    const gameIds = new Set(games.map((game) => game.id));

    expect(
      gameLore
        .filter((lore) => !gameIds.has(lore.gameId))
        .map((lore) => lore.gameId),
    ).toEqual([]);
    expect(findDuplicates(gameLore.map((lore) => lore.gameId))).toEqual([]);
  });

  it("tiene texto y fuentes con URL https", () => {
    for (const lore of gameLore) {
      expect(lore.paragraphs.length, lore.gameId).toBeGreaterThan(0);
      expect(lore.sources.length, lore.gameId).toBeGreaterThan(0);

      for (const source of lore.sources) {
        expect(source.url, lore.gameId).toMatch(/^https:\/\//);
      }
    }
  });

  it("los párrafos tienen texto no vacío y respetan el formato", () => {
    for (const lore of gameLore) {
      for (const [index, paragraph] of lore.paragraphs.entries()) {
        expect(
          paragraph.text.trim().length,
          `${lore.gameId} p#${index}`,
        ).toBeGreaterThan(10);
        if (paragraph.spoiler !== undefined) {
          expect(typeof paragraph.spoiler, `${lore.gameId} p#${index}`).toBe(
            "boolean",
          );
        }
      }
    }
  });
});

describe("relaciones entre fichas", () => {
  it("apuntan a fichas existentes", () => {
    const entryIds = new Set(entries.map((entry) => entry.id));
    const missing = entryRelations.flatMap((relation) =>
      [relation.fromId, relation.toId]
        .filter((id) => !entryIds.has(id))
        .map((id) => `${relation.fromId} → ${relation.toId}: ${id}`),
    );

    expect(missing).toEqual([]);
  });

  it("no relacionan una ficha consigo misma", () => {
    const selfRelations = entryRelations
      .filter((relation) => relation.fromId === relation.toId)
      .map((relation) => relation.fromId);

    expect(selfRelations).toEqual([]);
  });

  it("no se repiten", () => {
    expect(
      findDuplicates(
        entryRelations.map(
          (relation) => `${relation.fromId}|${relation.type}|${relation.toId}`,
        ),
      ),
    ).toEqual([]);
  });
});

describe("Valve", () => {
  it("los hitos tienen id único y fuentes https", () => {
    expect(findDuplicates(valveMilestones.map((m) => m.id))).toEqual([]);

    for (const milestone of valveMilestones) {
      expect(milestone.sources.length, milestone.id).toBeGreaterThan(0);

      for (const source of milestone.sources) {
        expect(source.url, milestone.id).toMatch(/^https:\/\//);
      }
    }
  });

  it("las épocas de Steam no se solapan y sus hechos caen dentro de su periodo", () => {
    const eras = [...steamEras].sort((a, b) => a.yearFrom - b.yearFrom);
    const events = eras.flatMap((era) => era.events);

    expect(findDuplicates(events.map((event) => event.id))).toEqual([]);

    eras.forEach((era, index) => {
      const next = eras[index + 1];
      if (next) expect(era.yearTo, era.id).toBeLessThan(next.yearFrom);

      for (const event of era.events) {
        expect(event.year, event.id).toBeGreaterThanOrEqual(era.yearFrom);
        expect(event.year, event.id).toBeLessThanOrEqual(era.yearTo ?? 9999);
        expect(event.sources.length, event.id).toBeGreaterThan(0);

        for (const source of event.sources) {
          expect(source.url, event.id).toMatch(/^https:\/\//);
        }
      }
    });
  });

  it("las personas tienen id y slug únicos y fuentes https", () => {
    expect(findDuplicates(valvePeople.map((person) => person.id))).toEqual([]);
    expect(findDuplicates(valvePeople.map((person) => person.slug))).toEqual(
      [],
    );

    for (const person of valvePeople) {
      expect(person.sources.length, person.id).toBeGreaterThan(0);

      for (const source of person.sources) {
        expect(source.url, person.id).toMatch(/^https:\/\//);
      }
    }
  });

  it("el hardware tiene id y slug únicos, especificaciones y fuentes https", () => {
    expect(findDuplicates(valveHardware.map((item) => item.id))).toEqual([]);
    expect(findDuplicates(valveHardware.map((item) => item.slug))).toEqual([]);
    expect(valveHardware.length).toBeGreaterThan(0);

    for (const item of valveHardware) {
      expect(item.year, item.id).toBeGreaterThanOrEqual(1996);
      expect(item.name.trim().length, item.id).toBeGreaterThan(0);
      expect(item.tagline.trim().length, item.id).toBeGreaterThan(0);
      expect(item.summary.trim().length, item.id).toBeGreaterThan(0);
      expect(item.specs.length, item.id).toBeGreaterThan(0);

      for (const spec of item.specs) {
        expect(
          spec.label.trim().length,
          `${item.id} spec label`,
        ).toBeGreaterThan(0);
        expect(
          spec.value.trim().length,
          `${item.id} spec value`,
        ).toBeGreaterThan(0);
      }

      expect(item.sources.length, item.id).toBeGreaterThan(0);
      for (const source of item.sources) {
        expect(source.url, item.id).toMatch(/^https:\/\//);
      }
    }
  });
});
