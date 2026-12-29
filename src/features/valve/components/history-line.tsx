"use client";

import Image from "next/image";
import Link from "@/components/ui/link";
import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import type { MediaAsset } from "@/domain/media-asset";
import type { Milestone } from "@/domain/milestone";
import type {
  MilestoneGame,
  MilestoneLink,
} from "@/features/valve/get-valve-links";
import {
  milestoneKindLabels,
  type MilestoneKind,
} from "@/data/milestone-kinds";
import { useT } from "@/lib/i18n/client";
import styles from "./history-line.module.css";

export type HistoryMilestone = Milestone & {
  kind: MilestoneKind;
  color: string;
  // Páginas de dispositivo o de persona que el hito nombra
  links: MilestoneLink[];
  // El juego cuyo lanzamiento es el hito, con su portada y su hub
  game?: MilestoneGame;
  // Foto del primer dispositivo o persona que nombra, para los hitos sin foto ni portada
  picture?: MediaAsset;
};

type HistoryLineProps = {
  milestones: HistoryMilestone[];
};

type Filter = MilestoneKind | "all";

// Espera antes de abrir al pasar el ratón: cruzar otros nodos de camino a la ficha no cambia la selección
const HOVER_DELAY = 120;

// Las fechas completas ya llevan el año: no se repite
function when({ year, date }: HistoryMilestone) {
  return date?.includes(String(year))
    ? date
    : [year, date].filter(Boolean).join(" · ");
}

