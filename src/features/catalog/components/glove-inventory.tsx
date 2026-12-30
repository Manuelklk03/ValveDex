"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import {
  cs2Sleeves,
  csGloves,
  csPaintOnlyGloves,
  csSleeves,
  type ArmsTeam,
} from "@/data/cs-arms";
import { csGlovePaints } from "@/data/cs-glove-paints";
import { csModels } from "@/data/cs-skins";
import { useLocale, useT } from "@/lib/i18n/client";
import styles from "./glove-inventory.module.css";

// Three.js y los modelos solo se descargan cuando el inventario está en pantalla
const InspectCanvas = dynamic(() => import("./inspect-canvas"), { ssr: false });

// Armas con las que se pueden mirar los guantes: su animación de inspección es distinta
const weapons: [model: string, label: string][] = [
  ["ak47", "AK-47"],
  ["m4a1_silencer", "M4A1-S"],
  ["awp", "AWP"],
  ["deagle", "Desert Eagle"],
  ["glock", "Glock-18"],
  ["usp_silencer", "USP-S"],
  // Con los cuchillos se ven las manos casi enteras
  ["knife_default_t", "Cuchillo de serie"],
  ["knife_karam", "Karambit"],
  ["knife_bayonet", "Bayoneta"],
  ["knife_m9_bay", "Bayoneta M9"],
  ["knife_butterfly", "Cuchillo mariposa"],
  ["knife_flip", "Cuchillo plegable"],
  ["knife_gut", "Cuchillo destripador"],
  ["knife_tactical", "Cuchillo de cazador"],
];

// En CS2 se puede mirar además solo las manos, con la animación que el juego usa para los guantes. Sus cuchillos aún
// no están exportados
const cs2Weapons: typeof weapons = [
  ["gloves-only", "Solo los guantes"],
  ...weapons.filter(([model]) => !model.startsWith("knife_")),
];

const file = (path: string) => `/models/inspect/${path}.glb`;

// Como el inventario del juego: los guantes en una rejilla y el elegido, inspeccionándose al lado
export function GloveInventory({ cs2 = false }: { cs2?: boolean }) {
  const t = useT();
  const locale = useLocale();
  const [glove, setGlove] = useState(csGloves[0][0]);
  const [paint, setPaint] = useState<string>();
  const [team, setTeam] = useState<ArmsTeam>("t");
  const [sleeve, setSleeve] = useState(0);
  // Cada juego, sus modelos, sus brazos y sus armas
  const sleeves = cs2 ? cs2Sleeves : csSleeves;
  const choices = cs2 ? cs2Weapons : weapons;
  const [weapon, setWeapon] = useState(choices[0][0]);
  const [play, setPlay] = useState(0);
  // Los cuchillos no tienen skins que pintar
  const material = cs2 ? "legacy" : csModels[weapon]?.[0];
  const label = csGloves.find(([value]) => value === glove)?.[1] ?? "";

  const paints = csGlovePaints.filter(([, model]) => model === glove);
  const pick = (model: string) => {
    setGlove(model);
    // Sin textura propia, se entra ya con su primera pintura
    setPaint(
      csPaintOnlyGloves.has(model)
        ? csGlovePaints.find(([, owner]) => owner === model)?.[0]
        : undefined,
    );
  };

  return (
    <section
      className={styles["glove-inventory"]}
      aria-label={t("Inventario de guantes")}
    >
      <ul className={styles["glove-inventory__grid"]}>
        {csGloves.map(([value, name]) => (
          <li key={value}>
            <button
              type="button"
              className={styles["glove-inventory__item"]}
              aria-pressed={value === glove}
              onClick={() => pick(value)}
            >
              <Image
                src={`/images/gloves/models/${value}.webp`}
                alt=""
                width={200}
                height={160}
              />
              <span>{t(name)}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className={styles["glove-inventory__view"]}>
        <div
          className={styles["glove-inventory__stage"]}
          role="img"
          aria-label={`${t("Inspección en primera persona de")} ${t(label)}`}
        >
          <InspectCanvas
            driver={cs2 ? `/models/cs2/${weapon}.glb` : file(weapon)}
            followers={
              cs2
                ? [
                    `/models/cs2/sleeves/${sleeves[team][sleeve][0]}.glb`,
                    `/models/cs2/gloves/${glove}.glb`,
                  ]
                : [
                    file(`arms/${sleeves[team][sleeve][0]}`),
                    file(`arms/${glove}`),
                  ]
            }
            clip="inspect"
            material={material}
            play={play}
            gloveSkin={paint && `/models/inspect/paints/${paint}.webp`}
          />
        </div>
        {paints.length > 0 && (
          <ul
            className={styles["glove-inventory__paints"]}
            aria-label={t("Pinturas")}
          >
            {(csPaintOnlyGloves.has(glove)
              ? paints
              : [undefined, ...paints]
            ).map((option) => (
              <li key={option?.[0] ?? ""}>
                <button
                  type="button"
                  className={styles["glove-inventory__item"]}
                  aria-pressed={paint === option?.[0]}
                  onClick={() => setPaint(option?.[0])}
                >
                  <Image
                    src={
                      option
                        ? `/images/gloves/${cs2 ? "cs2" : "paints"}/${option[0]}.webp`
                        : `/images/gloves/models/${glove}.webp`
                    }
                    alt=""
                    width={200}
                    height={150}
                  />
                  <span>
                    {option ? option[locale === "en" ? 2 : 3] : t("De serie")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className={styles["glove-inventory__controls"]}>
          <label>
            {t("Bando")}
            <select
              value={team}
              onChange={(event) => {
                setTeam(event.target.value as ArmsTeam);
                // Cada bando tiene sus mangas: se vuelve a la primera
                setSleeve(0);
              }}
            >
              <option value="t">{t("Terroristas")}</option>
              <option value="ct">{t("Antiterroristas")}</option>
            </select>
          </label>
          <label>
            {t("Brazos")}
            <select
              value={sleeve}
              onChange={(event) => setSleeve(Number(event.target.value))}
            >
              {sleeves[team].map(([value, name], index) => (
                <option key={value} value={index}>
                  {t(name)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Inspeccionar con")}
            <select
              value={weapon}
              onChange={(event) => setWeapon(event.target.value)}
            >
              {choices.map(([value, name]) => (
                <option key={value} value={value}>
                  {t(name)}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => setPlay((times) => times + 1)}>
            {t("Repetir inspección")}
          </button>
        </div>
      </div>
    </section>
  );
}
