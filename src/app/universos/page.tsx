import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { universeArt, lineIcons } from "@/data/universe-art";
import {
  getUniverses,
  getOfficialGamesByUniverse,
} from "@/features/universes/get-universes";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Universos",
  description: "Todas las sagas de Valve y los juegos que las forman.",
};

// Lista de sagas para quien prefiere no usar el mapa 3D (o no puede: móvil flojo, lector de pantalla). El mapa vive en la portada
export default function UniversesPage() {
  const universes = getUniverses();
  const available = universes.filter((u) => u.status === "available");

  return (
    <main className={styles["universes-page"]}>
      <header className={styles["universes-page__header"]}>
        <p className={styles["universes-page__eyebrow"]}>
          {available.length} de {universes.length} sagas abiertas
        </p>
        <h1 className={styles["universes-page__title"]}>Universos</h1>
        <p className={styles["universes-page__intro"]}>
          Cada saga de Valve es un mundo con sus juegos, personajes y mapas.
          Entra en una desde la lista o míralas todas en el mapa.
        </p>
        <Link
          href="/?universo=half-life"
          className={styles["universes-page__map-link"]}
        >
          Ver el mapa de universos
          <span aria-hidden="true"> →</span>
        </Link>
      </header>

      <ul className={styles["universes-page__list"]}>
        {universes.map((universe) => {
          const emblem =
            lineIcons[`emblem-${universe.id}` as keyof typeof lineIcons];
          const art = universeArt[universe.id];
          const games = getOfficialGamesByUniverse(universe.id);
          const open = universe.status === "available";

          return (
            <li
              key={universe.id}
              className={`${styles["universes-page__card"]} ${open ? "" : styles["universes-page__card--soon"]}`}
              style={
                {
                  "--saga": art?.accent ?? "#8a8f98",
                  "--emblem": emblem ? `url(${emblem.src})` : "none",
                } as CSSProperties
              }
            >
              <span
                className={styles["universes-page__emblem"]}
                aria-hidden="true"
              />
              <div className={styles["universes-page__body"]}>
                <h2 className={styles["universes-page__name"]}>
                  {universe.name}
                </h2>
                <p className={styles["universes-page__summary"]}>
                  {universe.description.split(/(?<=\.)\s/)[0]}
                </p>
                {open ? (
                  <>
                    <p className={styles["universes-page__games"]}>
                      {games.map((game) => game.name).join(" · ")}
                    </p>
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
                  <p className={styles["universes-page__games"]}>
                    Próximamente
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
