"use client";

import {
  steamEventKindLabels,
  type SteamEventKind,
} from "@/data/steam-event-kinds";
import { useT } from "@/lib/i18n/client";
import styles from "./steam-kind-filter.module.css";

export type SteamFilter = SteamEventKind | "all";

// Botones para filtrar los hechos de todas las épocas por su tipo
export function SteamKindFilter({
  counts,
  value,
  onChange,
}: {
  counts: Record<SteamEventKind, number>;
  value: SteamFilter;
  onChange: (next: SteamFilter) => void;
}) {
  const t = useT();
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  return (
    <div
      className={styles["steam-kind-filter"]}
      role="group"
      aria-label={t("Filtrar hechos por función")}
    >
      {(
        ["all", ...(Object.keys(counts) as SteamEventKind[])] as SteamFilter[]
      ).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          className={styles["steam-kind-filter__button"]}
          onClick={() => onChange(option)}
        >
          {t(option === "all" ? "Todos" : steamEventKindLabels[option])}
          <span className={styles["steam-kind-filter__count"]}>
            {option === "all" ? total : counts[option]}
          </span>
        </button>
      ))}
    </div>
  );
}
