"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { SceneBoundary } from "@/components/ui/scene-boundary";
import { tf2Anchors } from "@/data/tf2-anchors";
import { tf2WeaponEffects } from "@/data/tf2-cosmetics";
import type { Tf2Weapon } from "@/data/tf2-weapons";
import { useLocale, useT } from "@/lib/i18n/client";
import type { UnusualKind } from "./unusual-effect";
import { ChipRadios } from "./chip-radios";
import { ViewerHelp } from "@/components/ui/viewer-help";
import styles from "./skin-viewer.module.css";

const InspectCanvas = dynamic(() => import("./inspect-canvas"), { ssr: false });

type Tf2ViewerProps = {
  // La imagen o el visor de siempre
  children: ReactNode;
  weapon: Tf2Weapon;
  entryName: string;
};

// Nombre de cada matabots en el juego → en español
const BOTS: Record<string, string> = {
  "Silver Botkiller Mk.I": "Mata-robots plata Mk.I",
  "Gold Botkiller Mk.I": "Mata-robots oro Mk.I",
  "Rust Botkiller Mk.I": "Mata-robots óxido Mk.I",
  "Blood Botkiller Mk.I": "Mata-robots sangre Mk.I",
  "Carbonado Botkiller Mk.I": "Mata-robots carbonado Mk.I",
  "Diamond Botkiller Mk.I": "Mata-robots diamante Mk.I",
  "Silver Botkiller Mk.II": "Mata-robots plata Mk.II",
  "Gold Botkiller Mk.II": "Mata-robots oro Mk.II",
};

const file = (path: string) => `/models/tf2/${path}.glb`;

// Variantes de un arma de TF2 (australium, matabots, festivizada) y su inspección, con las combinaciones del juego
export function Tf2Viewer({ children, weapon, entryName }: Tf2ViewerProps) {
  const t = useT();
  const locale = useLocale();
  const [effect, setEffect] = useState<UnusualKind | "">("");
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("orbit");
  const [variant, setVariant] = useState("");
  const [festive, setFestive] = useState(false);
  const [play, setPlay] = useState(0);

  // Solo las armas con puntos de efecto en su modelo pueden ser inusuales
  const anchors = tf2Anchors[weapon.model];
  const bot = weapon.bots?.find(([label]) => label === variant);
  const lit = festive && !bot && weapon.festive;
  const model = file(
    `weapons/${variant === "gold" ? weapon.gold : weapon.model}`,
  );
  const extras = [
    ...(lit ? [file(`festive/${weapon.festive}`)] : []),
    ...(bot ? [file(`heads/${bot[1]}`)] : []),
  ];
  const inspecting = view === "inspect" && weapon.slot !== null;
  const variants: [string, string][] = [
    ["", t("De serie")],
    ...(weapon.gold ? [["gold", "Australium"] as [string, string]] : []),
    ...(weapon.bots ?? []).map(
      ([label]) => [label, t(BOTS[label])] as [string, string],
    ),
  ];

  return (
    <div className={styles["skin-viewer"]}>
      <button
        type="button"
        className={styles["skin-viewer__tab"]}
        aria-pressed={open}
        onClick={() => setOpen((on) => !on)}
      >
        {t("Variantes e inspección")}
      </button>

      {!open && children}

      {open && (
        <>
          <div
            className={styles["skin-viewer__eye"]}
            aria-label={`${t("Modelo 3D de")} ${t(entryName)}`}
            role="group"
          >
            <SceneBoundary>
              <InspectCanvas
                driver={inspecting ? file(`arms/${weapon.arms}`) : model}
                followers={inspecting ? [model, ...extras] : extras}
                clip={inspecting ? weapon.slot! : undefined}
                play={play}
                shiny={variant === "gold" ? model : undefined}
                effect={effect || undefined}
                anchors={anchors}
              />
            </SceneBoundary>
          </div>
          {!inspecting && <ViewerHelp />}
          {/* Una sola barra: vista, variante y luces */}
          <div className={styles["skin-viewer__bar"]}>
            {weapon.slot !== null && (
              <ChipRadios
                legend={t("Vista")}
                options={[
                  ["orbit", t("Girar")],
                  ["inspect", t("Inspeccionar")],
                ]}
                selected={view}
                onSelect={setView}
              />
            )}
            {inspecting && (
              <button
                type="button"
                className={styles["skin-viewer__chip"]}
                aria-label={t("Repetir inspección")}
                title={t("Repetir inspección")}
                onClick={() => setPlay((times) => times + 1)}
              >
                ↻
              </button>
            )}
            {variants.length > 1 && (
              <select
                className={styles["skin-viewer__select"]}
                aria-label={t("Variante")}
                value={variant}
                onChange={(event) => setVariant(event.target.value)}
              >
                {variants.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            )}
            {!inspecting && anchors && (
              <select
                className={styles["skin-viewer__select"]}
                aria-label={t("Efecto inusual")}
                value={effect}
                onChange={(event) =>
                  setEffect(event.target.value as UnusualKind | "")
                }
              >
                <option value="">{t("Sin efecto inusual")}</option>
                {tf2WeaponEffects.map(([id, english, spanish]) => (
                  <option key={id} value={id}>
                    {locale === "en" ? english : spanish}
                  </option>
                ))}
              </select>
            )}
            {weapon.festive && (
              <label
                className={styles["skin-viewer__chip"]}
                title={
                  bot ? t("Los matabots no se pueden festivizar") : undefined
                }
              >
                <input
                  type="checkbox"
                  checked={Boolean(lit)}
                  disabled={Boolean(bot)}
                  aria-describedby={bot ? "no-festive" : undefined}
                  onChange={(event) => setFestive(event.target.checked)}
                />
                {t("Festivizada")}
              </label>
            )}
            {weapon.festive && bot && (
              <span id="no-festive" className="sr-only">
                {t("Los matabots no se pueden festivizar")}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