// La historia de Valve como una tubería horizontal: una columna por año, un nodo por hito y, debajo, la ficha del
// hito elegido. Se elige al pasar el ratón, al pulsar, con el foco o con las flechas
export function HistoryLine({ milestones }: HistoryLineProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [picked, setPicked] = useState("");
  const t = useT();
  const timer = useRef<number>(undefined);
  const nodes = useRef(new Map<string, HTMLButtonElement>());

  const sorted = [...milestones].sort((a, b) => a.year - b.year);
  const kinds = (Object.keys(milestoneKindLabels) as MilestoneKind[]).filter(
    (kind) => sorted.some((m) => m.kind === kind),
  );
  const visible =
    filter === "all" ? sorted : sorted.filter((m) => m.kind === filter);
  const active = visible.find((m) => m.id === picked) ?? visible[0];
  const index = visible.indexOf(active);
  // Todos los años, también los que no tienen hitos con el filtro puesto, para que la regla no salte
  const first = sorted[0]?.year ?? 0;
  const years = Array.from(
    { length: (sorted.at(-1)?.year ?? first) - first + 1 },
    (_, i) => first + i,
  );

  const move = (to: number, focus = false) => {
    const next = visible[(to + visible.length) % visible.length];
    setPicked(next.id);
    const node = nodes.current.get(next.id);
    node?.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (focus) node?.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const to = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: visible.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    move(to, true);
  };

  return (
    <div className={styles["history-line"]}>
      <div
        className={styles["history-line__filters"]}
        role="group"
        aria-label={t("Filtrar por tipo de hito")}
      >
        {(["all", ...kinds] as Filter[]).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            className={styles["history-line__filter"]}
            onClick={() => {
              window.clearTimeout(timer.current);
              setFilter(option);
            }}
          >
            {t(option === "all" ? "Todos" : milestoneKindLabels[option])}
          </button>
        ))}
        <span className={styles["history-line__count"]} role="status">
          {t(visible.length === 1 ? "{n} hito" : "{n} hitos", {
            n: visible.length,
          })}
        </span>
      </div>

      <div
        className={styles["history-line__ruler"]}
        role="tablist"
        aria-label={t("Hitos por año. Usa las flechas para recorrerlos")}
        onKeyDown={onKeyDown}
      >
        {years.map((year) => (
          <div
            key={year}
            role="presentation"
            className={styles["history-line__year"]}
          >
            <div role="presentation" className={styles["history-line__nodes"]}>
              {visible
                .filter((m) => m.year === year)
                .map((milestone) => (
                  <button
                    key={milestone.id}
                    ref={(node) => {
                      if (node) nodes.current.set(milestone.id, node);
                      else nodes.current.delete(milestone.id);
                    }}
                    type="button"
                    role="tab"
                    id={`tab-${milestone.id}`}
                    aria-selected={milestone === active}
                    aria-controls={`hito-${milestone.id}`}
                    aria-label={`${year}: ${t(milestone.title)}`}
                    tabIndex={milestone === active ? 0 : -1}
                    title={t(milestone.title)}
                    className={styles["history-line__node"]}
                    style={{ "--kind-color": milestone.color } as CSSProperties}
                    onClick={() => setPicked(milestone.id)}
                    onFocus={() => setPicked(milestone.id)}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "mouse") return;
                      window.clearTimeout(timer.current);
                      timer.current = window.setTimeout(
                        () => setPicked(milestone.id),
                        HOVER_DELAY,
                      );
                    }}
                    onPointerLeave={() => window.clearTimeout(timer.current)}
                  />
                ))}
            </div>
            <span
              className={styles["history-line__year-label"]}
              aria-hidden="true"
            >
              {`’${String(year).slice(2)}`}
            </span>
          </div>
        ))}
      </div>

      {visible.map((milestone) => (
        <article
          key={milestone.id}
          id={`hito-${milestone.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${milestone.id}`}
          hidden={milestone !== active}
          className={styles["history-line__plate"]}
          style={{ "--kind-color": milestone.color } as CSSProperties}
        >
          <div className={styles["history-line__media"]}>
            {milestone.image ? (
              <figure className={styles["history-line__photo"]}>
                <Image
                  src={milestone.image.src}
                  alt={t(milestone.image.alt)}
                  width={milestone.image.width}
                  height={milestone.image.height}
                  sizes="(min-width: 56rem) 28rem, 90vw"
                  className={styles["history-line__photo-image"]}
                />
                <figcaption className={styles["history-line__photo-credit"]}>
                  {t("Foto:")} {t(milestone.image.credit ?? "")} ·{" "}
                  {t(milestone.image.license ?? "")}
                </figcaption>
              </figure>
            ) : milestone.game?.cover ? (
              <Link
                href={milestone.game.href}
                className={styles["history-line__cover"]}
                aria-label={t("Abrir {name}", {
                  name: t(milestone.game.name),
                })}
              >
                <Image
                  src={milestone.game.cover.src}
                  alt=""
                  width={milestone.game.cover.width}
                  height={milestone.game.cover.height}
                  sizes="14rem"
                  className={styles["history-line__cover-image"]}
                />
              </Link>
            ) : milestone.picture ? (
              <figure className={styles["history-line__photo"]}>
                <Image
                  src={milestone.picture.src}
                  alt={t(milestone.picture.alt)}
                  width={milestone.picture.width}
                  height={milestone.picture.height}
                  sizes="(min-width: 56rem) 28rem, 90vw"
                  className={styles["history-line__picture"]}
                />
                <figcaption className={styles["history-line__photo-credit"]}>
                  {t("Foto:")} {t(milestone.picture.credit ?? "")} ·{" "}
                  {milestone.picture.licenseUrl ? (
                    <a
                      href={milestone.picture.licenseUrl}
                      className={styles["history-line__source-link"]}
                    >
                      {t(milestone.picture.license ?? "")}
                    </a>
                  ) : (
                    t(milestone.picture.license ?? "")
                  )}{" "}
                  ·{" "}
                  <a
                    href={milestone.picture.source.url}
                    className={styles["history-line__source-link"]}
                  >
                    {t("Fuente")}
                  </a>
                </figcaption>
              </figure>
            ) : (
              <span
                className={styles["history-line__numeral"]}
                aria-hidden="true"
              >
                {milestone.year}
              </span>
            )}
          </div>

          <div className={styles["history-line__body"]}>
            <p className={styles["history-line__kind"]}>
              {t(milestoneKindLabels[milestone.kind])}
            </p>
            <p className={styles["history-line__when"]}>
              <time dateTime={String(milestone.year)}>
                {when({
                  ...milestone,
                  date: milestone.date && t(milestone.date),
                })}
              </time>
            </p>
            <h2 className={styles["history-line__title"]}>
              {t(milestone.title)}
            </h2>
            <p className={styles["history-line__text"]}>
              {t(milestone.description)}
            </p>
            {milestone.links.length > 0 && (
              <ul className={styles["history-line__links"]}>
                {milestone.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={styles["history-line__link"]}
                    >
                      <span className={styles["history-line__link-kind"]}>
                        {t(link.kind === "device" ? "Dispositivo" : "Persona")}
                      </span>
                      {t(link.label)}
                      <span aria-hidden="true">{"\u00a0"}→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {sorted.some(
              (other) => other.year === milestone.year && other !== milestone,
            ) && (
              <div className={styles["history-line__same-year"]}>
                <h3>{t("También en {year}", { year: milestone.year })}</h3>
                <ul>
                  {sorted
                    .filter(
                      (other) =>
                        other.year === milestone.year && other !== milestone,
                    )
                    .map((other) => (
                      <li key={other.id}>
                        <button
                          type="button"
                          style={
                            { "--kind-color": other.color } as CSSProperties
                          }
                          onClick={() => {
                            setFilter("all");
                            setPicked(other.id);
                          }}
                        >
                          {t(other.title)}
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            )}
            <p className={styles["history-line__sources"]}>
              {t("Fuente:")}{" "}
              {milestone.sources.map((source, i) => (
                <span key={source.url}>
                  {i > 0 && ", "}
                  <a
                    href={source.url}
                    className={styles["history-line__source-link"]}
                  >
                    {t(source.title)}
                  </a>
                </span>
              ))}
            </p>
          </div>
        </article>
      ))}

      <div className={styles["history-line__steps"]}>
        <button type="button" onClick={() => move(index - 1)}>
          <span>{t("← Anterior")}</span>
          <small>
            {t(visible[(index - 1 + visible.length) % visible.length].title)}
          </small>
        </button>
        {/* Anuncia el hito nuevo a quien lo cambia con estos botones */}
        <span aria-live="polite">
          {t("{n} de {total}", { n: index + 1, total: visible.length })}
          <span className="sr-only">: {t(active.title)}</span>
        </span>
        <button type="button" onClick={() => move(index + 1)}>
          <span>{t("Siguiente →")}</span>
          <small>{t(visible[(index + 1) % visible.length].title)}</small>
        </button>
      </div>
    </div>
  );
}
