"use client";

import { useRef, useState } from "react";
import {
  steamEventKindLabels,
  type SteamEventKind,
} from "@/data/steam-event-kinds";
import styles from "./steam-kind-filter.module.css";

type Filter = SteamEventKind | "all";

// Filtra los hechos de todas las épocas por su tipo. La lista vive en el servidor: aquí solo se pone en <main>
// el atributo data-kind-filter y el CSS de la página oculta los hechos de otro tipo.
export function SteamKindFilter({
  counts,
}: {
  counts: Record<SteamEventKind, number>;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const groupRef = useRef<HTMLDivElement>(null);
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  function choose(next: Filter) {
    setFilter(next);
    groupRef.current?.closest("main")?.setAttribute("data-kind-filter", next);
  }

  return (
    <div
      ref={groupRef}
      className={styles["steam-kind-filter"]}
      role="group"
      aria-label="Filtrar hechos por función"
    >
      {(["all", ...(Object.keys(counts) as SteamEventKind[])] as Filter[]).map(
        (option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            className={styles["steam-kind-filter__button"]}
            onClick={() => choose(option)}
          >
            {option === "all" ? "Todos" : steamEventKindLabels[option]}
            <span className={styles["steam-kind-filter__count"]}>
              {option === "all" ? total : counts[option]}
            </span>
          </button>
        ),
      )}
    </div>
  );
}
