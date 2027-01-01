import { artVariants } from "@/data/art-variants";
import type { ReactNode } from "react";
import { dossierArt } from "@/data/dossier-art";
import type { Game } from "@/domain/game";
import { getT } from "@/lib/i18n/server";
import type { DossierLook } from "../dossier-looks";
import { DossierArt } from "./dossier-art";
import styles from "./game-dossier.module.css";

type WorldHeroProps = {
  game: Game;
  look: DossierLook;
  specs: { label: string; value: ReactNode }[];
  // Migas de pan, arriba de la cabecera
  breadcrumb: ReactNode;
  // Datos extra bajo el resumen: juego base, fuentes…
  children?: ReactNode;
  // Las páginas de apartado reutilizan el mundo del juego con su propio título, resumen y etiqueta
  title?: string;
  summary?: string;
  label?: string;
  // Versión baja, para las páginas interiores
  compact?: boolean;
  // Todavía más baja y sin el arte: debajo va el banco de trabajo de un arma, que es el protagonista
  short?: boolean;
  // Protagonista propio (el visor 3D de una ficha): ocupa el lado derecho y sustituye al arte del dossier
  aside?: ReactNode;
  // Fondo propio (el de un apartado) en lugar del del juego
  backdrop?: string;
};

// Cabecera del hub de un juego de Half-Life: es el mismo mundo del dossier (material, escena, cartel de techo,
// suelo, detalles y protagonista) a todo el ancho y sin las puertas, que pasan a ser las salas de la página
export async function WorldHero({
  game,
  look,
  specs,
  breadcrumb,
  children,
  title,
  summary,
  label,
  compact = false,
  short = false,
  aside,
  backdrop,
}: WorldHeroProps) {
  const t = await getT();
  const base = dossierArt[game.id];
  const art = base && backdrop ? { ...base, backdrop } : base;
  const titleId = `${game.id}-world-title`;
  const className = [
    styles["game-dossier"],
    styles["game-dossier--corridor"],
    styles[`game-dossier--${look.variant}`],
    styles["game-dossier--hero"],
    compact && styles["game-dossier--compact"],
    short && styles["game-dossier--short"],
    aside && styles["game-dossier--stage"],
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={className} aria-labelledby={titleId}>
      {art && (
        <DossierArt
          art={aside || short ? { backdrop: art.backdrop, icons: [] } : art}
          variants={aside || short ? undefined : artVariants[game.id]}
          corridor
          priority
        />
      )}

      <span className={styles["game-dossier__stamp"]} aria-hidden="true">
        {t(look.stamp)}
      </span>
      <span className={styles["game-dossier__edge"]} aria-hidden="true">
        {t(look.edge)}
      </span>

      <header className={styles["game-dossier__header"]}>
        <div className={styles["game-dossier__heading"]}>
          <div className={styles["game-dossier__crumbs"]}>{breadcrumb}</div>
          <p className={styles["game-dossier__label"]}>
            {label ?? t(look.label)}
          </p>
          <h1 id={titleId} className={styles["game-dossier__title"]}>
            {title ?? t(game.name)}
          </h1>
          <p className={styles["game-dossier__summary"]}>
            {summary ?? t(game.description)}
          </p>
          {children}
        </div>

        <dl className={styles["game-dossier__specs"]}>
          {specs.map((spec) => (
            <div key={spec.label} className={styles["game-dossier__spec"]}>
              <dt className={styles["game-dossier__spec-label"]}>
                {spec.label}
              </dt>
              <dd className={styles["game-dossier__spec-value"]}>
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      {aside && <div className={styles["game-dossier__aside"]}>{aside}</div>}
    </article>
  );
}
