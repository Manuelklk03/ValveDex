import type { ReactNode } from "react";
import { getSectionEntries } from "@/features/games/get-section-entries";
import type { Metadata } from "next";
import Link from "@/components/ui/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ModelSwitch } from "@/components/ui/model-switch";
import { OriginSwitch } from "@/components/ui/origin-switch";
import { TeamSkinSwitch } from "@/components/ui/team-skin-switch";
import { getSelectableTeams } from "@/data/game-teams";
import { TeamRoster } from "@/features/catalog/components/team-roster";
import {
  getTeamIdOfEntry,
  getTeamRoster,
} from "@/features/games/get-team-roster";
import type { EntryAppearance } from "@/domain/entry";
import type { Entry, EntryCategory } from "@/domain/entry";
import Image from "next/image";
import { ammoBoxes, weaponAmmo, weaponAmmoAlso } from "@/data/ammo";
import { VideoList } from "@/components/ui/video-list";
import { dossierArt } from "@/data/dossier-art";
import { meetTheTeam } from "@/data/videos";
import { getEntryGallery, type GalleryShot } from "@/data/entry-gallery";
import { EntryHero } from "@/features/catalog/components/entry-hero";
import { ActionViewer } from "@/features/catalog/components/action-viewer";
import { getActions } from "@/features/catalog/get-actions";
import { GloveInventory } from "@/features/catalog/components/glove-inventory";
import { CosmeticsInventory } from "@/features/catalog/components/cosmetics-inventory";
import { TauntsInventory } from "@/features/catalog/components/taunts-inventory";
import {
  EntryMedia,
  hasWorkbench,
} from "@/features/catalog/components/entry-media";
import {
  EntryExpediente,
  type ExpedienteSection,
} from "@/features/catalog/components/entry-expediente";
import { EntryFacts } from "@/features/catalog/components/entry-facts";
import { EntryStage } from "@/features/catalog/components/entry-stage";
import stageStyles from "@/features/catalog/components/entry-stage.module.css";
import { EntryTile } from "@/features/catalog/components/entry-tile";
import { GameTheme } from "@/features/games/components/game-theme";
import { WorldHero } from "@/features/games/components/world-hero";
import { getDossierLook } from "@/features/games/dossier-looks";
import { bannerVoices, defaultBannerVoice } from "@/data/section-banner-voices";
import {
  isWorldUniverse,
  resolveTheme,
  worldStyle,
} from "@/features/theme/resolve-theme";
import worldTheme from "@/features/games/world-theme.module.css";
import {
  getEntries,
  getEntryAppearance,
  getEntryBySlug,
  getEntrySiblings,
  getEntrySummaryForGame,
  getEntryThumbnail,
} from "@/features/catalog/get-entries";
import { getChapterLevels } from "@/features/catalog/get-levels";
import { getRelatedEntries } from "@/features/catalog/get-related-entries";
import { getGameYearLabel } from "@/features/games/get-game-year-label";
import {
  getEntryDifficulty,
  getEntryFacts,
} from "@/features/catalog/get-entry-facts";
import { getGameSectionById } from "@/features/games/get-game-sections";
import {
  getGameById,
  getUniverseById,
} from "@/features/universes/get-universes";
import styles from "./page.module.css";
import { getT } from "@/lib/i18n/server";
import { translateDeep } from "@/lib/i18n/content";
import { getGameYear } from "@/domain/game";

// Next 16.4 avisa en desarrollo de que `params` se lee fuera de Suspense; la página se genera entera
// en el build, así que se excluye de la validación de navegación instantánea
export const instant = false;

