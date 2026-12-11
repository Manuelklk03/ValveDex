import { normalize } from "@/features/search/search";
import type { ExploreItem } from "./explore-items";

export type ExploreFilters = {
  q: string;
  category: string;
  universe: string;
};

export const noFilters: ExploreFilters = { q: "", category: "", universe: "" };

export function hasFilters(filters: ExploreFilters): boolean {
  return Boolean(filters.q.trim() || filters.category || filters.universe);
}

// Todas las palabras del texto deben estar en el nombre o en el resumen; las del nombre pesan más.
// Sin texto, el orden es el del catálogo.
export function filterExploreItems(
  items: ExploreItem[],
  filters: ExploreFilters,
): ExploreItem[] {
  const tokens = normalize(filters.q).trim().split(/\s+/).filter(Boolean);

  const matches = items.filter(
    (item) =>
      (!filters.category || item.category === filters.category) &&
      (!filters.universe || item.universeIds.includes(filters.universe)),
  );
  if (tokens.length === 0) return matches;

  return matches
    .map((item) => {
      const name = normalize(item.name);
      const summary = normalize(item.summary);
      let score = 0;
      for (const token of tokens) {
        if (name.includes(token)) score += name.startsWith(token) ? 30 : 20;
        else if (summary.includes(token)) score += 6;
        else return { item, score: 0 };
      }
      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || a.item.name.localeCompare(b.item.name, "es"),
    )
    .map(({ item }) => item);
}
