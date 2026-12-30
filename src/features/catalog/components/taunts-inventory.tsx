"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { tf2TauntEffects } from "@/data/tf2-cosmetics";
import { tf2TauntNames, tf2Taunts } from "@/data/tf2-taunts";
import { useLocale, useT } from "@/lib/i18n/client";
import styles from "./glove-inventory.module.css";
import type { UnusualKind } from "./unusual-effect";

// Three.js y los modelos solo se descargan cuando el inventario está en pantalla
const ActionCanvas = dynamic(() => import("./action-canvas"), { ssr: false });

const folder = "/models/taunts";

// Como los demás inventarios: la clase en la rejilla y, al lado, la burla elegida con su equipo y efecto
export function TauntsInventory() {
  const t = useT();
  const locale = useLocale();
  const [chosen, setChosen] = useState(tf2Taunts[0][0]);
  const [taunt, setTaunt] = useState(tf2Taunts[0][2][0]);
  const [team, setTeam] = useState("red");
  const [effect, setEffect] = useState<UnusualKind | "">("");
  const [cls, label, taunts, blue] =
    tf2Taunts.find(([id]) => id === chosen) ?? tf2Taunts[0];
  // No todas las clases tienen todas las burlas
  const clip = taunts.includes(taunt) ? taunt : taunts[0];
  const name = (id: string) => tf2TauntNames[id][locale === "en" ? 0 : 1];
  const textures =
    team === "blu"
      ? blue.map(([index, material]): [string, string] => [
          material,
          `${folder}/${cls}-blu-${index}.webp`,
        ])
      : undefined;
  const portrait = (id: string) =>
    `/images/entries/tf-${id === "demo" ? "demoman" : id}${team === "blu" ? "-blu" : ""}-team-fortress-2.webp`;

  return (
    <section
      className={styles["glove-inventory"]}
      aria-label={t("Inventario de burlas")}
    >
      <ul className={styles["glove-inventory__grid"]}>
        {tf2Taunts.map(([id, mercenary]) => (
          <li key={id}>
            <button
              type="button"
              className={styles["glove-inventory__item"]}
              aria-pressed={id === chosen}
              onClick={() => setChosen(id)}
            >
              <Image
                src={portrait(id)}
                alt=""
                width={200}
                height={240}
                style={{ height: "6rem", objectFit: "contain" }}
              />
              <span>{mercenary}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className={styles["glove-inventory__view"]}>
        <div
          className={styles["glove-inventory__stage"]}
          role="img"
          aria-label={`${label}: ${name(clip)}`}
        >
          <ActionCanvas
            model={`${folder}/${cls}.glb`}
            clip={clip}
            textures={textures}
            effect={effect || undefined}
            zoom={1.55}
          />
        </div>
        <div className={styles["glove-inventory__controls"]}>
          <label>
            {t("Burla")}
            <select
              value={clip}
              onChange={(event) => setTaunt(event.target.value)}
            >
              {taunts.map((id) => (
                <option key={id} value={id}>
                  {name(id)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Equipo")}
            <select
              value={team}
              onChange={(event) => setTeam(event.target.value)}
            >
              <option value="red">RED</option>
              <option value="blu">BLU</option>
            </select>
          </label>
          <label>
            {t("Efecto inusual")}
            <select
              value={effect}
              onChange={(event) =>
                setEffect(event.target.value as UnusualKind | "")
              }
            >
              <option value="">{t("Ninguno")}</option>
              {tf2TauntEffects.map(([id, english, spanish]) => (
                <option key={id} value={id}>
                  {locale === "en" ? english : spanish}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </section>
  );
}
