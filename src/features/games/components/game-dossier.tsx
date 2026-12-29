import { artVariants } from "@/data/art-variants";
import Image from "next/image";
import Link from "@/components/ui/link";
import { getT, localize } from "@/lib/i18n/server";
import { dossierArt } from "@/data/dossier-art";
import { getGameTeams } from "@/data/game-teams";
import type { Game } from "@/domain/game";
import type { DossierLook } from "../dossier-looks";
import { transitionByLook } from "../dossier-transitions";
import { getSectionPreviews } from "../get-game-overview";
import { getSectionGlyphs } from "../get-section-glyphs";
import { getGameYearLabel } from "../get-game-year-label";
import { getTf2Classes } from "../get-tf2-classes";
import {
  getSectionStatuses,
  translateStatusLabel,
} from "../get-section-statuses";
import { ClassPicker } from "./class-picker";
import { DossierArt } from "./dossier-art";
import { FlashlightField } from "./flashlight-field";
import { PortalField } from "./portal-field";
import styles from "./game-dossier.module.css";

// Nombres que se ven al desplegar un apartado; el resto se resume en «y N más»
const PREVIEW_COUNT = 3;

type GameDossierProps = {
  game: Game;
  universeName: string;
  universeSlug: string;
  look?: DossierLook;
};

