import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/ui/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DossierHeader } from "@/components/ui/dossier-header";
import { EntryCard } from "@/features/catalog/components/entry-card";
import {
  getLevelEntries,
  getLevelPage,
  getLevelPaths,
} from "@/features/catalog/get-levels";
import { getGameSectionById } from "@/features/games/get-game-sections";
import {
  getGameById,
  getUniverseById,
} from "@/features/universes/get-universes";
import styles from "./level-page.module.css";
import { getT } from "@/lib/i18n/server";

// Next 16.4 avisa en desarrollo de que `params` se lee fuera de Suspense; la página se genera entera
// en el build, así que se excluye de la validación de navegación instantánea
export const instant = false;

export function generateStaticParams() {
  return getLevelPaths();
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/fichas/[entrySlug]/[levelSlug]">): Promise<Metadata> {
  const { entrySlug, levelSlug } = await params;
  const page = getLevelPage(entrySlug, levelSlug);

  const t = await getT();

  if (!page) return { title: t("Nivel no encontrado") };

  const title = page.level.detail?.name
    ? t(page.level.detail.name)
    : t("Nivel {n}", { n: page.level.order });

  return {
    title: `${title} · ${t(page.chapter.name)}`,
    description: t(page.level.detail?.summary ?? page.chapter.summary),
  };
}

