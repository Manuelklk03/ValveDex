import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { universeArt, officialLogos } from "@/data/universe-art";
import { getUniverseOverview } from "@/features/universes/get-universe-overview";
import { getUniverses } from "@/features/universes/get-universes";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Universos",
  description: "Todas las sagas de Valve y los juegos que las forman.",
};

// Lista de sagas para quien prefiere no usar el mapa 3D (o no puede: móvil flojo, lector de pantalla). El mapa vive en la
// portada. Cada saga lleva sus cifras, la composición de su catálogo y una línea de tiempo con cada juego
export default function UniversesPage() {
  const universes = getUniverses();
  const available = universes.filter((u) => u.status === "available");

  return (
    <main className={styles["universes-page"]}>
      <header className={styles["universes-page__header"]}>
        <p className={styles["universes-page__eyebrow"]}>
          Archivo de Valve · {available.length} de {universes.length} sagas
          abiertas
        </p>
        <h1 className={styles["universes-page__title"]}>Universos de Valve</h1>
        <p className={styles["universes-page__intro"]}>
          Cada saga es un mundo con sus juegos, personajes y mapas. Entra en una
          desde la lista o míralas todas en el mapa.
        </p>
        <Link
          href="/?universo=mapa"
          className={styles["universes-page__map-link"]}
        >
          Ver el mapa de universos
          <span aria-hidden="true"> →</span>
        </Link>
        <nav
          aria-label="Ir a una saga"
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
                  {universe.name}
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
                    Saga {String(universeIndex + 1).padStart(2, "0")}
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
                      className={
                        logo
                          ? styles["universes-page__name--logo"]
                          : styles["universes-page__name"]
                      }
                    >
                      {logo ? (
                        <span
                          className={styles["universes-page__logo"]}
                          style={
                            {
                              "--logo-width": `${logo.listWidth}rem`,
                              ...(logo.plate && !logo.lightSrc
                                ? { "--plate": logo.plate }
                                : {}),
                            } as CSSProperties
                          }
                        >
                          <Image
                            src={logo.lightSrc ?? logo.src}
                            alt={universe.name}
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
                        universe.name
                      )}
                    </h2>
                    <p className={styles["universes-page__summary"]}>
                      {universe.description}
                    </p>
                  </div>
                </div>

                {overview ? (
                  <>
                    <dl className={styles["universes-page__stats"]}>
                      <div className={styles["universes-page__stat"]}>
                        <dt>Juegos</dt>
                        <dd>{overview.games.length}</dd>
                      </div>
                      <div className={styles["universes-page__stat"]}>
                        <dt>Fichas</dt>
                        <dd>{overview.entryCount}</dd>
                      </div>
                      <div className={styles["universes-page__stat"]}>
                        <dt>Años</dt>
                        <dd>
                          {overview.firstYear === overview.lastYear
                            ? overview.firstYear
                            : `${overview.firstYear}–${overview.lastYear}`}
                        </dd>
                      </div>
                    </dl>

                    <ul
                      className={styles["universes-page__categories"]}
                      aria-label={`Contenido de ${universe.name}`}
                    >
                      {overview.categories.map((category) => (
                        <li
                          key={category.label}
                          className={styles["universes-page__category"]}
                        >
                          <Link
                            href={`/explorar?categoria=${category.category}&universo=${universe.id}`}
                            className={styles["universes-page__category-link"]}
                            aria-label={`${category.value} ${category.label} de ${universe.name}`}
                          >
                            <strong>{category.value}</strong> {category.label}
                          </Link>
                        </li>
                      ))}
                    </ul>

                    <ol
                      className={styles["universes-page__games"]}
                      aria-label={`Juegos de ${universe.name} por año`}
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
                              {game.name}
                            </span>
                            <span className={styles["universes-page__count"]}>
                              {game.entryCount}{" "}
                              {game.entryCount === 1 ? "ficha" : "fichas"}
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
                        Entrar en {universe.name}
                      </Link>
                      <Link
                        href={`/?universo=${universe.slug}`}
                        className={styles["universes-page__on-map"]}
                      >
                        Ver en el mapa
                      </Link>
                    </p>
                  </>
                ) : (
                  <p className={styles["universes-page__soon"]}>Próximamente</p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
