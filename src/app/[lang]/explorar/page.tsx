import { Suspense } from "react";
import type { Metadata } from "next";
import { isEntryCategory } from "@/domain/entry";
import { EntryRow } from "@/features/catalog/components/entry-row";
import {
  compareTranslated,
  getEntriesByCategory,
} from "@/features/catalog/get-entries";
import { getGameSections } from "@/features/games/get-game-sections";
import { ExploreBrowser } from "@/features/catalog/components/explore-browser";
import { getExploreItems } from "@/features/catalog/explore-items";
import { getUniverses } from "@/features/universes/get-universes";
import styles from "./page.module.css";
import { getT, localize } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Explorar"),
    description: t("Todas las fichas de ValveDex agrupadas por categoría."),
  };
}

// Cada fila enseña solo las primeras: con todas, la página pesaba más de 350 KB de HTML; el resto, en «Ver todo»
const ROW_LIMIT = 20;

export default async function ExplorePage() {
  const t = await getT();
  const rows = getGameSections().flatMap((section) => {
    if (!isEntryCategory(section.id)) {
      return [];
    }

    const entries = getEntriesByCategory(section.id).sort(compareTranslated(t));

    return entries.length > 0 ? [{ section, entries }] : [];
  });
  const entryCount = rows.reduce((total, row) => total + row.entries.length, 0);

  const rowsView = (
    <>
      {/* Índice del archivo: salta a cada fila, con el color de su sector */}
      <nav
        aria-label={t("Categorías")}
        className={styles["explore-page__index"]}
      >
        <ul className={styles["explore-page__index-list"]}>
          {rows.map(({ section, entries }) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={`${styles["explore-page__index-link"]} ${styles[`explore-page__index-link--${section.id}`]}`}
              >
                {t(section.name)}
                <span className={styles["explore-page__index-count"]}>
                  {entries.length}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles["explore-page__rows"]}>
        {rows.map(({ section, entries }, index) => (
          <EntryRow
            key={section.id}
            id={section.id}
            index={index + 1}
            title={t(section.name)}
            href={`/explorar/${section.slug}`}
            entries={entries.slice(0, ROW_LIMIT)}
            total={entries.length}
          />
        ))}
      </div>
    </>
  );

  return (
    <main className={styles["explore-page"]}>
      <header className={styles["explore-page__header"]}>
        <p className={styles["explore-page__eyebrow"]}>
          {t("{n} fichas · {categories} categorías", {
            n: entryCount,
            categories: rows.length,
          })}
        </p>
        <h1 className={styles["explore-page__title"]}>{t("Explorar")}</h1>
        <p className={styles["explore-page__intro"]}>
          {t(
            "Todas las fichas de ValveDex, de todos los juegos, agrupadas por categoría.",
          )}
        </p>
      </header>

      <Suspense fallback={rowsView}>
        <ExploreBrowser
          items={await localize(getExploreItems())}
          categories={rows.map(({ section }) => ({
            id: section.id,
            name: t(section.name),
          }))}
          universes={getUniverses()
            .filter((universe) => universe.status === "available")
            .map((universe) => ({ id: universe.id, name: t(universe.name) }))}
        >
          {rowsView}
        </ExploreBrowser>
      </Suspense>
    </main>
  );
}
