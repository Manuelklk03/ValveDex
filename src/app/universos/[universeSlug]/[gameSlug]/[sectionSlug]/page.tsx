import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isEntryCategory } from "@/domain/entry";
import type { GameSection } from "@/domain/game-section";
import { dossierArt } from "@/data/dossier-art";
import { engineerBuildings } from "@/data/team-fortress-buildings";
import { TeamEntryCount } from "@/components/ui/team-entry-count";
import { TeamPicker } from "@/components/ui/team-picker";
import { getSelectableTeams } from "@/data/game-teams";
import { BuildingList } from "@/features/catalog/components/building-list";
import { EntryTile } from "@/features/catalog/components/entry-tile";
import {
  getEntryAppearance,
  getEntryThumbnail,
  getEntrySummaryForGame,
} from "@/features/catalog/get-entries";
import { getTileFacts } from "@/features/catalog/get-entry-facts";
import { ChamberPanel } from "@/features/games/components/chamber-panel";
import { ChapterRegister } from "@/features/games/components/chapter-register";
import { GameHero } from "@/features/games/components/game-hero";
import { SectionBanner } from "@/features/games/components/section-banner";
import { WorldHero } from "@/features/games/components/world-hero";
import { getDossierLook } from "@/features/games/dossier-looks";
import { getSectionBackdrops } from "@/features/games/get-section-backdrops";
import {
  isWorldUniverse,
  resolveTheme,
  worldStyle,
} from "@/features/theme/resolve-theme";
import { getGameLore } from "@/features/games/get-game-lore";
import { getSectionGlyphs } from "@/features/games/get-section-glyphs";
import { getSectionPresentation } from "@/features/games/get-section-presentation";
import { getGameYearLabel } from "@/features/games/get-game-year-label";
import {
  getRivalTeam,
  groupOrder,
  getSectionEntries,
  getTeamLeaders,
  type SectionEntry,
  type SectionGroup,
} from "@/features/games/get-section-entries";
import {
  getGameSectionBySlug,
  getGameSections,
} from "@/features/games/get-game-sections";
import {
  getGamesByUniverse,
  getStagesByUniverse,
  getUniverseAndGame,
  getUniverses,
} from "@/features/universes/get-universes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import worldTheme from "@/features/games/world-theme.module.css";
import styles from "./page.module.css";

function hasSectionContent(gameId: string, section: GameSection): boolean {
  return isEntryCategory(section.id)
    ? getSectionEntries(gameId, section.id).length > 0
    : getGameLore(gameId) !== undefined;
}

// Next 16.4 avisa en desarrollo de que `params` se lee fuera de Suspense; la página se genera entera
// en el build, así que se excluye de la validación de navegación instantánea
export const instant = false;

export function generateStaticParams() {
  return getUniverses()
    .filter((universe) => universe.status === "available")
    .flatMap((universe) =>
      getGamesByUniverse(universe.id).flatMap((game) =>
        getGameSections(game.id)
          .filter((section) => hasSectionContent(game.id, section))
          .map((section) => ({
            universeSlug: universe.slug,
            gameSlug: game.slug,
            sectionSlug: section.slug,
          })),
      ),
    );
}

function getSectionPageData(
  universeSlug: string,
  gameSlug: string,
  sectionSlug: string,
) {
  const result = getUniverseAndGame(universeSlug, gameSlug);
  if (!result) {
    return undefined;
  }

  // Cada juego tiene sus apartados: «modos» no existe en Half-Life ni «infectados» fuera de Left 4 Dead
  const section = getGameSectionBySlug(sectionSlug, result.game.id);

  if (!section) {
    return undefined;
  }

  if (!isEntryCategory(section.id)) {
    const lore = getGameLore(result.game.id);

    return lore
      ? { ...result, section, kind: "lore" as const, lore }
      : undefined;
  }

  const entries = getSectionEntries(result.game.id, section.id);

  return { ...result, section, kind: "entries" as const, entries };
}

export async function generateMetadata({
  params,
}: PageProps<"/universos/[universeSlug]/[gameSlug]/[sectionSlug]">): Promise<Metadata> {
  const { universeSlug, gameSlug, sectionSlug } = await params;
  const data = getSectionPageData(universeSlug, gameSlug, sectionSlug);

  return {
    title: data
      ? `${data.section.name} · ${data.game.name}`
      : "Apartado no encontrado",
    description: data?.section.description,
  };
}

