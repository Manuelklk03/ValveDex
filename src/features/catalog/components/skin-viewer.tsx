"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { Skin } from "@/data/cs-skins";
import { useLocale, useT } from "@/lib/i18n/client";
import styles from "./skin-viewer.module.css";

type SkinViewerProps = {
  // El arma de serie (imagen o visor 3D)
  children: ReactNode;
  entryName: string;
  skins: Skin[];
  // Solo Counter-Strike 2 tiene llaveros
  keychains?: Skin[];
};

// Selector de aspecto de un arma de Counter-Strike: skin, contador StatTrak y llavero
export function SkinViewer({
  children,
  entryName,
  skins,
  keychains = [],
}: SkinViewerProps) {
  const t = useT();
  const locale = useLocale();
  const [skin, setSkin] = useState<Skin>();
  const [chain, setChain] = useState<Skin>();
  const [stattrak, setStattrak] = useState(false);
  const name = ([en, es]: Skin) => (locale === "en" ? en : es);

  return (
    <div className={styles["skin-viewer"]}>
      <div className={styles["skin-viewer__stage"]}>
        {skin ? (
          <Image
            src={skin[2]}
            alt={`${t(entryName)}, ${name(skin)}`}
            width={skin[3]}
            height={skin[4]}
            className={styles["skin-viewer__image"]}
          />
        ) : (
          children
        )}
        {chain && (
          <Image
            key={chain[2]}
            src={chain[2]}
            alt={`${t("Llavero")}: ${name(chain)}`}
            width={chain[3]}
            height={chain[4]}
            className={styles["skin-viewer__keychain"]}
          />
        )}
        {stattrak && (
          <p className={styles["skin-viewer__counter"]} aria-hidden="true">
            <small>StatTrak™</small>001337
          </p>
        )}
      </div>

      <fieldset className={styles["skin-viewer__row"]}>
        <legend>Skin</legend>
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

      {keychains.length > 0 && (
        <fieldset className={styles["skin-viewer__row"]}>
          <legend>{t("Llavero")}</legend>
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

      <label className={styles["skin-viewer__chip"]}>
        <input
          type="checkbox"
          checked={stattrak}
          onChange={(event) => setStattrak(event.target.checked)}
        />
        StatTrak™
      </label>
    </div>
  );
}