// Dossier de un juego: todo él abre el hub y cada apartado lleva a su categoría
export async function GameDossier({
  game,
  universeName,
  universeSlug,
  look,
}: GameDossierProps) {
  const t = await getT();
  const statuses = getSectionStatuses(game.id);
  const availableCount = statuses.filter((status) => status.isAvailable).length;
  const hubHref = `/universos/${universeSlug}/${game.slug}`;
  const titleId = `${game.id}-title`;
  const art = dossierArt[game.id];
  // Half-Life es un pasillo de Black Mesa: cada apartado es una puerta con la foto real de sus fichas
  const corridor = universeSlug === "half-life";
  const previews = corridor ? getSectionPreviews(game.id, statuses) : {};
  // Las puertas sin foto propia (lore, curiosidades…) enseñan el icono de su apartado: repetir la misma captura en
  // varias puertas las hacía indistinguibles
  const glyphs = corridor
    ? getSectionGlyphs(
        statuses.map(({ section }) => section.id),
        undefined,
        game.id,
        universeSlug,
      )
    : {};
  // Portal tiene su gesto: dos portales que siguen el cursor por el dossier
  const portals = universeSlug === "portal";
  // Team Fortress: entrada por las puertas de reaparición y, en TF2, el selector de clase
  const respawn = universeSlug === "team-fortress";
  // Left 4 Dead: el cursor es una linterna y se entra por la puerta del refugio
  const safehouse = universeSlug === "left-4-dead";
  // Counter-Strike: cada juego tiene su propia entrada táctica
  const tactical = universeSlug === "counter-strike";
  const tf2Classes = game.id === "team-fortress-2" ? getTf2Classes() : [];
  // Entrada animada propia del juego: la usan el enlace principal y cada puerta
  const transition =
    (corridor || portals || respawn || safehouse || tactical) && look
      ? transitionByLook[look.variant]
      : undefined;
  const transitionProps = transition
    ? {
        "data-elevator": transition,
        "data-elevator-title": t(game.name),
        "data-elevator-label": look && t(look.label),
      }
    : {};
  const baseClass = corridor
    ? `${styles["game-dossier"]} ${styles["game-dossier--corridor"]}`
    : styles["game-dossier"];
  const className = look
    ? `${baseClass} ${styles[`game-dossier--${look.variant}`]}`
    : baseClass;

  return (
    <article className={className} aria-labelledby={titleId} data-reveal>
      {/* Enlace principal en capa: cubre la carpeta; los apartados quedan por encima */}
      <Link
        href={hubHref}
        className={styles["game-dossier__open"]}
        {...transitionProps}
      >
        <span className="sr-only">
          {t("Abrir el dossier de {name}", { name: t(game.name) })}
        </span>
      </Link>

      {art && (
        <DossierArt
          art={art}
          variants={artVariants[game.id]}
          corridor={corridor}
        />
      )}
      {portals && <PortalField />}
      {safehouse && <FlashlightField />}

      <span className={styles["game-dossier__tab"]} aria-hidden="true">
        {t(universeName)}
      </span>
      {look && (
        <>
          <span className={styles["game-dossier__stamp"]} aria-hidden="true">
            {t(look.stamp)}
          </span>
          <span className={styles["game-dossier__edge"]} aria-hidden="true">
            {t(look.edge)}
          </span>
        </>
      )}

      <header className={styles["game-dossier__header"]}>
        <div className={styles["game-dossier__heading"]}>
          {look && (
            <p className={styles["game-dossier__label"]}>{t(look.label)}</p>
          )}
          <h3 id={titleId} className={styles["game-dossier__title"]}>
            {t(game.name)}
          </h3>
          <p className={styles["game-dossier__summary"]}>
            {t(game.description)}
          </p>
          <span className={styles["game-dossier__cue"]} aria-hidden="true">
            {t("Abrir dossier")}
            <span className={styles["game-dossier__cue-arrow"]}>→</span>
          </span>
        </div>

        <dl className={styles["game-dossier__specs"]}>
          <div className={styles["game-dossier__spec"]}>
            <dt className={styles["game-dossier__spec-label"]}>{t("Año")}</dt>
            <dd className={styles["game-dossier__spec-value"]}>
              {getGameYearLabel(game, t)}
            </dd>
          </div>
          <div className={styles["game-dossier__spec"]}>
            <dt className={styles["game-dossier__spec-label"]}>
              {t("Estudio")}
            </dt>
            <dd className={styles["game-dossier__spec-value"]}>
              {game.developer}
            </dd>
          </div>
          <div className={styles["game-dossier__spec"]}>
            <dt className={styles["game-dossier__spec-label"]}>
              {t("Apartados")}
            </dt>
            <dd className={styles["game-dossier__spec-value"]}>
              <meter
                className={styles["game-dossier__meter"]}
                min={0}
                max={statuses.length}
                value={availableCount}
                aria-label={t("Apartados con contenido")}
              />
              {t("{n} de {total}", {
                n: availableCount,
                total: statuses.length,
              })}
            </dd>
          </div>
        </dl>
      </header>

      {tf2Classes.length > 0 && (
        <ClassPicker
          gameId={game.id}
          classes={await localize(tf2Classes)}
          elevator={transitionProps}
          teams={getGameTeams(game.id).filter((team) => team.id !== "gray")}
        />
      )}

      <ul
        className={styles["game-dossier__sectors"]}
        aria-label={t("Apartados de {name}", { name: t(game.name) })}
      >
        {statuses.map((status, index) => {
          const { section, entryNames, isAvailable } = status;
          const preview = previews[section.id];
          const doorSrc = preview?.thumbnail?.src;
          const glyph = doorSrc ? undefined : glyphs[section.id];
          const doorIsCapture = preview ? preview.isCapture : true;
          return (
            <li
              key={section.id}
              className={`${styles["game-dossier__sector"]} ${styles[`game-dossier__sector--${section.id}`]} ${isAvailable ? "" : styles["game-dossier__sector--empty"]}`}
              data-expandable={isAvailable || undefined}
            >
              {doorSrc && (
                <span
                  className={`${styles["game-dossier__door"]} ${doorIsCapture ? styles["game-dossier__door--capture"] : ""}`}
                  aria-hidden="true"
                >
                  <Image
                    src={doorSrc}
                    alt=""
                    fill
                    sizes="(min-width: 64rem) 14vw, 45vw"
                    className={styles["game-dossier__door-image"]}
                  />
                </span>
              )}
              {glyph && (
                <span
                  className={styles["game-dossier__door"]}
                  aria-hidden="true"
                >
                  <span
                    className={styles["game-dossier__door-glyph"]}
                    style={{ maskImage: `url(${glyph.src})` }}
                  />
                </span>
              )}
              <span
                className={styles["game-dossier__sector-index"]}
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              {isAvailable ? (
                <Link
                  href={`${hubHref}/${section.slug}`}
                  className={styles["game-dossier__sector-link"]}
                  {...transitionProps}
                >
                  {t(section.name)}
                </Link>
              ) : (
                <span className={styles["game-dossier__sector-name"]}>
                  {t(section.name)}
                </span>
              )}
              <span className={styles["game-dossier__sector-status"]}>
                {translateStatusLabel(status, t)}
              </span>

              {isAvailable && (
                <>
                  <span
                    className={styles["game-dossier__sector-arrow"]}
                    aria-hidden="true"
                  >
                    →
                  </span>
                  {/* Solo los apartados con enlace despliegan: así el teclado llega con :focus-within */}
                  <div className={styles["game-dossier__sector-panel"]}>
                    <p className={styles["game-dossier__sector-description"]}>
                      {t(section.description)}
                    </p>
                    {entryNames.length > 0 && (
                      <ul className={styles["game-dossier__sector-entries"]}>
                        {entryNames.slice(0, PREVIEW_COUNT).map((name) => (
                          <li
                            key={name}
                            className={styles["game-dossier__sector-entry"]}
                          >
                            {t(name)}
                          </li>
                        ))}
                        {entryNames.length > PREVIEW_COUNT && (
                          <li className={styles["game-dossier__sector-entry"]}>
                            {t("y {n} más", {
                              n: entryNames.length - PREVIEW_COUNT,
                            })}
                          </li>
                        )}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>

      <footer className={styles["game-dossier__footer"]}>
        <span className={styles["game-dossier__barcode"]} aria-hidden="true" />
        <p>{t("Registro {id}", { id: game.id })}</p>
        <p className={styles["game-dossier__sources"]}>
          {game.sources.length}{" "}
          {game.sources.length === 1 ? t("fuente") : t("fuentes")}
        </p>
      </footer>
    </article>
  );
}
