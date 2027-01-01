import Image from "next/image";
import type { ReactNode } from "react";
import { bannerVoices, defaultBannerVoice } from "@/data/section-banner-voices";
import type { BannerSection } from "@/data/section-banner-voices";
import type { LineIcon } from "@/data/universe-art";
import type { BannerTone } from "@/domain/theme";
import type { MediaAsset } from "@/domain/media-asset";
import { getT } from "@/lib/i18n/server";
import styles from "./section-banner.module.css";

type SectionBannerProps = {
  // Cada apartado tiene su propia composición (armero, plano, expedientes…)
  sectionId: BannerSection;
  title: string;
  summary: string;
  // Etiqueta sobre el título, por ejemplo el nombre del juego
  label: string;
  // «12 fichas», «3 párrafos»…
  count: ReactNode;
  breadcrumb: ReactNode;
  // Imágenes reales del apartado, ya elegidas y en orden; solo adornan (las fichas están debajo)
  previews: MediaAsset[];
  // Dibujo de línea del apartado en esta saga
  glyph?: LineIcon;
  // Oscuro o claro (paneles blancos de Aperture en Portal): lo decide el tema del juego
  tone?: BannerTone;
  // Variante del dossier del juego: su vocabulario, su material y su detalle propios
  variant?: string;
  backdrop?: string;
};

// Rótulo y numeración de cada sala: «Sala 02» en todos los juegos, salvo que el juego tenga su palabra
const roomNumbers: Record<BannerSection, string> = {
  maps: "02",
  weapons: "03",
  characters: "04",
  enemies: "05",
  trivia: "06",
  "easter-eggs": "07",
  modes: "08",
  teams: "09",
  gloves: "10",
  cosmetics: "11",
  taunts: "12",
};

// «Modos» y «Equipos» no tienen composición propia: toman la de los planos y la de los expedientes
const compositions: Record<BannerSection, BannerSection> = {
  maps: "maps",
  weapons: "weapons",
  characters: "characters",
  enemies: "enemies",
  trivia: "trivia",
  "easter-eggs": "easter-eggs",
  modes: "maps",
  teams: "characters",
  gloves: "weapons",
  cosmetics: "weapons",
  taunts: "characters",
};

// Cabecera baja de un apartado de un mundo: no repite el arte del hub, sino que monta una pieza de su sala con los
// objetos reales del apartado. La composición depende del apartado y el vocabulario, el material y el detalle, del
// juego. Es un componente de servidor, sin JavaScript
export async function SectionBanner({
  sectionId,
  title,
  summary,
  label,
  count,
  breadcrumb,
  previews,
  glyph,
  tone = "dark",
  variant,
  backdrop,
}: SectionBannerProps) {
  const t = await getT();
  const voice = (variant && bannerVoices[variant]) || defaultBannerVoice;
  const room =
    voice.sections[sectionId] ?? defaultBannerVoice.sections[sectionId];
  const titleId = `section-banner-${sectionId}`;
  // Las piezas se colocan de 4 en 4: más de eso solo añadiría ruido
  const shown = previews.slice(0, 4);
  const gameClass = variant ? styles[`section-banner--game-${variant}`] : "";
  const className = [
    styles["section-banner"],
    styles[`section-banner--${compositions[sectionId]}`],
    tone === "light" && styles["section-banner--light"],
    gameClass,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={className} aria-labelledby={titleId}>
      {backdrop && (
        <Image
          className={styles["section-banner__backdrop"]}
          src={backdrop}
          alt=""
          fill
          sizes="100vw"
          priority
        />
      )}
      <div className={styles["section-banner__inner"]}>
        <div className={styles["section-banner__text"]}>
          <div className={styles["section-banner__crumbs"]}>{breadcrumb}</div>
          <p className={styles["section-banner__label"]}>
            {t(label)} · {t(voice.roomWord)} {roomNumbers[sectionId]}
          </p>
          <h1 id={titleId} className={styles["section-banner__title"]}>
            {title}
          </h1>
          <p className={styles["section-banner__summary"]}>{summary}</p>
          <p className={styles["section-banner__count"]}>{count}</p>
        </div>

        <div className={styles["section-banner__stage"]} aria-hidden="true">
          {glyph && (
            <span
              className={styles["section-banner__glyph"]}
              style={{ maskImage: `url(${glyph.src})` }}
            />
          )}
          <span className={styles["section-banner__sign"]}>{t(room.sign)}</span>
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
          <span className={styles["section-banner__note"]}>{t(room.note)}</span>
        </div>
      </div>
    </section>
  );
}