export function generateStaticParams() {
  return getEntries().map((entry) => ({
    entrySlug: entry.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/fichas/[entrySlug]">): Promise<Metadata> {
  const { entrySlug } = await params;

  const entry = getEntryBySlug(entrySlug);

  const t = await getT();

  return {
    title: t(entry?.name ?? "Ficha no encontrada"),
    description: entry && t(entry.summary),
  };
}

export default async function EntryPage({
  params,
}: PageProps<"/[lang]/fichas/[entrySlug]">) {
  const { entrySlug } = await params;

  const entry = getEntryBySlug(entrySlug);

  if (!entry) {
    notFound();
  }
  const t = await getT();
  const facts = getEntryFacts(entry);

  const section = getGameSectionById(entry.category);
  const relatedEntries = getRelatedEntries(entry.id);
  const levels = getChapterLevels(entry);
  const gameAppearances = entry.appearances.flatMap((appearance) => {
    const game = getGameById(appearance.gameId);
    const universe = game ? getUniverseById(game.universeId) : undefined;

    return game && universe ? [{ appearance, game, universe }] : [];
  });

  // La ruta sigue al primer juego de la ficha, el mismo que pone el tema en layout.tsx
  const first = gameAppearances[0];
  // Apartados del juego en los que sale la ficha: el suyo y, en los juegos con equipos, el del rival
  const twin: Partial<Record<EntryCategory, EntryCategory>> = {
    characters: "enemies",
    enemies: "characters",
  };
  const twinCategory = twin[entry.category];
  const contextsOf = (gameId: string): EntryCategory[] =>
    twinCategory &&
    getSectionEntries(gameId, twinCategory).some(
      (item) => item.entry.id === entry.id,
    )
      ? [entry.category, twinCategory]
      : [entry.category];
  type Origin = (typeof gameAppearances)[number];
  // Orígenes posibles de la ficha: cada juego en el que sale, con cada apartado suyo
  const origins = gameAppearances.flatMap((at) =>
    contextsOf(at.game.id).map((category) => ({ at, category })),
  );
  const heroImage =
    first?.appearance.images?.hd ?? first?.appearance.images?.original;

  // Solo los juegos de Half-Life con dossier tienen mundo; la ficha usa el del juego desde el que se llega
  const worldLookOf = (at?: Origin) =>
    at && isWorldUniverse(at.universe.slug)
      ? getDossierLook(at.game.id)
      : undefined;

  const renderBreadcrumb = (category: EntryCategory, at?: Origin) => {
    const first = at;
    const firstGamePath = first
      ? `/universos/${first.universe.slug}/${first.game.slug}`
      : undefined;
    // En Team Fortress no hay apartado de clases: la ruta de un personaje pasa por «Equipos»
    const origin =
      getGameSectionById(category, first?.game.id) ??
      getGameSectionById("teams", first?.game.id);

    return (
      <Breadcrumb
        mapHref={first && `/?universo=${first.universe.slug}`}
        items={[
          { label: "Universos", href: "/universos" },
          ...(first && firstGamePath
            ? [
                {
                  label: first.universe.name,
                  href: `/universos/${first.universe.slug}`,
                },
                { label: first.game.name, href: firstGamePath },
              ]
            : []),
          ...(origin && firstGamePath
            ? [
                {
                  label: origin.name,
                  href: `${firstGamePath}/${origin.slug}`,
                },
              ]
            : []),
          { label: entry.name },
        ]}
      />
    );
  };

  // «Más de…» y anterior/siguiente del apartado dado, con la misma lista y orden que su página
  const renderMore = (category: EntryCategory, at?: Origin) => {
    const first = at;
    if (!first) return null;

    const origin = getGameSectionById(category, first.game.id);
    const siblings = getEntrySiblings(
      entry,
      first.game.id,
      4,
      getSectionEntries(first.game.id, category).map((item) => item.entry),
    );
    if (siblings.others.length === 0) return null;

    // El enlace de una vecina lleva el juego y el apartado cuando no son los suyos por defecto, para no perderlos
    const hrefOf = (other: Entry) => {
      const query = new URLSearchParams();
      if (other.appearances[0]?.gameId !== first.game.id)
        query.set("juego", first.game.slug);
      if (other.category !== category && origin)
        query.set("apartado", origin.slug);
      const suffix = query.toString();

      return suffix
        ? `/fichas/${other.slug}?${suffix}`
        : `/fichas/${other.slug}`;
    };

    const moreLook = worldLookOf(first);
    const moreLookTheme = first
      ? resolveTheme({
          universeId: first.universe.id,
          gameId: first.game.id,
        })
      : undefined;

    // En un mercenario, las vecinas salen con el color del equipo que diga la URL
    const teams = getEntryAppearance(entry, first.game.id)?.images?.teams
      ? getSelectableTeams(first.game.id)
      : [];
    const hrefFor = (other: Entry, teamId?: string) => {
      const href = hrefOf(other);
      if (!teamId) return href;
      return `${href}${href.includes("?") ? "&" : "?"}equipo=${teamId}`;
    };
    const list = (teamId?: string) => (
      <>
        <ul className={styles["entry-page__more"]}>
          {siblings.others.map((other) => {
            const images = getEntryAppearance(other, first.game.id)?.images;
            const teamImage = teamId ? images?.teams?.[teamId] : undefined;

            return (
              <EntryTile
                key={other.id}
                href={hrefFor(other, teamId)}
                name={t(other.name)}
                summary={t(getEntrySummaryForGame(other, first.game.id))}
                image={teamImage ?? getEntryThumbnail(other, first.game.id)}
                isCapture={other.category === "maps"}
                model={images?.models?.original}
                facts={translateDeep(t, getEntryFacts(other).slice(0, 2))}
                world={Boolean(moreLook)}
              />
            );
          })}
        </ul>
        <nav
          className={styles["entry-page__pager"]}
          aria-label={t("Fichas anterior y siguiente")}
        >
          {siblings.previous ? (
            <Link
              href={hrefFor(siblings.previous, teamId)}
              className={styles["entry-page__pager-link"]}
              rel="prev"
            >
              <span aria-hidden="true">←</span> {t(siblings.previous.name)}
            </Link>
          ) : (
            <span />
          )}
          {siblings.next && (
            <Link
              href={hrefFor(siblings.next, teamId)}
              className={styles["entry-page__pager-link"]}
              rel="next"
            >
              {t(siblings.next.name)} <span aria-hidden="true">→</span>
            </Link>
          )}
        </nav>
      </>
    );
    const more = (
      <section
        className={styles["entry-page__section"]}
        aria-labelledby="more-title"
      >
        <h2 id="more-title" className={styles["entry-page__section-title"]}>
          {t("Más de {section} en {game}", {
            section: t(origin?.name ?? "Clases"),
            game: t(first.game.name),
          })}
        </h2>
        {teams.length > 0 ? (
          <TeamSkinSwitch
            options={false}
            teams={teams}
            variants={Object.fromEntries(
              teams.map((team) => [team.id, list(team.id)]),
            )}
          />
        ) : (
          list()
        )}
      </section>
    );

    // Las piezas de un juego de Half-Life llevan la luz y el suelo de ese juego (sin el ambiente fijo del hub)
    return moreLook ? (
      <div
        className={`${worldTheme["world-theme"]} ${worldTheme["world-theme--still"]}`}
        data-variant={moreLook.variant}
        style={worldStyle(moreLookTheme?.world)}
      >
        {more}
      </div>
    ) : (
      more
    );
  };

  // Con varios orígenes, la URL (`?juego=…&apartado=…`) decide cuál se enseña; sin parámetros, el primer juego
  // de la ficha y el apartado de su categoría
  const byOrigin = (
    render: (category: EntryCategory, at?: Origin) => ReactNode,
  ) => {
    if (!first || origins.length <= 1) return render(entry.category, first);

    const ownSection =
      getGameSectionById(entry.category, first.game.id)?.slug ?? entry.category;

    return (
      <OriginSwitch
        fallback={`${first.game.slug}/${ownSection}`}
        variants={Object.fromEntries(
          origins.map(({ at, category }) => [
            `${at.game.slug}/${getGameSectionById(category, at.game.id)?.slug ?? category}`,
            render(category, at),
          ]),
        )}
      />
    );
  };

  // Contenido de la ficha, una sola vez: todo va en las secciones del expediente, siempre a la vista.
  // El daño de un arma y la salud de un enemigo se dibujan como barras por dificultad en lugar de «10 / 10 / 10»
  const difficulty = getEntryDifficulty(entry);
  const plainFacts = difficulty
    ? facts.filter((fact) => !fact.label.startsWith(difficulty.label))
    : facts;
  const factsBody = <EntryFacts facts={plainFacts} difficulty={difficulty} />;

  const notesBody = entry.notes && entry.notes.length > 0 && (
    <ul className={styles["entry-page__notes"]}>
      {entry.notes.map((note) => (
        <li key={note} className={styles["entry-page__note"]}>
          {t(note)}
        </li>
      ))}
    </ul>
  );

  const listOf = (items: string[]) => (
    <ul className={styles["entry-page__notes"]}>
      {items.map((item) => (
        <li key={item} className={styles["entry-page__note"]}>
          {t(item)}
        </li>
      ))}
    </ul>
  );
  const comicsBody = entry.comics && (
    <>
      {entry.comics.realName && (
        <p className={styles["entry-page__real-name"]}>
          <strong>{t("Nombre real")}:</strong> {t(entry.comics.realName)}
        </p>
      )}
      {listOf(entry.comics.facts)}
      {entry.comics.spoilers.length > 0 && (
        <details className={styles["entry-page__spoilers"]}>
          <summary>{t("Mostrar lo que destripa el final")}</summary>
          {listOf(entry.comics.spoilers)}
        </details>
      )}
    </>
  );

  const heroOf = (at?: Origin) => (at?.appearance.images ? at : first);

  // La lista no repite imágenes: ni la que ya enseña la cabecera (la del juego desde el que se llega) ni la que
  // comparten dos juegos
  const renderAppearances = (at?: Origin) => {
    const shown = heroOf(at);
    const seen = new Set(
      [
        shown?.appearance.images?.hd?.src,
        shown?.appearance.images?.original?.src,
      ].filter(Boolean),
    );

    return (
      <ul className={styles["entry-page__games"]}>
        {gameAppearances.map(({ appearance, game, universe }) => {
          const src = appearance.images?.original?.src;
          const isNew = src !== undefined && !seen.has(src);
          if (isNew) seen.add(src);

          return (
            <li key={game.id} className={styles["entry-page__game"]}>
              <div>
                <Link
                  href={`/universos/${universe.slug}/${game.slug}`}
                  className={styles["entry-page__game-link"]}
                >
                  {t(game.name)}
                </Link>{" "}
                <span className={styles["entry-page__game-year"]}>
                  (
                  {game.status === "released"
                    ? getGameYearLabel(game, t)
                    : t("Cancelado en {year}", { year: getGameYear(game) })}
                  )
                </span>
              </div>

              {appearance.summary && (
                <p className={styles["entry-page__game-summary"]}>
                  {t(appearance.summary)}
                </p>
              )}

              {/* Su versión en ese juego se ve arriba: aquí una imagen repetía al personaje y estiraba las tarjetas */}
              {isNew && (
                <Link
                  href={`?juego=${game.slug}`}
                  className={styles["entry-page__game-link"]}
                >
                  {t("Ver su modelo en este juego ↑")}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    );
  };
  const appearancesBody = byOrigin((_category, at) => renderAppearances(at));
  const relatedBody = relatedEntries.length > 0 && (
    <ul className={styles["entry-page__related"]}>
      {relatedEntries.map(({ label, entry: related }) => (
        <li key={`${label}-${related.id}`}>
          <span className={styles["entry-page__related-label"]}>
            {t(label)}:
          </span>{" "}
          <Link
            href={`/fichas/${related.slug}`}
            className={styles["entry-page__related-link"]}
          >
            {t(related.name)}
          </Link>
        </li>
      ))}
    </ul>
  );

  const sourcesBody = (
    <ul className={styles["entry-page__sources"]}>
      {entry.sources.map((source) => (
        <li key={source.url}>
          <a href={source.url} className={styles["entry-page__source-link"]}>
            {t(source.title)}
          </a>
          {/* Decisión de Manuel: lo que viene de foros y comunidades se distingue a simple vista */}
          {source.kind === "community" && (
            <span className={styles["entry-page__source-kind"]}>
              {" "}
              {t("(comunidad)")}
            </span>
          )}
        </li>
      ))}
    </ul>
  );

  // Créditos de las imágenes de la ficha (en la cabecera con mundo no hay pie de foto)
  const imageCredits = [
    ...new Map(
      gameAppearances
        .flatMap(({ appearance }) => [
          appearance.images?.original,
          appearance.images?.hd,
        ])
        .filter((image) => image !== undefined)
        .map((image) => [image.src, image] as const),
    ).values(),
  ];
  const worldSourcesBody = (
    <>
      {sourcesBody}
      {imageCredits.length > 0 && (
        <>
          <h3 className={styles["entry-page__subsection-title"]}>
            {t("Imágenes")}
          </h3>
          <ul className={styles["entry-page__sources"]}>
            {imageCredits.map((image) => (
              <li key={image.src}>
                <a
                  href={image.source.url}
                  className={styles["entry-page__source-link"]}
                >
                  {t(image.source.title)}
                </a>
                {image.credit && ` · ${t(image.credit)}`}
                {image.license && ` · ${t(image.license)}`}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );

  // Niveles de un capítulo: una fila por archivo de mapa; la fila entera es el enlace
  const levelsBody = levels.length > 0 && (
    <ol className={styles["entry-page__levels"]}>
      {levels.map((level) => (
        <li key={level.mapFile} className={styles["entry-page__level"]}>
          <span
            className={styles["entry-page__level-number"]}
            aria-hidden="true"
          >
            {String(level.order).padStart(2, "0")}
          </span>
          {level.images[0] && (
            <Image
              src={level.images[0].src}
              alt=""
              width={level.images[0].width}
              height={level.images[0].height}
              sizes="(min-width: 40rem) 16rem, 90vw"
              className={styles["entry-page__level-photo"]}
            />
          )}
          <div className={styles["entry-page__level-body"]}>
            <Link
              href={`/fichas/${entry.slug}/${level.mapFile}`}
              className={styles["entry-page__level-link"]}
            >
              {level.detail?.name
                ? t(level.detail.name)
                : t("Nivel {n}", { n: level.order })}
            </Link>
            <span className={styles["entry-page__level-file"]}>
              {level.mapFile}
            </span>
            {level.detail && (
              <p className={styles["entry-page__level-summary"]}>
                {t(level.detail.summary)}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );

  // Primero la munición propia del arma; después, la de otra que también sirve
  const ammo = [
    ...(weaponAmmo[entry.id] ?? []).map((key) => ({ key, also: false })),
    ...(weaponAmmoAlso[entry.id] ?? []).map((key) => ({ key, also: true })),
  ].map(({ key, also }) => ({ ...ammoBoxes[key], also }));
  const ammoBody = (
    <ul className={styles["entry-page__ammo"]}>
      {ammo.map(({ name, image, also }) => (
        <li key={image.src} className={styles["entry-page__ammo-box"]}>
          <Image
            src={image.src}
            alt={t(image.alt)}
            width={image.width}
            height={image.height}
            sizes="14rem"
            className={styles["entry-page__ammo-image"]}
          />
          <span>
            {t(name)}
            {also && (
              <small className={styles["entry-page__ammo-note"]}>
                {t("También sirve")}
              </small>
            )}
          </span>
        </li>
      ))}
    </ul>
  );

  const galleryBody = (gallery: GalleryShot[]) => (
    <ul className={styles["entry-page__gallery"]}>
      {gallery.map(({ image, caption }) => (
        <li key={image.src}>
          <figure>
            <Image
              src={image.src}
              alt={t(image.alt)}
              width={image.width}
              height={image.height}
              sizes="(min-width: 60rem) 24rem, 100vw"
              className={styles["entry-page__gallery-image"]}
            />
            <figcaption className={styles["entry-page__gallery-caption"]}>
              {t(caption)}
              <small className={styles["entry-page__ammo-note"]}>
                {t(image.credit ?? "")} · {t(image.license ?? "")}
              </small>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
  const meet = meetTheTeam[entry.id];

  // Secciones del expediente, todas a la vista: lo que la ficha sabe está en la página, no tras botones
  // Las viñetas y portadas de cómic no son el juego: van en «En los cómics»
  const sections = (all: GalleryShot[]): ExpedienteSection[] => {
    const gallery = all.filter((shot) => !shot.comic);
    const panels = all.filter((shot) => shot.comic);
    return [
      ...(levelsBody
        ? [
            {
              id: "niveles",
              label: t("Niveles del capítulo"),
              count: levels.length,
              content: levelsBody,
            },
          ]
        : []),
      ...(ammo.length > 0
        ? [{ id: "municion", label: t("Munición"), content: ammoBody }]
        : []),
      ...(meet
        ? [
            {
              id: "video",
              label: t("Vídeo"),
              content: <VideoList youtube={[meet]} />,
            },
          ]
        : []),
      ...(gallery.length > 0
        ? [
            {
              id: "en-el-juego",
              label: t("En el juego"),
              content: galleryBody(gallery),
            },
          ]
        : []),
      ...(plainFacts.length > 0 || difficulty
        ? [{ id: "datos", label: t("Datos"), content: factsBody }]
        : []),
      ...(comicsBody || panels.length > 0
        ? [
            {
              id: "comics",
              label: t("En los cómics"),
              content: (
                <>
                  {comicsBody}
                  {panels.length > 0 && galleryBody(panels)}
                </>
              ),
            },
          ]
        : []),
      ...(notesBody
        ? [
            {
              id: "desarrollo",
              label: t("Desarrollo y curiosidades"),
              count: entry.notes?.length,
              content: notesBody,
            },
          ]
        : []),
      {
        id: "apariciones",
        label: t("Aparece en"),
        count: gameAppearances.length,
        content: appearancesBody,
      },
      ...(relatedBody
        ? [
            {
              id: "relacionado",
              label: t("Relacionado"),
              count: relatedEntries.length,
              content: relatedBody,
            },
          ]
        : []),
      {
        id: "fuentes",
        label: t("Fuentes"),
        count: entry.sources.length,
        content: worldSourcesBody,
      },
    ];
  };

  // Imagen de la cabecera; si el personaje tiene color por equipo, con el cambio RED/BLU
  const heroMedia = (
    appearance: EntryAppearance,
    gameId: string,
    props: { start3d?: boolean; hideCredit?: boolean },
  ) => {
    const teamImages = appearance.images?.teams;
    const media = (shown: EntryAppearance) => (
      <EntryMedia appearance={shown} entryName={entry.name} hero {...props} />
    );
    const variants = appearance.images?.variants;
    if (variants) {
      return (
        <ModelSwitch
          models={variants.map((image) => (
            <div key={image.src}>
              {media({ ...appearance, images: { original: image } })}
            </div>
          ))}
        />
      );
    }
    if (!teamImages) return media(appearance);

    const teams = getSelectableTeams(gameId);

    return (
      <TeamSkinSwitch
        teams={teams}
        variants={Object.fromEntries(
          teams.map((team) => {
            const image = teamImages[team.id];
            return [
              team.id,
              media(
                image
                  ? { ...appearance, images: { original: image } }
                  : appearance,
              ),
            ];
          }),
        )}
      />
    );
  };

  // Cabecera: en un juego de Half-Life, el mundo del juego con el visor 3D protagonista y las capas alrededor;
  // en el resto, la cabecera de siempre
  const renderHero = (category: EntryCategory, at?: Origin) => {
    const look = worldLookOf(at);
    const breadcrumb = renderBreadcrumb(category, at);
    // Un arma con selector no cabe en la columna de la cabecera: su visor va debajo, a todo el ancho
    const own = look && at ? at : heroOf(at);
    const bench = own && hasWorkbench(own.appearance) ? own : undefined;
    const workbench = bench && (
      <div className={styles["entry-page__bench"]}>
        {heroMedia(bench.appearance, bench.game.id, {
          // Como en la cabecera: los créditos van en «Fuentes»
          hideCredit: true,
        })}
      </div>
    );

    if (!look || !at) {
      // La imagen es la del juego desde el que se llega; si no tiene, la del primero
      const shown = heroOf(at);

      return (
        <>
          <EntryHero
            name={t(entry.name)}
            summary={t(entry.summary)}
            sectionName={section && t(section.name)}
            sectionId={section?.id}
            backdrop={heroImage?.src}
            gameIcon={first ? dossierArt[first.game.id]?.icons[0] : undefined}
            specs={[
              { label: t("Registro"), value: entry.id },
              ...translateDeep(t, facts),
            ]}
            breadcrumb={breadcrumb}
            media={
              !bench && shown?.appearance.images
                ? heroMedia(shown.appearance, shown.game.id, {})
                : undefined
            }
          />
          {workbench}
        </>
      );
    }

    const gameIcon = dossierArt[at.game.id]?.icons[0];

    return (
      <>
        <WorldHero
          game={at.game}
          look={look}
          compact
          short={Boolean(bench)}
          title={t(entry.name)}
          summary={t(entry.summary)}
          label={t(
            getGameSectionById(category, at.game.id)?.name ?? look.label,
          )}
          // Los datos clave de la ficha (ranura, munición, afiliación…) se ven desde el primer momento
          specs={[
            { label: t("Registro"), value: entry.id },
            ...translateDeep(t, facts),
          ]}
          breadcrumb={breadcrumb}
          aside={
            bench ? undefined : (
              <EntryStage
                category={category}
                variant={look.variant}
                plaque={t(
                  (bannerVoices[look.variant] ?? defaultBannerVoice).sections[
                    category
                  ]?.sign ?? defaultBannerVoice.sections[category].sign,
                )}
              >
                {at.appearance.images ? (
                  heroMedia(at.appearance, at.game.id, {
                    start3d: true,
                    hideCredit: true,
                  })
                ) : (category === "characters" ||
                    category === "modes" ||
                    category === "teams") &&
                  gameIcon ? (
                  <div
                    className={stageStyles["entry-stage__icon"]}
                    style={{
                      maskImage: `url(${gameIcon.src})`,
                      WebkitMaskImage: `url(${gameIcon.src})`,
                    }}
                    aria-hidden="true"
                  />
                ) : (
                  // El icono del juego es el protagonista del juego, no de un arma o una criatura (sí vale para personajes, modos y equipos)
                  <p className={stageStyles["entry-stage__empty"]}>
                    {t("Sin imagen todavía")}
                  </p>
                )}
              </EntryStage>
            )
          }
        />
        {workbench}
      </>
    );
  };

  // Toda la página va dentro del tema del juego de origen: el layout solo conoce el primer juego de la ficha.
  // Debajo de la cabecera, el expediente con todas las secciones a la vista y, después, las fichas vecinas
  // La ficha de un equipo es su página: sus clases y personajes van los primeros
  const teamId = getTeamIdOfEntry(entry.id);
  const sectionsFor = (at?: Origin): ExpedienteSection[] => {
    const own = sections(at ? getEntryGallery(entry.id, at.game.id) : []);
    // Mercenarios, infectados y enemigos se ven moverse con sus animaciones del juego
    const actions = at && getActions(entry.id, at.game.id);
    if (actions)
      own.unshift({
        id: "en-accion",
        label: t("En acción"),
        content: <ActionViewer {...actions} name={t(entry.name)} />,
      });
    if (!teamId || !at) return own;

    const members = getTeamRoster(at.game.id, teamId);
    if (members.length === 0) return own;

    return [
      {
        id: "miembros",
        label: t("Clases y personajes"),
        count: members.length,
        content: <TeamRoster items={members} teamId={teamId} game={at.game} />,
      },
      ...own,
    ];
  };

  const renderPage = (category: EntryCategory, at?: Origin) => (
    <GameTheme gameId={at?.game.id}>
      <main className={styles["entry-page"]}>
        {renderHero(category, at)}

        <div className={styles["entry-page__content"]}>
          {entry.category === "gloves" && <GloveInventory />}
          {entry.category === "cosmetics" && <CosmeticsInventory />}
          {entry.category === "taunts" && <TauntsInventory />}

          <EntryExpediente
            sections={sectionsFor(at)}
            variant={worldLookOf(at)?.variant}
          />

          {renderMore(category, at)}
        </div>
      </main>
    </GameTheme>
  );

  return byOrigin(renderPage);
}
