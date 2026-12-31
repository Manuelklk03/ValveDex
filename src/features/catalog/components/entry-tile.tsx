"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "@/components/ui/link";
import type { ReactNode } from "react";
import { useTeam } from "@/components/ui/team-scope";
import { useHoverFocus } from "@/components/ui/use-hover-focus";
import { localizeNumbers } from "@/features/catalog/get-entry-facts";
import { useLocale, useT } from "@/lib/i18n/client";
import styles from "./entry-tile.module.css";

// El modelo 3D se descarga la primera vez que se activa una ficha; después, solo gira mientras está activa
const ModelSpinner = dynamic(() => import("@/components/ui/model-spinner"), {
  ssr: false,
});

// Iniciales de un nombre («Revólver .357» → «R», «Cañón tau» → «CT») para la placa de las fichas sin imagen
function getInitials(name: string): string {
  const words = name.split(/\s+/).filter((word) => /^[\p{L}\p{N}]/u.test(word));

  return (words.length > 1 ? words.slice(0, 2) : words)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

type EntryTileProps = {
  href: string;
  name: string;
  summary: string;
  image?: { src: string; width: number; height: number };
  // Dibujo de línea del juego (teñido) para las fichas sin imagen: modos, equipos y personajes
  fallbackIcon?: string;
  // Imagen de cada equipo (RED/BLU) cuando hay una variante; si falta la del equipo elegido, vale `image`
  teamImages?: Record<string, { src: string; width: number; height: number }>;
  // Las capturas (mapas) llenan el marco; los renders con fondo transparente se ajustan enteros
  isCapture?: boolean;
  model?: string;
  facts: { label: string; value: string }[];
  // Equipos en los que se ve la ficha, separados por espacios; sin él, se ve en todos (los oculta team-scope.module.css)
  teams?: string;
  // Contenido extra bajo el resumen, como el desplegable de construcciones del Engineer
  children?: ReactNode;
  // Pieza de un mundo de Half-Life: sin marco de tarjeta, el objeto flota sobre la luz del juego
  world?: boolean;
};

// Ficha de un apartado: render o captura grande, datos clave y, si hay modelo, el arma o criatura girando al activarla
export function EntryTile({
  href,
  name,
  summary,
  image,
  fallbackIcon,
  teamImages,
  isCapture = false,
  model,
  facts,
  teams,
  children,
  world = false,
}: EntryTileProps) {
  const { active, everActive, reduceMotion, handlers } = useHoverFocus();
  const team = useTeam()?.team;
  const t = useT();
  const locale = useLocale();
  const shownImage = (team && teamImages?.[team.id]) || image;
  // Un solo lienzo WebGL activo a la vez: se desmonta al soltar la ficha
  const showModel = Boolean(model) && active && everActive;

  return (
    <li
      className={[
        styles["entry-tile"],
        active && styles["entry-tile--active"],
        world && styles["entry-tile--world"],
      ]
        .filter(Boolean)
        .join(" ")}
      data-teams={teams}
      onPointerEnter={handlers.onPointerEnter}
      onPointerLeave={handlers.onPointerLeave}
      onFocus={handlers.onFocus}
      onBlur={handlers.onBlur}
    >
      <div className={styles["entry-tile__media"]} aria-hidden="true">
        {shownImage && (
          <Image
            src={shownImage.src}
            alt=""
            fill
            sizes="(min-width: 64rem) 25vw, (min-width: 40rem) 45vw, 90vw"
            className={
              shownImage.src.startsWith("/images/campaigns/")
                ? `${styles["entry-tile__image"]} ${styles["entry-tile__image--capture"]} ${styles["entry-tile__image--poster"]}`
                : isCapture
                  ? `${styles["entry-tile__image"]} ${styles["entry-tile__image--capture"]}`
                  : styles["entry-tile__image"]
            }
          />
        )}
        {!shownImage && fallbackIcon && (
          <span
            className={styles["entry-tile__icon"]}
            style={{
              maskImage: `url(${fallbackIcon})`,
              WebkitMaskImage: `url(${fallbackIcon})`,
            }}
          />
        )}
        {!shownImage && !fallbackIcon && !model && (
          <span className={styles["entry-tile__plate"]}>
            {getInitials(t(name))}
          </span>
        )}
        {showModel && model && (
          <div className={styles["entry-tile__model"]}>
            <ModelSpinner src={model} tilt={0.35} active={!reduceMotion} />
          </div>
        )}
        {model && <span className={styles["entry-tile__badge"]}>3D</span>}
      </div>

      <div className={styles["entry-tile__body"]}>
        <h2 className={styles["entry-tile__title"]}>
          <Link href={href} className={styles["entry-tile__link"]}>
            {t(name)}
          </Link>
        </h2>
        {facts.length > 0 && (
          <ul className={styles["entry-tile__facts"]}>
            {facts.map((fact) => (
              <li key={fact.label} className={styles["entry-tile__fact"]}>
                <span>{t(fact.label)}</span>{" "}
                {localizeNumbers(t(fact.value), locale)}
              </li>
            ))}
          </ul>
        )}
        <p className={styles["entry-tile__summary"]}>{t(summary)}</p>
        {children}
        <span className={styles["entry-tile__open"]} aria-hidden="true">
          {t("Abrir ficha →")}
        </span>
      </div>
    </li>
  );
}
