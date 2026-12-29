"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import {
  steamEventKindLabels,
  steamEventKinds,
  type SteamEventKind,
} from "@/data/steam-event-kinds";
import type { SteamEra, SteamEvent } from "@/domain/steam-era";
import { useT } from "@/lib/i18n/client";
import { SteamKindFilter, type SteamFilter } from "./steam-kind-filter";
import styles from "@/app/[lang]/valve/steam/steam-page.module.css";

// Espera antes de abrir al pasar el ratón: cruzar otros hechos de camino a la ficha no cambia la selección
const HOVER_DELAY = 120;

const period = (era: SteamEra, today: string) =>
  `${era.yearFrom}${era.yearTo ? `–${era.yearTo}` : ` – ${today}`}`;

// Una época como una ventana del cliente de entonces: la lista de hechos a un lado y la ficha del elegido al otro
function SteamWindow({ era, events }: { era: SteamEra; events: SteamEvent[] }) {
  const [picked, setPicked] = useState("");
  const t = useT();
  const timer = useRef<number>(undefined);
  const tabs = useRef(new Map<string, HTMLButtonElement>());
  const active = events.find((e) => e.id === picked) ?? events[0];

  // Elegir a propósito anula el hover que aún esté esperando
  const select = (id: string) => {
    window.clearTimeout(timer.current);
    setPicked(id);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const index = events.indexOf(active);
    const to = {
      ArrowDown: index + 1,
      ArrowRight: index + 1,
      ArrowUp: index - 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: events.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = events[(to + events.length) % events.length];
    select(next.id);
    tabs.current.get(next.id)?.focus();
  };

  return (
    <div className={styles["steam-window"]}>
      <div className={styles["steam-window__bar"]} aria-hidden="true">
        <span>Steam — {t(era.name)}</span>
        <span className={styles["steam-window__buttons"]}>_ □ ×</span>
      </div>
      <div className={styles["steam-window__body"]}>
        <div
          className={styles["steam-window__list"]}
          role="tablist"
          aria-label={t("Hechos de {name}", { name: t(era.name) })}
          onKeyDown={onKeyDown}
        >
          {events.map((event) => (
            <button
              key={event.id}
              ref={(node) => {
                if (node) tabs.current.set(event.id, node);
                else tabs.current.delete(event.id);
              }}
              type="button"
              role="tab"
              id={`tab-${event.id}`}
              aria-selected={event === active}
              aria-controls={`panel-${event.id}`}
              tabIndex={event === active ? 0 : -1}
              className={styles["steam-window__item"]}
              onClick={() => select(event.id)}
              onFocus={() => select(event.id)}
              onPointerEnter={(pointer) => {
                if (pointer.pointerType !== "mouse") return;
                window.clearTimeout(timer.current);
                timer.current = window.setTimeout(
                  () => setPicked(event.id),
                  HOVER_DELAY,
                );
              }}
              onPointerLeave={() => window.clearTimeout(timer.current)}
            >
              <span className={styles["steam-window__item-year"]}>
                {event.year}
              </span>
              {t(event.title)}
            </button>
          ))}
        </div>

        {events.map((event) => (
          <article
            key={event.id}
            id={`panel-${event.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${event.id}`}
            hidden={event !== active}
            className={styles["steam-window__panel"]}
          >
            <p className={styles["steam-window__year"]}>
              <time dateTime={String(event.year)}>{event.year}</time>
            </p>
            <p className={styles["steam-window__meta"]}>
              {[steamEventKindLabels[steamEventKinds[event.id]], event.date]
                .flatMap((part) => (part ? [t(part)] : []))
                .join(" · ")}
            </p>
            <h3 className={styles["steam-window__title"]}>{t(event.title)}</h3>
            <p className={styles["steam-window__text"]}>
              {t(event.description)}
            </p>
            <p className={styles["steam-window__sources"]}>
              {t("Fuente:")}{" "}
              {event.sources.map((source, i) => (
                <span key={source.url}>
                  {i > 0 && ", "}
                  <a
                    href={source.url}
                    className={styles["steam-page__source-link"]}
                  >
                    {t(source.title)}
                  </a>
                </span>
              ))}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

// Lo que rodea a la ventana en cada cliente (solo decorado): menú y barra de estado de su época
const chrome = {
  origins: {
    top: ["Juegos", "Monitor", "Amigos", "Ajustes"],
    bottom: ["Actualizando Steam…", "100 %"],
  },
  platform: {
    top: ["Tienda", "Biblioteca", "Comunidad", "Perfil"],
    bottom: ["+ Añadir un juego", "Lista de amigos"],
  },
  unified: {
    top: ["Biblioteca", "Tienda", "Descargas"],
    bottom: ["Ⓐ Seleccionar", "Ⓑ Atrás", "☰ Menú"],
  },
} as const;

function Chrome({
  items,
  className,
}: {
  items: readonly string[];
  className: string;
}) {
  const t = useT();

  return (
    <p className={styles[className]} aria-hidden="true">
      {items.map((item) => (
        <span key={item}>{t(item)}</span>
      ))}
    </p>
  );
}

// Filtro por función, índice de épocas y una ventana por época. Las épocas sin hechos del tipo elegido no salen
export function SteamEras({ eras }: { eras: SteamEra[] }) {
  const [filter, setFilter] = useState<SteamFilter>("all");
  const t = useT();
  const counts: Record<SteamEventKind, number> = {
    store: 0,
    community: 0,
    client: 0,
    hardware: 0,
  };
  for (const era of eras) {
    for (const event of era.events) counts[steamEventKinds[event.id]] += 1;
  }
  const shown = eras
    .map((era) => ({
      era,
      events: era.events.filter(
        (e) => filter === "all" || steamEventKinds[e.id] === filter,
      ),
    }))
    .filter((item) => item.events.length > 0);

  return (
    <>
      <div className={styles["steam-page__controls"]}>
        <SteamKindFilter counts={counts} value={filter} onChange={setFilter} />
        <nav aria-label={t("Épocas de Steam")}>
          <ol className={styles["steam-page__nav"]}>
            {shown.map(({ era }) => (
              <li key={era.id}>
                <a
                  href={`#${era.id}`}
                  className={`${styles["steam-page__nav-link"]} ${styles[`steam-page__nav-link--${era.id}`]}`}
                >
                  <span className={styles["steam-page__nav-years"]}>
                    {period(era, t("hoy"))}
                  </span>
                  {t(era.name)}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {shown.map(({ era, events }, index) => (
        <section
          key={era.id}
          id={era.id}
          className={`${styles["steam-page__era"]} ${styles[`steam-page__era--${era.id}`]}`}
          aria-labelledby={`era-title-${era.id}`}
        >
          {index > 0 && (
            <p className={styles["steam-page__update"]} aria-hidden="true">
              <span>
                {t("Actualizando el cliente:")} {shown[index - 1].era.yearFrom}{" "}
                → {era.yearFrom}
              </span>
            </p>
          )}
          <div className={styles["steam-page__era-inner"]}>
            <header className={styles["steam-page__era-header"]}>
              <p className={styles["steam-page__era-years"]}>
                {period(era, t("hoy"))}
              </p>
              <h2
                id={`era-title-${era.id}`}
                className={styles["steam-page__era-name"]}
              >
                {t(era.name)}
              </h2>
              <p className={styles["steam-page__era-summary"]}>
                {t(era.summary)}
              </p>
              <ul className={styles["steam-page__tally"]}>
                {Object.entries(steamEventKindLabels).map(([kind, label]) => {
                  const total = events.filter(
                    (e) => steamEventKinds[e.id] === kind,
                  ).length;
                  return total ? (
                    <li key={kind}>
                      <strong>{total}</strong> {t(label)}
                    </li>
                  ) : null;
                })}
              </ul>
            </header>
            <div className={styles["steam-page__frame"]}>
              <Chrome
                className="steam-page__frame-top"
                items={chrome[era.id as keyof typeof chrome].top}
              />
              <SteamWindow era={era} events={events} />
              <Chrome
                className="steam-page__frame-bottom"
                items={chrome[era.id as keyof typeof chrome].bottom}
              />
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