export default async function LevelPage({
  params,
}: PageProps<"/[lang]/fichas/[entrySlug]/[levelSlug]">) {
  const { entrySlug, levelSlug } = await params;
  const page = getLevelPage(entrySlug, levelSlug);

  if (!page) notFound();

  const { chapter, level, previous, next } = page;
  const detail = level.detail;
  const t = await getT();
  const levelTitle = (item: typeof level) =>
    item.detail?.name ? t(item.detail.name) : t("Nivel {n}", { n: item.order });
  const { characters, weapons, enemies } = getLevelEntries(level);
  const groups = [
    { id: "characters", title: "Personajes que aparecen", entries: characters },
    { id: "weapons", title: "Armas que se encuentran", entries: weapons },
    { id: "enemies", title: "Enemigos que aparecen", entries: enemies },
  ].filter((group) => group.entries.length > 0);
  // Sin ficha escrita, el resumen dice al menos quién y qué coloca el mapa
  const placed = level.fromGameFiles
    ? [...characters, ...enemies, ...weapons].map((entry) => t(entry.name))
    : [];

  const game = getGameById(chapter.appearances[0]?.gameId ?? "");
  const universe = game ? getUniverseById(game.universeId) : undefined;
  const section = getGameSectionById("maps");
  const gamePath =
    game && universe ? `/universos/${universe.slug}/${game.slug}` : undefined;
  const chapterPath = `/fichas/${chapter.slug}`;
  const visibleParagraphs = detail?.paragraphs?.filter((p) => !p.spoiler) ?? [];
  const spoilerParagraphs = detail?.paragraphs?.filter((p) => p.spoiler) ?? [];

  return (
    <main className={styles["level-page"]}>
      <Breadcrumb
        items={[
          { label: "Universos", href: "/universos" },
          ...(universe && game && gamePath
            ? [
                { label: universe.name, href: `/universos/${universe.slug}` },
                { label: game.name, href: gamePath },
              ]
            : []),
          ...(section && gamePath
            ? [{ label: section.name, href: `${gamePath}/${section.slug}` }]
            : []),
          { label: chapter.name, href: chapterPath },
          { label: levelTitle(level) },
        ]}
      />

      <DossierHeader
        title={levelTitle(level)}
        summary={
          detail?.summary
            ? t(detail.summary)
            : t(
                placed.length > 0
                  ? "Nivel {n} de {total} del capítulo «{chapter}». Según el archivo del mapa, aquí aparecen: {names}."
                  : "Nivel {n} de {total} del capítulo «{chapter}». Todavía no tiene ficha detallada.",
                {
                  n: level.order,
                  total: level.total,
                  chapter: t(chapter.name),
                  names: placed.join(", "),
                },
              )
        }
        specs={[
          { label: t("Archivo de mapa"), value: level.mapFile },
          { label: t("Capítulo"), value: t(chapter.name) },
          {
            label: t("Nivel"),
            value: t("{n} de {total}", { n: level.order, total: level.total }),
          },
          ...(game ? [{ label: t("Juego"), value: t(game.name) }] : []),
        ]}
      />

      {(visibleParagraphs.length > 0 || spoilerParagraphs.length > 0) && (
        <section
          className={styles["level-page__section"]}
          aria-labelledby="level-description-title"
        >
          <h2
            id="level-description-title"
            className={styles["level-page__section-title"]}
          >
            {t("Qué se hace en el nivel")}
          </h2>
          <div className={styles["level-page__text"]}>
            {visibleParagraphs.map((paragraph) => (
              <p key={paragraph.text}>{t(paragraph.text)}</p>
            ))}
          </div>
          {spoilerParagraphs.length > 0 && (
            <details className={styles["level-page__spoiler"]}>
              <summary className={styles["level-page__spoiler-summary"]}>
                {t("Mostrar detalles que revelan la historia")}
              </summary>
              <div className={styles["level-page__text"]}>
                {spoilerParagraphs.map((paragraph) => (
                  <p key={paragraph.text}>{t(paragraph.text)}</p>
                ))}
              </div>
            </details>
          )}
        </section>
      )}

      <section
        className={styles["level-page__section"]}
        aria-labelledby="level-images-title"
      >
        <h2
          id="level-images-title"
          className={styles["level-page__section-title"]}
        >
          {t("Fotos del nivel")}
        </h2>
        {detail?.images && detail.images.length > 0 ? (
          <ul className={styles["level-page__images"]}>
            {detail.images.map((image) => (
              <li key={image.src} className={styles["level-page__figure"]}>
                <Image
                  src={image.src}
                  alt={t(image.alt)}
                  width={image.width}
                  height={image.height}
                  className={styles["level-page__image"]}
                />
                <p className={styles["level-page__credit"]}>
                  {t("Imagen:")}{" "}
                  <a
                    href={image.source.url}
                    className={styles["level-page__source-link"]}
                  >
                    {t(image.source.title)}
                  </a>
                  {image.credit && ` · ${t(image.credit)}`}
                  {image.license && ` · ${t(image.license)}`}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles["level-page__empty"]}>
            {t("Todavía no hay fotos de este nivel.")}
          </p>
        )}
      </section>

      {groups.map((group) => (
        <section
          key={group.id}
          className={styles["level-page__section"]}
          aria-labelledby={`level-${group.id}-title`}
        >
          <h2
            id={`level-${group.id}-title`}
            className={styles["level-page__section-title"]}
          >
            {t(group.title)}
          </h2>
          <ul className={styles["level-page__cards"]}>
            {group.entries.map((entry) => (
              <li key={entry.id}>
                <EntryCard entry={entry} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {level.fromGameFiles && (
        <p className={styles["level-page__note"]}>
          {t(
            "Algunas de estas fichas se han leído de la lista de entidades del archivo del mapa ({file}.bsp) del juego. Pueden faltar los personajes, enemigos y armas que se crean por script o que todavía no tienen ficha.",
            { file: level.mapFile },
          )}
        </p>
      )}

      {detail && (
        <section
          className={styles["level-page__section"]}
          aria-labelledby="level-sources-title"
        >
          <h2
            id="level-sources-title"
            className={styles["level-page__section-title"]}
          >
            {t("Fuentes")}
          </h2>
          <ul className={styles["level-page__sources"]}>
            {detail.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  className={styles["level-page__source-link"]}
                >
                  {t(source.title)}
                </a>
                {source.kind === "community" && (
                  <span className={styles["level-page__source-kind"]}>
                    {" "}
                    {t("(comunidad)")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav
        className={styles["level-page__pager"]}
        aria-label={t("Niveles del capítulo")}
      >
        {previous ? (
          <Link
            href={`${chapterPath}/${previous.mapFile}`}
            className={styles["level-page__pager-link"]}
          >
            <span className={styles["level-page__pager-label"]}>
              {t("Anterior")}
            </span>
            {levelTitle(previous)}
          </Link>
        ) : (
          <span />
        )}
        <Link href={chapterPath} className={styles["level-page__pager-link"]}>
          <span className={styles["level-page__pager-label"]}>
            {t("Capítulo")}
          </span>
          {t(chapter.name)}
        </Link>
        {next ? (
          <Link
            href={`${chapterPath}/${next.mapFile}`}
            className={styles["level-page__pager-link"]}
          >
            <span className={styles["level-page__pager-label"]}>
              {t("Siguiente")}
            </span>
            {levelTitle(next)}
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}
