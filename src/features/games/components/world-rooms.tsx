import Image from "next/image";
import Link from "@/components/ui/link";
import { getT } from "@/lib/i18n/server";
import type { CSSProperties } from "react";
import type { DossierTransition } from "@/domain/dossier-transition";
import type { LineIcon } from "@/data/universe-art";
import type { SectionPreview } from "../get-game-overview";
import {
  translateStatusLabel,
  type SectionStatus,
} from "../get-section-statuses";
import { RoomModel } from "./room-model";
import styles from "./world-rooms.module.css";

// Nombres de fichas que se ven en cada sala; el resto se resume en «y N más»
const PREVIEW_COUNT = 4;

// Giros pequeños para que dos salas seguidas con el mismo dibujo no se vean idénticas
const ICON_TILTS = [-4, 3, -2, 5];

// El dibujo de línea es una máscara (trazo negro con alfa) que se tiñe con el color de la sala
function iconStyle(icon: LineIcon, index: number): CSSProperties {
  return {
    maskImage: `url(${icon.src})`,
    WebkitMaskImage: `url(${icon.src})`,
    aspectRatio: `${icon.width} / ${icon.height}`,
    rotate: `${ICON_TILTS[index % ICON_TILTS.length]}deg`,
  };
}

type WorldRoomsProps = {
  gameName: string;
  // Ruta del hub; cada sala enlaza a `${hubHref}/${slug del apartado}`
  hubHref: string;
  statuses: SectionStatus[];
  previews: Record<string, SectionPreview>;
  // Escena del juego para las salas sin foto propia (el lore)
  fallbackScene?: string;
  // Dibujos de línea del juego para las salas sin imagen ni modelo: cada sala toma uno, tintado con su color
  fallbackIcons?: LineIcon[];
  // Glifo propio de cada apartado (por id): tiene prioridad sobre el dibujo del juego, que repite siempre la misma silueta
  sectionGlyphs?: Partial<Record<string, LineIcon>>;
  // Tono de las salas: claras (paneles blancos de Aperture), de cartel (papel crema de Mann Co.) o, sin indicar, las
  // oscuras de Half-Life
  tone?: "light" | "poster";
  // Entrada animada del juego: la misma del dossier, ahora al cruzar a cada sala
  transition?: {
    name: DossierTransition;
    title: string;
    label?: string;
  };
};

// Los apartados de un juego de Half-Life como salas: cada una es una franja a todo el ancho con la foto real de sus
// fichas, su número, sus nombres y una entrada que lleva al apartado con la animación del juego
export async function WorldRooms({
  gameName,
  hubHref,
  statuses,
  previews,
  fallbackScene,
  fallbackIcons,
  sectionGlyphs,
  tone,
  transition,
}: WorldRoomsProps) {
  const t = await getT();
  const transitionProps = transition
    ? {
        "data-elevator": transition.name,
        "data-elevator-title": t(transition.title),
        "data-elevator-label": transition.label && t(transition.label),
      }
    : {};

  return (
    <ol
      className={
        tone
          ? `${styles["world-rooms"]} ${styles[`world-rooms--${tone}`]}`
          : styles["world-rooms"]
      }
      aria-label={t("Apartados de {name}", { name: t(gameName) })}
    >
      {statuses.map((status, index) => {
        const { section, entryNames, isAvailable } = status;
        const preview = previews[section.id];
        const roomIcon =
          sectionGlyphs?.[section.id] ??
          (fallbackIcons?.length
            ? fallbackIcons[index % fallbackIcons.length]
            : undefined);
        const thumbnail = preview?.thumbnail;
        const className = [
          styles["world-room"],
          styles[`world-room--${section.id}`],
          !isAvailable && styles["world-room--empty"],
          index % 2 === 1 && styles["world-room--flip"],
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <li key={section.id} className={className}>
            <div className={styles["world-room__scene"]} aria-hidden="true">
              {thumbnail ? (
                <Image
                  src={thumbnail.src}
                  alt=""
                  fill
                  sizes="(min-width: 64rem) 55vw, 100vw"
                  className={
                    preview.isCapture
                      ? styles["world-room__capture"]
                      : styles["world-room__render"]
                  }
                />
              ) : (
                <>
                  {fallbackScene && (
                    <Image
                      src={fallbackScene}
                      alt=""
                      fill
                      sizes="(min-width: 64rem) 55vw, 100vw"
                      className={`${styles["world-room__capture"]} ${styles["world-room__capture--dim"]}`}
                    />
                  )}
                  {roomIcon && (
                    <span
                      className={styles["world-room__icon"]}
                      style={iconStyle(roomIcon, index)}
                    />
                  )}
                </>
              )}
              {preview?.model && <RoomModel src={preview.model} />}
            </div>

            <div className={styles["world-room__body"]}>
              <span className={styles["world-room__index"]} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {isAvailable ? (
                <Link
                  href={`${hubHref}/${section.slug}`}
                  className={styles["world-room__link"]}
                  {...transitionProps}
                >
                  {t(section.name)}
                </Link>
              ) : (
                <span className={styles["world-room__name"]}>
                  {t(section.name)}
                </span>
              )}
              <p className={styles["world-room__description"]}>
                {t(section.description)}
              </p>
              <p className={styles["world-room__count"]}>
                {translateStatusLabel(status, t)}
              </p>

              {entryNames.length > 0 && (
                <ul className={styles["world-room__entries"]}>
                  {entryNames.slice(0, PREVIEW_COUNT).map((name) => (
                    <li key={name} className={styles["world-room__entry"]}>
                      {t(name)}
                    </li>
                  ))}
                  {entryNames.length > PREVIEW_COUNT && (
                    <li className={styles["world-room__entry"]}>
                      {t("y {n} más", {
                        n: entryNames.length - PREVIEW_COUNT,
                      })}
                    </li>
                  )}
                </ul>
              )}

              {isAvailable && (
                <span
                  className={styles["world-room__enter"]}
                  aria-hidden="true"
                >
                  {t("Entrar")}{" "}
                  <span className={styles["world-room__arrow"]}>→</span>
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