// Orden y título de cada grupo: en «Personajes» es tu equipo; en «Enemigos», el rival
const groupTitles: Record<"own" | "rival", Record<SectionGroup, string>> = {
  own: {
    leader: "Líder del equipo",
    mercenaries: "Mercenarios",
    neutral: "Neutrales (Mann Co.)",
    robots: "Robots",
    units: "Unidades",
    others: "Otros personajes",
  },
  rival: {
    leader: "Líder rival",
    mercenaries: "Mercenarios rivales",
    neutral: "Neutrales",
    robots: "Robots",
    units: "Unidades rivales",
    others: "Otros enemigos",
  },
};

// Equipos de un grupo de fichas: la unión de los suyos, o ninguno (visible siempre) si alguna ficha sirve a todos
function getGroupTeams(items: SectionEntry[]): string | undefined {
  return items.every((item) => item.teams)
    ? [...new Set(items.flatMap((item) => item.teams ?? []))].join(" ")
    : undefined;
}

export default async function SectionPage({
  params,
}: PageProps<"/universos/[universeSlug]/[gameSlug]/[sectionSlug]">) {
  const { universeSlug, gameSlug, sectionSlug } = await params;

  const data = getSectionPageData(universeSlug, gameSlug, sectionSlug);

  if (!data) {
    notFound();
  }

  const { universe, game, section } = data;
  // Los juegos de Half-Life con dossier mantienen su mundo dentro del apartado: cabecera del juego y piezas sin tarjeta
  const theme = resolveTheme({
    universeId: universe.id,
    gameId: game.id,
    sectionId: section.id,
  });
  const look = isWorldUniverse(universe.id)
    ? getDossierLook(game.id)
    : undefined;

  // Cabecera propia por apartado: la decide el tema (universo, juego y apartado) y el lore nunca la usa
  const bannerSectionId =
    look && theme.banner && section.id !== "lore" ? section.id : undefined;

  // Ficha al margen del lore: datos del juego y los demás apartados con contenido
  const stage = game.stageId
    ? getStagesByUniverse(universe.id).find((s) => s.id === game.stageId)
    : undefined;
  const otherSections = getGameSections(game.id).filter(
    (other) => other.id !== "lore" && hasSectionContent(game.id, other),
  );

  const teams = getSelectableTeams(game.id);
  const backdrop = getSectionBackdrops(game.id)[section.id];
  const items = data.kind === "entries" ? data.entries : [];
  // Los mapas sin capítulo son multijugador y van en su propio bloque, después de la campaña
  const multiplayer = items.filter(
    ({ entry }) =>
      entry.category === "maps" && entry.details.chapter === undefined,
  );
  const campaign = items.filter((item) => !multiplayer.includes(item));
  const presentation = getSectionPresentation(game.id, section.id);
  const titles = groupTitles[section.id === "enemies" ? "rival" : "own"];
  const groups = groupOrder
    .map((group) => ({
      group,
      items: items.filter((item) => item.group === group),
    }))
    .filter((group) => group.items.length > 0);
  // Solo se agrupa en los juegos con equipos y si hay algo más que el grupo de «otros»
  const isGrouped =
    teams.length > 0 && groups.some((group) => group.group !== "others");

  // El enlace lleva el juego y el apartado cuando no son los que la ficha toma por defecto (su primer juego y
  // el apartado de su categoría): así la ficha vuelve a esta página
  function entryHref(entry: SectionEntry["entry"]) {
    const query = new URLSearchParams();
    if (entry.appearances[0]?.gameId !== game.id) query.set("juego", game.slug);
    if (entry.category !== section.id) query.set("apartado", section.slug);
    const suffix = query.toString();

    return suffix ? `/fichas/${entry.slug}?${suffix}` : `/fichas/${entry.slug}`;
  }

  function renderTile({ entry, teams: visibleTeams, isRival }: SectionEntry) {
    const buildings = engineerBuildings.filter(
      (building) =>
        building.gameId === game.id &&
        (entry.id === "tf-engineer" || entry.id === "tfc-class-engineer"),
    );
    const images = getEntryAppearance(entry, game.id)?.images;
    // Como enemigo, cada equipo ve la ficha con la piel del rival (RED ve al mercenario BLU)
    const rivalImages = Object.fromEntries(
      teams.flatMap((team) => {
        const image = images?.teams?.[getRivalTeam(entry.id, team.id) ?? ""];
        return image ? [[team.id, image]] : [];
      }),
    );

    return (
      <EntryTile
        key={entry.id}
        href={entryHref(entry)}
        name={entry.name}
        summary={getEntrySummaryForGame(entry, game.id)}
        image={getEntryThumbnail(entry, game.id)}
        fallbackIcon={
          section.id === "characters" ||
          section.id === "modes" ||
          section.id === "teams"
            ? dossierArt[game.id]?.icons[0]?.src
            : undefined
        }
        teamImages={isRival ? rivalImages : images?.teams}
        isCapture={section.id === "maps"}
        model={images?.models?.original}
        facts={getTileFacts(entry)}
        teams={visibleTeams?.join(" ")}
        world={Boolean(look)}
      >
        <BuildingList buildings={buildings} />
      </EntryTile>
    );
  }

  const specs = [
    { label: "Juego", value: game.name },
    {
      label: "Contenido",
      value:
        data.kind === "lore" ? (
          `${data.lore.paragraphs.length} ${data.lore.paragraphs.length === 1 ? "párrafo" : "párrafos"}`
        ) : (
          <TeamEntryCount
            total={items.length}
            counts={Object.fromEntries(
              teams.map((team) => [
                team.id,
                items.filter(
                  (item) => !item.teams || item.teams.includes(team.id),
                ).length,
              ]),
            )}
          />
        ),
    },
  ];
  const breadcrumb = (
    <Breadcrumb
      mapHref={`/?universo=${universe.slug}`}
      items={[
        { label: "Universos", href: "/universos" },
        { label: universe.name, href: `/universos/${universe.slug}` },
        {
          label: game.name,
          href: `/universos/${universe.slug}/${game.slug}`,
        },
        { label: section.name },
      ]}
    />
  );

  return (
    <main
      className={
        look
          ? `${styles["section-page"]} ${worldTheme["world-theme"]}`
          : styles["section-page"]
      }
      data-variant={look?.variant}
      style={worldStyle(theme.world)}
    >
      {look && bannerSectionId ? (
        <SectionBanner
          sectionId={bannerSectionId}
          glyph={
            getSectionGlyphs([section.id], undefined, undefined, universe.id)[
              section.id
            ]
          }
          title={section.name}
          summary={section.description}
          label={game.name}
          count={`${items.length} ${items.length === 1 ? "ficha" : "fichas"}`}
          breadcrumb={breadcrumb}
          tone={theme.banner}
          variant={look.variant}
          backdrop={backdrop}
          previews={items.flatMap(({ entry }) => {
            const image = getEntryThumbnail(entry, game.id);
            return image ? [image] : [];
          })}
        />
      ) : look ? (
        <WorldHero
          game={game}
          look={look}
          compact
          backdrop={backdrop}
          title={section.name}
          summary={section.description}
          label={game.name}
          specs={specs}
          breadcrumb={breadcrumb}
        />
      ) : (
        /* El acento de la cabecera es el color del sector del apartado */
        <div
          style={{ "--accent": `var(--sector-${section.id})` } as CSSProperties}
        >
          <GameHero
            compact
            name={section.name}
            summary={section.description}
            art={backdrop ? { backdrop, icons: [] } : undefined}
            specs={specs}
            breadcrumb={breadcrumb}
          />
        </div>
      )}

      <div className={styles["section-page__content"]}>
        {/* El selector solo tiene sentido si alguna ficha de esta página depende del equipo (no en el lore, mapas ni armas) */}
        {items.some((item) => item.teams?.length) && (
          <TeamPicker leaders={getTeamLeaders(game.id)} />
        )}

        {data.kind === "lore" && (
          <div className={styles["section-page__lore-layout"]}>
            <article
              className={
                look
                  ? `${styles["section-page__lore"]} ${styles["section-page__lore--world"]}`
                  : styles["section-page__lore"]
              }
            >
              {data.lore.paragraphs
                .filter((paragraph) => !paragraph.spoiler)
                .map((paragraph, index) => (
                  <p
                    key={`lore-premise-${index}`}
                    className={styles["section-page__lore-text"]}
                  >
                    {paragraph.text}
                  </p>
                ))}
              {data.lore.paragraphs.some((paragraph) => paragraph.spoiler) && (
                <details className={styles["section-page__spoilers"]}>
                  <summary className={styles["section-page__spoilers-toggle"]}>
                    {look
                      ? "Material clasificado, contiene spoilers: desclasificar el resto de la historia"
                      : "Contiene spoilers: mostrar el resto de la historia"}
                  </summary>
                  {data.lore.paragraphs
                    .filter((paragraph) => paragraph.spoiler)
                    .map((paragraph, index) => (
                      <p
                        key={`lore-spoiler-${index}`}
                        className={styles["section-page__lore-text"]}
                      >
                        {paragraph.text}
                      </p>
                    ))}
                </details>
              )}
              <p className={styles["section-page__sources"]}>
                Fuente:{" "}
                {data.lore.sources.map((source, index) => (
                  <span key={source.url}>
                    {index > 0 && ", "}
                    <a
                      href={source.url}
                      className={styles["section-page__source-link"]}
                    >
                      {source.title}
                    </a>
                  </span>
                ))}
              </p>
            </article>
            <aside
              className={styles["section-page__lore-card"]}
              aria-label={`Ficha de ${game.name}`}
            >
              <h2 className={styles["section-page__lore-card-title"]}>
                Ficha del juego
              </h2>
              <dl className={styles["section-page__lore-card-facts"]}>
                <div>
                  <dt>Juego</dt>
                  <dd>{game.name}</dd>
                </div>
                <div>
                  <dt>Año</dt>
                  <dd>{getGameYearLabel(game)}</dd>
                </div>
                <div>
                  <dt>Desarrollo</dt>
                  <dd>{game.developer}</dd>
                </div>
                {stage && (
                  <div>
                    <dt>Motor</dt>
                    <dd>{stage.name}</dd>
                  </div>
                )}
              </dl>
              {otherSections.length > 0 && (
                <nav aria-label="Otros apartados del juego">
                  <p className={styles["section-page__lore-card-title"]}>
                    Seguir leyendo
                  </p>
                  <ul className={styles["section-page__lore-card-links"]}>
                    {otherSections.map((other) => (
                      <li key={other.id}>
                        <Link
                          href={`/universos/${universe.slug}/${game.slug}/${other.slug}`}
                        >
                          {other.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </aside>
          </div>
        )}

        {data.kind === "entries" &&
          (data.entries.length === 0 ? (
            <p className={styles["section-page__empty"]}>
              Todavía no hay fichas en este apartado.
            </p>
          ) : presentation === "chapter-register" ? (
            // Registro de incidentes por capítulos en lugar de la rejilla de tarjetas (src/data/section-presentations.ts)
            <ChapterRegister
              items={items.flatMap(({ entry }) =>
                entry.category === "maps" && entry.details.chapter !== undefined
                  ? [
                      {
                        id: entry.id,
                        name: entry.name,
                        href: entryHref(entry),
                        summary: getEntrySummaryForGame(entry, game.id),
                        chapter: entry.details.chapter,
                        mapFiles: entry.details.mapFiles,
                        image: getEntryThumbnail(entry, game.id),
                      },
                    ]
                  : [],
              )}
            />
          ) : presentation === "chamber-panel" ? (
            // Panel de cámaras de Aperture, con una casilla por archivo de mapa (src/data/section-presentations.ts)
            <ChamberPanel
              items={items.flatMap(({ entry }) =>
                entry.category === "maps"
                  ? [
                      {
                        id: entry.id,
                        name: entry.name,
                        href: entryHref(entry),
                        summary: getEntrySummaryForGame(entry, game.id),
                        mapFiles: entry.details.mapFiles,
                      },
                    ]
                  : [],
              )}
            />
          ) : isGrouped ? (
            groups.map(({ group, items: groupItems }) => (
              <section
                key={group}
                className={styles["section-page__group"]}
                aria-labelledby={`group-${group}`}
                data-teams={getGroupTeams(groupItems)}
              >
                <h2
                  id={`group-${group}`}
                  className={styles["section-page__group-title"]}
                >
                  {titles[group]}
                </h2>
                <ul className={styles["section-page__entries"]}>
                  {groupItems.map(renderTile)}
                </ul>
              </section>
            ))
          ) : (
            campaign.length > 0 && (
              <ul className={styles["section-page__entries"]}>
                {campaign.map(renderTile)}
              </ul>
            )
          ))}

        {multiplayer.length > 0 && (
          <section
            className={styles["section-page__group"]}
            aria-labelledby="multiplayer-maps"
          >
            <h2
              id="multiplayer-maps"
              className={styles["section-page__group-title"]}
            >
              Multijugador
            </h2>
            {/* Rejilla compacta: pueden ser cientos y sus miniaturas son pequeñas */}
            <ul className={styles["section-page__maps"]}>
              {multiplayer.map(({ entry }) => {
                const image = getEntryThumbnail(entry, game.id);
                return (
                  <li key={entry.id}>
                    <Link
                      href={entryHref(entry)}
                      className={styles["section-page__map-link"]}
                    >
                      <span className={styles["section-page__map-frame"]}>
                        {image ? (
                          <Image
                            src={image.src}
                            alt=""
                            fill
                            sizes="(min-width: 48rem) 14rem, 50vw"
                            className={styles["section-page__map-image"]}
                          />
                        ) : (
                          <span className={styles["section-page__map-missing"]}>
                            Sin imagen
                          </span>
                        )}
                      </span>
                      <span className={styles["section-page__map-name"]}>
                        {entry.name}
                      </span>
                      {entry.category === "maps" && (
                        <span className={styles["section-page__map-file"]}>
                          {entry.details.mapFiles.join(", ")}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
