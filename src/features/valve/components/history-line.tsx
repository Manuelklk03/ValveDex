"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Milestone } from "@/domain/milestone";
import type {
  MilestoneGame,
  MilestoneLink,
} from "@/features/valve/get-valve-links";
import {
  milestoneKindLabels,
  type MilestoneKind,
} from "@/data/milestone-kinds";
import styles from "./history-line.module.css";

export type HistoryMilestone = Milestone & {
  kind: MilestoneKind;
  color: string;
  // Páginas de dispositivo o de persona que el hito nombra
  links: MilestoneLink[];
  // El juego cuyo lanzamiento es el hito, con su portada y su hub
  game?: MilestoneGame;
};

type HistoryLineProps = {
  milestones: HistoryMilestone[];
};

type Filter = MilestoneKind | "all";

// Agrupa los hitos por década, en orden cronológico
function groupByDecade(milestones: HistoryMilestone[]) {
  const eras = new Map<number, HistoryMilestone[]>();

  for (const milestone of [...milestones].sort((a, b) => a.year - b.year)) {
    const decade = Math.floor(milestone.year / 10) * 10;
    eras.set(decade, [...(eras.get(decade) ?? []), milestone]);
  }

  return [...eras.entries()].map(([decade, items]) => ({ decade, items }));
}

// La historia de Valve como una línea de producción vertical: una tubería que se llena al bajar, una estación por
// hito y una cabecera de década que se queda a la vista mientras se recorre
export function HistoryLine({ milestones }: HistoryLineProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const kinds = (Object.keys(milestoneKindLabels) as MilestoneKind[]).filter(
    (kind) => milestones.some((m) => m.kind === kind),
  );
  const visible =
    filter === "all" ? milestones : milestones.filter((m) => m.kind === filter);

  return (
    <div className={styles["history-line"]}>
      <div
        className={styles["history-line__filters"]}
        role="group"
        aria-label="Filtrar por tipo de hito"
      >
        {(["all", ...kinds] as Filter[]).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            className={styles["history-line__filter"]}
            onClick={() => setFilter(option)}
          >
            {option === "all" ? "Todos" : milestoneKindLabels[option]}
          </button>
        ))}
        <span className={styles["history-line__count"]} role="status">
          {visible.length} {visible.length === 1 ? "hito" : "hitos"}
        </span>
      </div>
      <div className={styles["history-line__pipe"]} aria-hidden="true" />
      <ol className={styles["history-line__eras"]}>
        {groupByDecade(visible).map(({ decade, items }) => (
          <li key={decade}>
            <h2 className={styles["history-line__decade"]}>{decade}s</h2>
            <ol className={styles["history-line__stations"]}>
              {items.map((milestone) => (
                <li
                  key={milestone.id}
                  className={styles["history-line__station"]}
                  style={
                    { "--kind-color": milestone.color } as React.CSSProperties
                  }
                >
                  <span
                    className={styles["history-line__valve"]}
                    aria-hidden="true"
                  />
                  <article className={styles["history-line__plate"]}>
                    {milestone.game?.cover && (
                      <Link
                        href={milestone.game.href}
                        className={styles["history-line__cover"]}
                        aria-label={`Abrir ${milestone.game.name}`}
                      >
                        <Image
                          src={milestone.game.cover.src}
                          alt=""
                          width={milestone.game.cover.width}
                          height={milestone.game.cover.height}
                          sizes="6rem"
                          className={styles["history-line__cover-image"]}
                        />
                      </Link>
                    )}
                    {milestone.image && (
                      <figure className={styles["history-line__photo"]}>
                        <Image
                          src={milestone.image.src}
                          alt={milestone.image.alt}
                          width={milestone.image.width}
                          height={milestone.image.height}
                          sizes="(min-width: 56rem) 28rem, 90vw"
                          className={styles["history-line__photo-image"]}
                        />
                        <figcaption
                          className={styles["history-line__photo-credit"]}
                        >
                          Foto: {milestone.image.credit} ·{" "}
                          {milestone.image.license}
                        </figcaption>
                      </figure>
                    )}
                    <p className={styles["history-line__kind"]}>
                      {milestoneKindLabels[milestone.kind]}
                    </p>
                    <p className={styles["history-line__when"]}>
                      <time dateTime={String(milestone.year)}>
                        {/* Las fechas completas ya llevan el año: no se repite */}
                        {milestone.date?.includes(String(milestone.year))
                          ? milestone.date
                          : [milestone.year, milestone.date]
                              .filter(Boolean)
                              .join(" · ")}
                      </time>
                    </p>
                    <h3 className={styles["history-line__title"]}>
                      {milestone.title}
                    </h3>
                    <p className={styles["history-line__text"]}>
                      {milestone.description}
                    </p>
                    {milestone.links.length > 0 && (
                      <ul className={styles["history-line__links"]}>
                        {milestone.links.map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              className={styles["history-line__link"]}
                            >
                              <span
                                className={styles["history-line__link-kind"]}
                              >
                                {link.kind === "device"
                                  ? "Dispositivo"
                                  : "Persona"}
                              </span>
                              {link.label}
                              <span aria-hidden="true">{"\u00a0"}→</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}{" "}
                    <p className={styles["history-line__sources"]}>
                      Fuente:{" "}
                      {milestone.sources.map((source, index) => (
                        <span key={source.url}>
                          {index > 0 && ", "}
                          <a
                            href={source.url}
                            className={styles["history-line__source-link"]}
                          >
                            {source.title}
                          </a>
                        </span>
                      ))}
                    </p>
                  </article>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
}
