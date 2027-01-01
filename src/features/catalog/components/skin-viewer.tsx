"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { ViewerHelp } from "@/components/ui/viewer-help";
import { knifeModels } from "@/data/cs-knives";
import { csMounts } from "@/data/cs-mounts";
import { csModels, type Skin } from "@/data/cs-skins";
import { useLocale, useT } from "@/lib/i18n/client";
import { InspectViewer } from "./inspect-viewer";
import styles from "./skin-viewer.module.css";
import type { Sticker } from "./weapon-canvas";

// Three.js solo se descarga en las fichas que lo usan
const WeaponCanvas = dynamic(() => import("./weapon-canvas"), { ssr: false });

type SkinViewerProps = {
  // La imagen de serie, por si no hay 3D
  children: ReactNode;
  weapon: string;
  entryName: string;
  skins: Skin[];
  // Solo Counter-Strike 2 tiene llaveros
  keychains?: Skin[];
  cs2?: boolean;
  stickers: Skin[];
  // Ficha «Cuchillo»: varios modelos para elegir; el arma y las skins son las del elegido
  knives?: { model: string; name: string; skins: Skin[] }[];
};

// Como en el juego, unas pocas por arma
const MAX_STICKERS = 5;

// Los cinco estados del juego y cuánta pintura se salta en cada uno
const WEAR = [
  ["Recién fabricado", 0],
  ["Casi nuevo", 0.08],
  ["Algo desgastado", 0.2],
  ["Bastante desgastado", 0.36],
  ["Deplorable", 0.6],
] as const;

