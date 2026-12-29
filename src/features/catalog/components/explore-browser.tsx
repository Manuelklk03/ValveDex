"use client";

import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "@/components/ui/link";
import { useSearchParams } from "next/navigation";
import {
  filterExploreItems,
  hasFilters,
  type ExploreFilters,
} from "../explore-filter";
import type { ExploreItem } from "../explore-items";
import { useT } from "@/lib/i18n/client";
import styles from "./explore-browser.module.css";

type Option = { id: string; name: string };

type ExploreBrowserProps = {
  items: ExploreItem[];
  categories: Option[];
  universes: Option[];
  // Las filas por categoría de siempre (servidor): se ven mientras no haya texto ni filtros
  children: ReactNode;
};

const PAGE_SIZE = 48;
const URL_EVENT = "explore-url-change";

function subscribeToUrl(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_EVENT, onChange);
  };
}

const readUrl = () => window.location.search;

// Buscador y filtros de /explorar. El estado vive en la URL (?q=, ?categoria=, ?universo=) para poder compartirlo.
export function ExploreBrowser({
  items,
  categories,
  universes,
  children,
}: ExploreBrowserProps) {
  // Next avisa de cada navegación (también hacia /explorar sin filtros) con useSearchParams; la dirección real ya
  // está cambiada cuando corre este efecto, así que se vuelve a leer
  const nextSearch = useSearchParams().toString();
  useEffect(() => {
    window.dispatchEvent(new Event(URL_EVENT));
  }, [nextSearch]);
  const [shown, setShown] = useState(PAGE_SIZE);
  const t = useT();
  // Se busca sobre el texto que se ve
  const translated = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        name: t(item.name),
        summary: t(item.summary),
      })),
    [items, t],
  );

  // La URL es la única fuente y se lee de la dirección real del navegador: se actualiza al instante al escribir
  // (replaceState) y con atrás, adelante o un enlace. Un valor que no existe (?categoria=foo) se ignora.
  const search = useSyncExternalStore(subscribeToUrl, readUrl, () => "");
  const params = new URLSearchParams(search);
  const pick = (value: string | null, options: Option[]) =>
    options.some((option) => option.id === value) ? (value ?? "") : "";
  const filters: ExploreFilters = {
    q: params.get("q") ?? "",
    category: pick(params.get("categoria"), categories),
    universe: pick(params.get("universo"), universes),
  };

  function update(next: Partial<ExploreFilters>) {
    const merged = { ...filters, ...next };
    setShown(PAGE_SIZE);

    const url = new URL(window.location.href);
    const pairs: Array<[string, string]> = [
      ["q", merged.q],
      ["categoria", merged.category],
      ["universo", merged.universe],
    ];
    for (const [key, value] of pairs) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event(URL_EVENT));
  }

  const active = hasFilters(filters);
  const results = active ? filterExploreItems(translated, filters) : [];
  const categoryName = (id: string) =>
    categories.find((category) => category.id === id)?.name ?? id;

  return (
    <div className={styles["explore-browser"]}>
      <div className={styles["explore-browser__bar"]}>
        <label className={styles["explore-browser__search"]}>
          <span className={styles["explore-browser__label"]}>
            {t("Buscar en las fichas")}
          </span>
          <input
            type="text"
            inputMode="search"
            autoComplete="off"
            value={filters.q}
            placeholder={t("Nombre o palabra del resumen")}
            className={styles["explore-browser__input"]}
            onChange={(event) => update({ q: event.target.value })}
          />
        </label>

        <FilterGroup
          label={t("Categoría")}
          allLabel={t("Todas")}
          options={categories}
          value={filters.category}
          onChange={(category) => update({ category })}
        />
        <FilterGroup
          label={t("Universo")}
          allLabel={t("Todos")}
          options={universes}
          value={filters.universe}
          onChange={(universe) => update({ universe })}
        />
      </div>

      {/* Región viva siempre montada: así el primer resultado también se anuncia */}
      <p className="sr-only" role="status">
        {active
          ? t(results.length === 1 ? "{n} ficha" : "{n} fichas", {
              n: results.length,
            })
          : ""}
      </p>

      {active ? (
        <section aria-label={t("Resultados")}>
          <p className={styles["explore-browser__count"]}>
            {t(results.length === 1 ? "{n} ficha" : "{n} fichas", {
              n: results.length,
            })}
            <button
              type="button"
              className={styles["explore-browser__clear"]}
              onClick={() => update({ q: "", category: "", universe: "" })}
            >
              {t("Quitar filtros")}
            </button>
          </p>

          {results.length === 0 ? (
            <p className={styles["explore-browser__empty"]}>
              {t(
                "Ninguna ficha coincide. Prueba con otra palabra o quita algún filtro.",
              )}
            </p>
          ) : (
            <ul className={styles["explore-browser__grid"]}>
              {results.slice(0, shown).map((item) => (
                <li
                  key={item.slug}
                  className={`${styles["explore-browser__card"]} ${styles[`explore-browser__card--${item.category}`]}`}
                >
                  <div className={styles["explore-browser__thumb"]}>
                    {item.thumb ? (
                      <Image
                        src={item.thumb.src}
                        alt=""
                        width={item.thumb.width}
                        height={item.thumb.height}
                        sizes="(min-width: 64rem) 16rem, 50vw"
                        className={styles["explore-browser__image"]}
                      />
                    ) : (
                      <span
                        className={styles["explore-browser__placeholder"]}
                        aria-hidden="true"
                      >
                        {t("Sin imagen")}
                      </span>
                    )}
                  </div>
                  <p className={styles["explore-browser__category"]}>
                    {t(categoryName(item.category))}
                  </p>
                  <h3 className={styles["explore-browser__name"]}>
                    <Link
                      href={`/fichas/${item.slug}`}
                      className={styles["explore-browser__link"]}
                    >
                      {item.name}
                    </Link>
                  </h3>
                  <p className={styles["explore-browser__summary"]}>
                    {item.summary}
                  </p>
                  <p className={styles["explore-browser__meta"]}>
                    {t(item.gameCount === 1 ? "{n} juego" : "{n} juegos", {
                      n: item.gameCount,
                    })}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {results.length > shown && (
            <button
              type="button"
              className={styles["explore-browser__more"]}
              onClick={() => setShown(shown + PAGE_SIZE)}
            >
              {t("Mostrar más")} ({results.length - shown})
            </button>
          )}
        </section>
      ) : (
        children
      )}
    </div>
  );
}

function FilterGroup({
  label,
  allLabel,
  options,
  value,
  onChange,
}: {
  label: string;
  allLabel: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useT();

  return (
    <div
      className={styles["explore-browser__group"]}
      role="group"
      aria-label={label}
    >
      <span className={styles["explore-browser__label"]}>{label}</span>
      <div className={styles["explore-browser__chips"]}>
        {[{ id: "", name: allLabel }, ...options].map((option) => (
          <button
            key={option.id || "all"}
            type="button"
            aria-pressed={value === option.id}
            className={styles["explore-browser__chip"]}
            onClick={() => onChange(option.id)}
          >
            {t(option.name)}
          </button>
        ))}
      </div>
    </div>
  );
}
