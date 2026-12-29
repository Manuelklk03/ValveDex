import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { notFound } from "next/navigation";
import { isEntryCategory } from "@/domain/entry";
import { EntryCard } from "@/features/catalog/components/entry-card";
import {
  compareTranslated,
  getEntriesByCategory,
} from "@/features/catalog/get-entries";
import {
  getGameSectionBySlug,
  getGameSections,
} from "@/features/games/get-game-sections";
import styles from "./page.module.css";
import { getT } from "@/lib/i18n/server";

// Next 16.4 avisa en desarrollo de que `params` se lee fuera de Suspense; la página se genera entera
// en el build, así que se excluye de la validación de navegación instantánea
export const instant = false;

export function generateStaticParams() {
  return getGameSections()
    .filter(
      (section) =>
        isEntryCategory(section.id) &&
        getEntriesByCategory(section.id).length > 0,
    )
    .map((section) => ({ categorySlug: section.slug }));
}

function getCategoryPageData(categorySlug: string) {
  const section = getGameSectionBySlug(categorySlug);

  if (!section || !isEntryCategory(section.id)) {
    return undefined;
  }

  return { section, entries: getEntriesByCategory(section.id) };
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/explorar/[categorySlug]">): Promise<Metadata> {
  const { categorySlug } = await params;
  const data = getCategoryPageData(categorySlug);
  const t = await getT();

  return {
    title: t(data ? data.section.name : "Categoría no encontrada"),
    description: data && t(data.section.description),
  };
}

export default async function CategoryPage({
  params,
}: PageProps<"/[lang]/explorar/[categorySlug]">) {
  const { categorySlug } = await params;
  const data = getCategoryPageData(categorySlug);

  if (!data) {
    notFound();
  }

  const { section } = data;
  const t = await getT();
  const entries = [...data.entries].sort(compareTranslated(t));

  return (
    <main className={styles["category-page"]}>
      <Breadcrumb
        items={[
          { label: "Explorar", href: "/explorar" },
          { label: section.name },
        ]}
      />

      <header className={styles["category-page__header"]}>
        <h1 className={styles["category-page__title"]}>{t(section.name)}</h1>
        <p className={styles["category-page__intro"]}>
          {t(
            entries.length === 1
              ? "{n} ficha de todos los juegos."
              : "{n} fichas de todos los juegos.",
            { n: entries.length },
          )}
        </p>
      </header>

      {entries.length === 0 ? (
        <p className={styles["category-page__empty"]}>
          {t("Todavía no hay fichas en esta categoría.")}
        </p>
      ) : (
        <ul className={styles["category-page__grid"]}>
          {entries.map((entry) => (
            <li key={entry.id}>
              <EntryCard entry={entry} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