// Selector de aspecto de un arma de Counter-Strike: skin, contador StatTrak y llavero
export function SkinViewer({
  children,
  weapon: ownWeapon,
  entryName,
  skins: ownSkins,
  knives,
  keychains = [],
  stickers,
  cs2,
}: SkinViewerProps) {
  const t = useT();
  const locale = useLocale();
  const [skin, setSkin] = useState<Skin>();
  const [state, setState] = useState(0);
  const [chain, setChain] = useState<Skin>();
  const [stattrak, setStattrak] = useState(false);
  const [nametag, setNametag] = useState("");
  const [sticker, setSticker] = useState<Skin>();
  const [placed, setPlaced] = useState<Sticker[]>([]);
  const [tab, setTab] = useState(knives ? "knife" : "skin");
  const [knife, setKnife] = useState(0);
  const weapon = knives ? knives[knife].model : ownWeapon;
  const skins = knives ? knives[knife].skins : ownSkins;
  const [inspecting, setInspecting] = useState(false);
  // Los cuchillos de CS:GO no traen punto para el StatTrak y ningún cuchillo admite pegatinas
  const counter = !knives || Boolean(cs2) || weapon in csMounts;
  const tabs = [
    ...(knives ? [["knife", t("Cuchillo")]] : []),
    ["skin", "Skin"],
    ...(keychains.length > 0 ? [["keychain", t("Llavero")]] : []),
    ...(knives
      ? []
      : [["stickers", `${t("Pegatinas")} ${placed.length}/${MAX_STICKERS}`]]),
    ["name", t("Nombre")],
  ];
  const name = ([en, es]: Skin) => (locale === "en" ? en : es);
  const [material] = csModels[weapon] ?? knifeModels[weapon];
  const amount = WEAR[state][1];
  const wear =
    skin?.[5] && amount
      ? { mask: `/models/skins/wear/${weapon}.webp`, amount }
      : undefined;
  const still = skin ? (
    <Image
      src={skin[2]}
      alt={`${t(entryName)}, ${name(skin)}`}
      width={skin[3]}
      height={skin[4]}
      className={styles["skin-viewer__image"]}
    />
  ) : (
    children
  );

  return (
    <div className={styles["skin-viewer"]}>
      <div className={styles["skin-viewer__main"]}>
        {inspecting && (
          <InspectViewer
            cs2={cs2}
            weapon={weapon}
            entryName={entryName}
            skin={skin?.[5]}
            wear={wear}
            stattrak={stattrak}
            nametag={nametag.trim()}
            keychain={chain?.[2]}
            stickers={placed}
          />
        )}
        <div className={styles["skin-viewer__stage"]} hidden={inspecting}>
          {!inspecting && (
            <WeaponCanvas
              cs2={cs2}
              model={`/models/${cs2 ? "cs2" : "skins"}/${weapon}.glb`}
              material={cs2 ? "legacy*" : material}
              weapon={weapon}
              skin={skin?.[5]}
              wear={wear}
              keychain={chain?.[2]}
              stattrak={stattrak}
              nametag={nametag.trim()}
              stickers={placed}
              sticker={sticker?.[2]}
              onStick={(next) =>
                setPlaced((all) => [...all, next].slice(-MAX_STICKERS))
              }
              label={`${t("Modelo 3D de")} ${t(entryName)}`}
              fallback={still}
            />
          )}
        </div>
        {!inspecting &&
          (sticker ? (
            <p className={styles["skin-viewer__hint"]}>
              {t("Haz clic en el arma (o pulsa Intro) para pegarla")}
            </p>
          ) : (
            <ViewerHelp />
          ))}
      </div>
      <div className={styles["skin-viewer__panel"]}>
        <button
          type="button"
          className={styles["skin-viewer__tab"]}
          aria-pressed={inspecting}
          onClick={() => {
            setInspecting((on) => !on);
            setSticker(undefined);
          }}
        >
          {t("Inspeccionar")}
        </button>

        <div
          className={styles["skin-viewer__tabs"]}
          hidden={inspecting && !cs2}
        >
          {tabs
            .filter(([id]) => !inspecting || id !== "stickers")
            .map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={styles["skin-viewer__tab"]}
                aria-pressed={tab === id}
                onClick={() => {
                  setTab(id);
                  // Fuera de la pestaña de pegatinas, un clic en el arma ya no pega nada
                  if (id !== "stickers") setSticker(undefined);
                }}
              >
                {label}
              </button>
            ))}
          {counter && (
            <label className={styles["skin-viewer__tab"]}>
              <input
                type="checkbox"
                checked={stattrak}
                onChange={(event) => setStattrak(event.target.checked)}
              />
              StatTrak™
            </label>
          )}
        </div>

        {tab === "name" && (!inspecting || cs2) && (
          <input
            className={styles["skin-viewer__name"]}
            value={nametag}
            maxLength={20}
            aria-label={t("Etiqueta de nombre")}
            placeholder={t("Ponle nombre al arma")}
            onChange={(event) => setNametag(event.target.value)}
          />
        )}

        {knives && (
          <fieldset
            className={styles["skin-viewer__row"]}
            hidden={tab !== "knife" && (!inspecting || Boolean(cs2))}
          >
            <legend className="sr-only">{t("Cuchillo")}</legend>
            {knives.map((option, index) => (
              <label key={option.model} className={styles["skin-viewer__chip"]}>
                <input
                  type="radio"
                  name={`knife-${entryName}`}
                  checked={knife === index}
                  onChange={() => {
                    setKnife(index);
                    setSkin(undefined);
                  }}
                />
                {t(option.name)}
              </label>
            ))}
          </fieldset>
        )}

        <fieldset
          className={styles["skin-viewer__row"]}
          hidden={tab !== "skin" && (!inspecting || Boolean(cs2))}
        >
          <legend className="sr-only">Skin</legend>
          {[undefined, ...skins].map((option) => (
            <label
              key={option?.[2] ?? ""}
              className={styles["skin-viewer__chip"]}
            >
              <input
                type="radio"
                name={`skin-${entryName}`}
                checked={skin === option}
                onChange={() => setSkin(option)}
              />
              {option ? name(option) : t("De serie")}
            </label>
          ))}
        </fieldset>

        {skin && (inspecting || tab === "skin") && (
          <label className={styles["skin-viewer__tab"]}>
            {t("Desgaste")}
            <select
              value={state}
              onChange={(event) => setState(Number(event.target.value))}
            >
              {WEAR.map(([label], index) => (
                <option key={label} value={index}>
                  {t(label)}
                </option>
              ))}
            </select>
          </label>
        )}

        {keychains.length > 0 && (
          <fieldset
            className={styles["skin-viewer__row"]}
            hidden={(inspecting && !cs2) || tab !== "keychain"}
          >
            <legend className="sr-only">{t("Llavero")}</legend>
            {[undefined, ...keychains].map((option) => (
              <label
                key={option?.[2] ?? ""}
                className={styles["skin-viewer__chip"]}
              >
                <input
                  type="radio"
                  name={`keychain-${entryName}`}
                  checked={chain === option}
                  onChange={() => setChain(option)}
                />
                {option ? name(option) : t("Sin llavero")}
              </label>
            ))}
          </fieldset>
        )}

        <fieldset
          className={styles["skin-viewer__row"]}
          hidden={inspecting || tab !== "stickers"}
        >
          <legend className="sr-only">{t("Pegatinas")}</legend>
          {stickers.map((option) => (
            <button
              key={option[2]}
              type="button"
              className={styles["skin-viewer__sticker"]}
              aria-pressed={sticker === option}
              aria-label={name(option)}
              title={name(option)}
              onClick={() =>
                setSticker(sticker === option ? undefined : option)
              }
            >
              <Image
                src={option[2]}
                alt=""
                width={option[3]}
                height={option[4]}
              />
            </button>
          ))}
          {placed.length > 0 && (
            <button
              type="button"
              className={styles["skin-viewer__chip"]}
              onClick={() => setPlaced([])}
            >
              {t("Quitar pegatinas")}
            </button>
          )}
        </fieldset>
      </div>
    </div>
  );
}
