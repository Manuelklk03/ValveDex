import { artVariants } from "@/data/art-variants";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "@/components/ui/link";
import { notFound } from "next/navigation";
import { isEntryCategory } from "@/domain/entry";
import type { GameSection } from "@/domain/game-section";
import { csGloves } from "@/data/cs-arms";
import { dossierArt } from "@/data/dossier-art";
import { engineerBuildings } from "@/data/team-fortress-buildings";
import { TeamEntryCount } from "@/components/ui/team-entry-count";
import { TeamPicker } from "@/components/ui/team-picker";
import { getSelectableTeams } from "@/data/game-teams";
import { ClassFilter } from "@/features/catalog/components/class-filter";
import { tfWeaponUsers } from "@/data/tf-weapon-users";
import { tf2ExtraWeaponUsers } from "@/data/tf2-extra-weapons";
import { GloveInventory } from "@/features/catalog/components/glove-inventory";
import { CosmeticsInventory } from "@/features/catalog/components/cosmetics-inventory";
import { TauntsInventory } from "@/features/catalog/components/taunts-inventory";
import { tf2Cosmetics } from "@/data/tf2-cosmetics";
import { tf2Taunts } from "@/data/tf2-taunts";
import { BuildingList } from "@/features/catalog/components/building-list";
import { EntryTile } from "@/features/catalog/components/entry-tile";
import {
  getEntryAppearance,
  getEntryThumbnail,
  getEntrySummaryForGame,
  compareTranslated,
  getEntryById,
} from "@/features/catalog/get-entries";
import { getTileFacts } from "@/features/catalog/get-entry-facts";
import { ChamberPanel } from "@/features/games/components/chamber-panel";
import { ChapterRegister } from "@/features/games/components/chapter-register";
import { SectionModes } from "@/features/games/components/section-modes";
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
import { LoreBlock } from "@/features/games/components/lore-block";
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
import { getT, localize } from "@/lib/i18n/server";
import { translateDeep } from "@/lib/i18n/content";
import { getGameYear } from "@/domain/game";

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
}: PageProps<"/[lang]/universos/[universeSlug]/[gameSlug]/[sectionSlug]">): Promise<Metadata> {
  const { universeSlug, gameSlug, sectionSlug } = await params;
  const data = getSectionPageData(universeSlug, gameSlug, sectionSlug);

  const t = await getT();

  return {
    title: data
      ? `${t(data.section.name)} · ${t(data.game.name)}`
      : t("Apartado no encontrado"),
    description: data && t(data.section.description),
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
}: PageProps<"/[lang]/universos/[universeSlug]/[gameSlug]/[sectionSlug]">) {
  const { universeSlug, gameSlug, sectionSlug } = await params;

  const data = getSectionPageData(universeSlug, gameSlug, sectionSlug);

  if (!data) {
    notFound();
  }

  const { universe, game, section } = data;
  const t = await getT();
  if (data.kind === "entries") {
    const compare = compareTranslated(t);
    data.entries.sort((a, b) => compare(a.entry, b.entry));
  }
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
  // Portal 2 tiene, además de la campaña, cursos cooperativos: van en una vista aparte
  const coop = campaign.filter(
    ({ entry }) =>
      entry.category === "maps" &&
      entry.details.mapFiles[0]?.startsWith("mp_coop"),
  );
  const solo = campaign.filter((item) => !coop.includes(item));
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
        name={t(entry.name)}
        summary={t(getEntrySummaryForGame(entry, game.id))}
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
        facts={translateDeep(t, getTileFacts(entry))}
        teams={visibleTeams?.join(" ")}
        world={Boolean(look)}
      >
        <BuildingList buildings={buildings} />
      </EntryTile>
    );
  }

  const specs = [
    { label: t("Juego"), value: t(game.name) },
    {
      label: t("Contenido"),
      value:
        data.kind === "lore" ? (
          t(
            data.lore.paragraphs.length === 1 ? "{n} párrafo" : "{n} párrafos",
            { n: data.lore.paragraphs.length },
          )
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
          title={t(section.name)}
          summary={t(section.description)}
          label={t(game.name)}
          count={
            section.id === "gloves"
              ? t("{n} guantes", { n: csGloves.length })
              : section.id === "cosmetics"
                ? t("{n} sombreros", { n: tf2Cosmetics.length })
                : section.id === "taunts"
                  ? t("{n} clases", { n: tf2Taunts.length })
                  : t(items.length === 1 ? "{n} ficha" : "{n} fichas", {
                      n: items.length,
                    })
          }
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
          title={t(section.name)}
          summary={t(section.description)}
          label={t(game.name)}
          specs={specs}
          breadcrumb={breadcrumb}
        />
      ) : (
        /* El acento de la cabecera es el color del sector del apartado */
        <div
          style={{ "--accent": `var(--sector-${section.id})` } as CSSProperties}
        >
          <GameHero
            artVariants={artVariants[game.id]}
            compact
            name={t(section.name)}
            summary={t(section.description)}
            art={backdrop ? { backdrop, icons: [] } : undefined}
            specs={specs}
            breadcrumb={breadcrumb}
          />
        </div>
      )}

      <div className={styles["section-page__content"]}>
        {/* El selector solo tiene sentido si alguna ficha de esta página depende del equipo (no en el lore, mapas ni armas) */}
        {items.some((item) => item.teams?.length) && (
          <TeamPicker leaders={await localize(getTeamLeaders(game.id))} />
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
                .map((paragraph) => (
                  <LoreBlock
                    key={paragraph.text}
                    paragraph={paragraph}
                    gameId={data.game.id}
                  />
                ))}
              {data.lore.paragraphs.some((paragraph) => paragraph.spoiler) && (
                <details className={styles["section-page__spoilers"]}>
                  <summary className={styles["section-page__spoilers-toggle"]}>
                    {look
                      ? t(
                          "Material clasificado, contiene spoilers: desclasificar el resto de la historia",
                        )
                      : t("Contiene spoilers: mostrar el resto de la historia")}
                  </summary>
                  {data.lore.paragraphs
                    .filter((paragraph) => paragraph.spoiler)
                    .map((paragraph) => (
                      <LoreBlock
                        key={paragraph.text}
                        paragraph={paragraph}
                        gameId={data.game.id}
                      />
                    ))}
                </details>
              )}
              <p className={styles["section-page__sources"]}>
                {t("Fuente:")}{" "}
                {data.lore.sources.map((source, index) => (
                  <span key={source.url}>
                    {index > 0 && ", "}
                    <a
                      href={source.url}
                      className={styles["section-page__source-link"]}
                    >
                      {t(source.title)}
                    </a>
                  </span>
                ))}
              </p>
            </article>
            <aside
              className={styles["section-page__lore-card"]}
              aria-label={t("Ficha de {name}", { name: t(game.name) })}
            >
              <h2 className={styles["section-page__lore-card-title"]}>
                {t("Ficha del juego")}
              </h2>
              <dl className={styles["section-page__lore-card-facts"]}>
                <div>
                  <dt>{t("Juego")}</dt>
                  <dd>{t(game.name)}</dd>
                </div>
                <div>
                  <dt>{t("Año")}</dt>
                  <dd>
                    {game.status === "released"
                      ? getGameYearLabel(game, t)
                      : t("Cancelado en {year}", { year: getGameYear(game) })}
                  </dd>
                </div>
                <div>
                  <dt>{t("Desarrollo")}</dt>
                  <dd>{t(game.developer)}</dd>
                </div>
                {stage && (
                  <div>
                    <dt>{t("Motor")}</dt>
                    <dd>{t(stage.name)}</dd>
                  </div>
                )}
              </dl>
              {otherSections.length > 0 && (
                <nav aria-label={t("Otros apartados del juego")}>
                  <p className={styles["section-page__lore-card-title"]}>
                    {t("Seguir leyendo")}
                  </p>
                  <ul className={styles["section-page__lore-card-links"]}>
                    {otherSections.map((other) => (
                      <li key={other.id}>
                        <Link
                          href={`/universos/${universe.slug}/${game.slug}/${other.slug}`}
                        >
                          {t(other.name)}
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
              {t("Todavía no hay fichas en este apartado.")}
            </p>
          ) : section.id === "gloves" ? (
            // Los guantes no son una lista de fichas: el apartado es el inventario donde se prueban
            <GloveInventory cs2={game.id === "counter-strike-2"} />
          ) : section.id === "cosmetics" ? (
            <CosmeticsInventory />
          ) : section.id === "taunts" ? (
            <TauntsInventory />
          ) : presentation === "chapter-register" ? (
            // Registro de incidentes por capítulos en lugar de la rejilla de tarjetas (src/data/section-presentations.ts)
            <ChapterRegister
              items={items.flatMap(({ entry }) =>
                entry.category === "maps" && entry.details.chapter !== undefined
                  ? [
                      {
                        id: entry.id,
                        name: t(entry.name),
                        href: entryHref(entry),
                        summary: t(getEntrySummaryForGame(entry, game.id)),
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
                        name: t(entry.name),
                        href: entryHref(entry),
                        summary: t(getEntrySummaryForGame(entry, game.id)),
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
                  {t(titles[group])}
                </h2>
                <ul className={styles["section-page__entries"]}>
                  {groupItems.map(renderTile)}
                </ul>
              </section>
            ))
          ) : game.id === "team-fortress-2" && section.id === "weapons" ? (
            <ClassFilter
              className={styles["section-page__entries"]}
              items={campaign.map((item) => ({
                classes: [...tfWeaponUsers, ...tf2ExtraWeaponUsers].flatMap(
                  ({ fromId, toId }) =>
                    fromId === item.entry.id
                      ? [getEntryById(toId)?.name ?? ""]
                      : [],
                ),
                node: renderTile(item),
              }))}
            />
          ) : coop.length > 0 && solo.length > 0 ? (
            <SectionModes
              label={t("Modo de juego")}
              modes={[
                { name: t("Campaña"), items: solo },
                { name: t("Cooperativo"), items: coop },
              ].map(({ name, items: modeItems }) => ({
                name,
                content: (
                  <ul className={styles["section-page__entries"]}>
                    {modeItems.map(renderTile)}
                  </ul>
                ),
              }))}
            />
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
              {t("Multijugador")}
            </h2>
            {/* Rejilla aparte: pueden ser cientos, así que sin resumen ni datos */}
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
                            sizes="(min-width: 48rem) 24rem, 50vw"
                            className={styles["section-page__map-image"]}
                          />
                        ) : (
                          <span className={styles["section-page__map-missing"]}>
                            {t("Sin imagen")}
                          </span>
                        )}
                      </span>
                      <span className={styles["section-page__map-name"]}>
                        {t(entry.name)}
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
