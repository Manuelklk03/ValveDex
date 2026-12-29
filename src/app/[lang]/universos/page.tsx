import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/ui/link";
import { universeArt, officialLogos } from "@/data/universe-art";
import { getUniverseOverview } from "@/features/universes/get-universe-overview";
import { getUniverses } from "@/features/universes/get-universes";
import styles from "./page.module.css";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Universos"),
    description: t("Todas las sagas de Valve y los juegos que las forman."),
  };
}

// Lista de sagas para quien prefiere no usar el archivero 3D (o no puede: móvil flojo, lector de pantalla). El archivero vive en la
// portada. Cada saga lleva sus cifras, la composición de su catálogo y una línea de tiempo con cada juego
export default async function UniversesPage() {
  const t = await getT();
  const universes = getUniverses();
  const available = universes.filter((u) => u.status === "available");

  return (
    <main className={styles["universes-page"]}>
      <header className={styles["universes-page__header"]}>
        <p className={styles["universes-page__eyebrow"]}>
          {t("Archivo de Valve · {open} de {total} sagas abiertas", {
            open: available.length,
            total: universes.length,
          })}
        </p>
        <h1 className={styles["universes-page__title"]}>
          {t("Universos de Valve")}
        </h1>
        <p className={styles["universes-page__intro"]}>
          {t(
            "Cada saga es un mundo con sus juegos, personajes y mapas. Entra en una desde la lista o míralas todas en el archivero.",
          )}
        </p>
        <Link
          href="/?universo=archivo"
          className={styles["universes-page__map-link"]}
        >
          {t("Abrir el archivero")}
          <span aria-hidden="true"> →</span>
        </Link>
        <nav
          aria-label={t("Ir a una saga")}
          className={styles["universes-page__index"]}
        >
          <ol className={styles["universes-page__index-list"]}>
            {universes.map((universe, index) => (
              <li key={universe.id}>
                <a
                  href={`#saga-${universe.slug}`}
                  className={styles["universes-page__index-link"]}
                  style={
                    {
                      "--saga": universeArt[universe.id]?.accent ?? "#8a8f98",
                    } as CSSProperties
                  }
                >
                  <span aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>{" "}
                  {t(universe.name)}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      <div className={styles["universes-page__stage"]}>
        <ul className={styles["universes-page__list"]}>
          {universes.map((universe, universeIndex) => {
            const logo = officialLogos[universe.id];
            const art = universeArt[universe.id];
            const open = universe.status === "available";
            const overview = open ? getUniverseOverview(universe) : undefined;
            const backdrop = art?.backdrop
              ? { src: art.backdrop }
              : overview?.thumbnail;

            return (
              <li
                key={universe.id}
                id={`saga-${universe.slug}`}
                data-saga={universe.id}
                data-saga-sound={universe.slug}
                className={`${styles["universes-page__card"]} ${open ? "" : styles["universes-page__card--soon"]}`}
                style={
                  {
                    "--saga": art?.accent ?? "#8a8f98",
                  } as CSSProperties
                }
              >
                {backdrop && (
                  <div
                    className={styles["universes-page__backdrop"]}
                    aria-hidden="true"
                  >
                    <Image
                      src={backdrop.src}
                      alt=""
                      fill
                      sizes="(min-width: 64rem) 70vw, 100vw"
                      className={styles["universes-page__backdrop-image"]}
                    />
                  </div>
                )}

                <div className={styles["universes-page__head"]}>
                  <p className={styles["universes-page__code"]}>
                    {t("Saga")} {String(universeIndex + 1).padStart(2, "0")}
                    {overview && (
                      <>
                        {" · "}
                        {overview.firstYear === overview.lastYear
                          ? overview.firstYear
                          : `${overview.firstYear}–${overview.lastYear}`}
                      </>
                    )}
                  </p>
                  <div className={styles["universes-page__intro-block"]}>
                    {/* El logotipo ya dice el nombre de la saga: hace de título y no se repite en texto */}
                    <h2
                      className={`${styles["universes-page__name"]} ${logo ? styles["universes-page__name--logo"] : ""}`}
                    >
                      {logo ? (
                        <span
                          className={styles["universes-page__logo"]}
                          style={
                            {
                              "--logo-width": `${logo.listWidth}rem`,
                            } as CSSProperties
                          }
                        >
                          <Image
                            src={logo.lightSrc ?? logo.src}
                            alt={t(universe.name)}
                            width={640}
                            height={Math.round(640 * logo.aspect)}
                            className={
                              logo.original
                                ? undefined
                                : styles["universes-page__logo-silhouette"]
                            }
                          />
                        </span>
                      ) : (
                        t(universe.name)
                      )}
                    </h2>
                    <p className={styles["universes-page__summary"]}>
                      {t(universe.description)}
                    </p>
                  </div>
                </div>

                {overview ? (
                  <>
                    <dl className={styles["universes-page__stats"]}>
                      <div className={styles["universes-page__stat"]}>
                        <dt>{t("Juegos")}</dt>
                        <dd>{overview.games.length}</dd>
                      </div>
                      <div className={styles["universes-page__stat"]}>
                        <dt>{t("Fichas")}</dt>
                        <dd>{overview.entryCount}</dd>
                      </div>
                      <div className={styles["universes-page__stat"]}>
                        <dt>{t("Años")}</dt>
                        <dd>
                          {overview.firstYear === overview.lastYear
                            ? overview.firstYear
                            : `${overview.firstYear}–${overview.lastYear}`}
                        </dd>
                      </div>
                    </dl>

                    <ul
                      className={styles["universes-page__categories"]}
                      aria-label={t("Contenido de {name}", {
                        name: t(universe.name),
                      })}
                    >
                      {overview.categories.map((category) => (
                        <li
                          key={category.label}
                          className={styles["universes-page__category"]}
                        >
                          <Link
                            href={`/explorar?categoria=${category.category}&universo=${universe.id}`}
                            prefetch={false}
                            className={styles["universes-page__category-link"]}
                            aria-label={t("{n} {category} de {name}", {
                              n: category.value,
                              category: t(category.label),
                              name: t(universe.name),
                            })}
                          >
                            <strong>{category.value}</strong>{" "}
                            {t(category.label)}
                          </Link>
                        </li>
                      ))}
                    </ul>

                    <ol
                      className={styles["universes-page__games"]}
                      aria-label={t("Juegos de {name} por año", {
                        name: t(universe.name),
                      })}
                    >
                      {overview.games.map((game) => (
                        <li
                          key={game.id}
                          className={styles["universes-page__game"]}
                        >
                          <Link
                            href={`/universos/${universe.slug}/${game.slug}`}
                            className={`${styles["universes-page__game-link"]} ${game.cover ? "" : styles["universes-page__game-link--plate"]}`}
                          >
                            <span
                              className={styles["universes-page__game-thumb"]}
                              aria-hidden="true"
                            >
                              {!game.cover && (
                                <span
                                  className={
                                    styles["universes-page__game-plate"]
                                  }
                                >
                                  {game.year}
                                </span>
                              )}
                              {game.cover && (
                                <Image
                                  src={game.cover.src}
                                  alt=""
                                  fill
                                  sizes="10rem"
                                  className={
                                    styles["universes-page__game-image"]
                                  }
                                />
                              )}
                            </span>
                            <span className={styles["universes-page__year"]}>
                              {game.year}
                            </span>
                            <span
                              className={styles["universes-page__game-name"]}
                            >
                              {t(game.name)}
                            </span>
                            <span className={styles["universes-page__count"]}>
                              {t(
                                game.entryCount === 1
                                  ? "{n} ficha"
                                  : "{n} fichas",
                                { n: game.entryCount },
                              )}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ol>

                    <p className={styles["universes-page__actions"]}>
                      <Link
                        href={`/universos/${universe.slug}`}
                        className={styles["universes-page__enter"]}
                      >
                        {t("Entrar en {name}", { name: t(universe.name) })}
                      </Link>
                      <Link
                        href={`/?universo=${universe.slug}`}
                        className={styles["universes-page__on-map"]}
                      >
                        {t("Ver en el archivero")}
                      </Link>
                    </p>
                  </>
                ) : (
                  <p className={styles["universes-page__soon"]}>
                    {t("Próximamente")}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
