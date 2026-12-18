import type { ReactNode } from "react";
import type { EngineNote } from "@/domain/engine-note";
import type { UniverseStage as UniverseStageData } from "@/domain/universe-stage";
import styles from "./universe-stage.module.css";

type UniverseStageProps = {
  stage: UniverseStageData;
  // Nota del motor de la etapa, con su fuente
  engineNote?: EngineNote;
  gameCount: number;
  // Años de sus juegos («1998–2001»); vacío si aún no tiene ninguno
  years?: string;
  // Posición de la etapa en el universo («Capítulo 1 de 3») y las etapas vecinas para saltar a ellas
  number: number;
  total: number;
  previous?: { id: string; name: string };
  next?: { id: string; name: string };
  children?: ReactNode;
};

// Etapa de un universo: su placa y sus dossiers, o un expediente cerrado si aún no tiene juegos
export function UniverseStage({
  stage,
  engineNote,
  gameCount,
  years,
  number,
  total,
  previous,
  next,
  children,
}: UniverseStageProps) {
  const titleId = `${stage.id}-title`;
  const isAvailable = stage.status === "available";
  const plannedGames = stage.plannedGames ?? [];
  const className = [
    styles["universe-stage"],
    styles[`universe-stage--${stage.id}`],
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section id={stage.id} className={className} aria-labelledby={titleId}>
      {/* Fundido con la etapa anterior, partículas de la época y espina de la línea de tiempo con su año */}
      <div className={styles["universe-stage__blend"]} aria-hidden="true" />
      <div className={styles["universe-stage__motes"]} aria-hidden="true" />
      <div className={styles["universe-stage__rail"]} aria-hidden="true">
        <span className={styles["universe-stage__year"]}>
          {years ?? "Próximamente"}
        </span>
      </div>

      <header className={styles["universe-stage__plate"]}>
        {total > 1 && (
          <p className={styles["universe-stage__chapter"]}>
            Capítulo {String(number).padStart(2, "0")} de{" "}
            {String(total).padStart(2, "0")}
          </p>
        )}
        <h2 id={titleId} className={styles["universe-stage__name"]}>
          {stage.name}
        </h2>
        <p className={styles["universe-stage__subtitle"]}>{stage.subtitle}</p>
        <p className={styles["universe-stage__summary"]}>{stage.summary}</p>
        {engineNote && (
          <p className={styles["universe-stage__engine"]}>
            <span className={styles["universe-stage__engine-label"]}>
              El motor
            </span>
            {engineNote.text}{" "}
            {engineNote.sources.map((source) => (
              <a
                key={source.url}
                href={source.url}
                className={styles["universe-stage__engine-source"]}
              >
                {source.title}
              </a>
            ))}
          </p>
        )}
        <p className={styles["universe-stage__meta"]}>
          {isAvailable
            ? `${years ? `${years} · ` : ""}${gameCount} ${gameCount === 1 ? "juego" : "juegos"}`
            : "En preparación"}
        </p>
      </header>

      {isAvailable ? (
        <div className={styles["universe-stage__dossiers"]}>
          {children}
          {plannedGames.map((name) => (
            <p key={name} className={styles["universe-stage__pending-row"]}>
              <span className={styles["universe-stage__pending-name"]}>
                {name}
              </span>
              <span className={styles["universe-stage__pending-status"]}>
                En preparación
              </span>
            </p>
          ))}
        </div>
      ) : (
        <div className={styles["universe-stage__sealed"]}>
          <p className={styles["universe-stage__sealed-status"]}>
            Expediente en preparación
          </p>
          <ul className={styles["universe-stage__planned"]}>
            {plannedGames.map((name) => (
              <li key={name} className={styles["universe-stage__planned-game"]}>
                {name}
              </li>
            ))}
          </ul>
          <p className={styles["universe-stage__sealed-note"]}>
            Sus dossiers se abrirán cuando tengan fichas con fuentes.
          </p>
        </div>
      )}

      {(previous || next) && (
        <nav
          className={styles["universe-stage__jump"]}
          aria-label={`Saltar desde ${stage.name}`}
        >
          {previous ? (
            <a href={`#${previous.id}`}>
              <span aria-hidden="true">← </span>
              {previous.name}
            </a>
          ) : (
            <span />
          )}
          {next && (
            <a href={`#${next.id}`}>
              {next.name}
              <span aria-hidden="true"> →</span>
            </a>
          )}
        </nav>
      )}
    </section>
  );
}
