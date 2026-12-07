import Image from "next/image";
import type { ReactNode } from "react";
import type { GameSectionId } from "@/domain/game-section";
import type { MediaAsset } from "@/domain/media-asset";
import styles from "./section-banner.module.css";

type SectionBannerTone = "dark" | "light";

type SectionBannerProps = {
  // Cada apartado tiene su propia composición (armero, plano, expedientes…)
  sectionId: Exclude<GameSectionId, "lore">;
  title: string;
  summary: string;
  // Etiqueta sobre el título, por ejemplo el nombre del juego
  label: string;
  // «12 fichas», «3 párrafos»…
  count: ReactNode;
  breadcrumb: ReactNode;
  // Imágenes reales del apartado, ya elegidas y en orden; solo adornan (las fichas están debajo)
  previews: MediaAsset[];
  // Oscuro (Half-Life) o claro (paneles blancos de Aperture en Portal)
  tone?: SectionBannerTone;
};

// Rótulo de sala, número de sala y pie de cada composición
const rooms: Record<
  SectionBannerProps["sectionId"],
  { sign: string; room: string; note: string }
> = {
  maps: { sign: "Planos", room: "Sala 02", note: "Cartografía de campo" },
  weapons: { sign: "Armero", room: "Sala 03", note: "Material reglamentario" },
  characters: {
    sign: "Expedientes",
    room: "Sala 04",
    note: "Personal e identidades",
  },
  enemies: {
    sign: "Especímenes",
    room: "Sala 05",
    note: "Amenazas catalogadas",
  },
  trivia: { sign: "Archivo", room: "Sala 06", note: "Notas de desarrollo" },
  "easter-eggs": {
    sign: "Reservado",
    room: "Sala 07",
    note: "Material oculto",
  },
};

// Rótulos de las salas de Aperture: las cámaras de pruebas, el equipo y los sujetos
const lightRooms: Partial<
  Record<SectionBannerProps["sectionId"], { sign: string; note: string }>
> = {
  maps: { sign: "Cámaras", note: "Cámaras de pruebas" },
  weapons: { sign: "Equipo", note: "Dispositivos de pruebas" },
  characters: { sign: "Sujetos", note: "Personal y sujetos de pruebas" },
  enemies: { sign: "Seguridad", note: "Sistemas de defensa" },
  trivia: { sign: "Archivo", note: "Registros internos" },
  "easter-eggs": { sign: "Reservado", note: "Sala sin catalogar" },
};

// Cabecera baja de un apartado de un mundo (Half-Life 2 de momento): no repite el arte del hub, sino que
// monta una pieza de su sala con los objetos reales del apartado. Es un componente de servidor, sin JavaScript
export function SectionBanner({
  sectionId,
  title,
  summary,
  label,
  count,
  breadcrumb,
  previews,
  tone = "dark",
}: SectionBannerProps) {
  const room = {
    ...rooms[sectionId],
    ...(tone === "light" ? lightRooms[sectionId] : {}),
  };
  const titleId = `section-banner-${sectionId}`;
  // Las piezas se colocan de 4 en 4: más de eso solo añadiría ruido
  const shown = previews.slice(0, 4);

  return (
    <section
      className={`${styles["section-banner"]} ${styles[`section-banner--${sectionId}`]} ${tone === "light" ? styles["section-banner--light"] : ""}`}
      aria-labelledby={titleId}
    >
      <div className={styles["section-banner__inner"]}>
        <div className={styles["section-banner__text"]}>
          <div className={styles["section-banner__crumbs"]}>{breadcrumb}</div>
          <p className={styles["section-banner__label"]}>
            {label} · {room.room}
          </p>
          <h1 id={titleId} className={styles["section-banner__title"]}>
            {title}
          </h1>
          <p className={styles["section-banner__summary"]}>{summary}</p>
          <p className={styles["section-banner__count"]}>{count}</p>
        </div>

        <div className={styles["section-banner__stage"]} aria-hidden="true">
          <span className={styles["section-banner__sign"]}>{room.sign}</span>
          <ul className={styles["section-banner__pieces"]}>
            {shown.map((image, index) => (
              <li key={image.src} className={styles["section-banner__piece"]}>
                <Image
                  className={styles["section-banner__image"]}
                  src={image.src}
                  alt=""
                  width={image.width}
                  height={image.height}
                  sizes="(min-width: 64rem) 12rem, 40vw"
                  priority={index === 0}
                />
                <span className={styles["section-banner__tag"]}>
                  {String(index + 1).padStart(2, "0")}
                </span>
              </li>
            ))}
          </ul>
          <span className={styles["section-banner__note"]}>{room.note}</span>
        </div>
      </div>
    </section>
  );
}
