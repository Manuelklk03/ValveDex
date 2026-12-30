"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useMemo, useState } from "react";
import { tf2Cosmetics, tf2Effects, tf2Paints } from "@/data/tf2-cosmetics";
import { useLocale, useT } from "@/lib/i18n/client";
import styles from "./glove-inventory.module.css";
import type { UnusualKind } from "./unusual-effect";

// Three.js y los modelos solo se descargan cuando el inventario está en pantalla
const CosmeticsCanvas = dynamic(() => import("./cosmetics-canvas"), {
  ssr: false,
});

const folder = "/models/tf2/cosmetics";

// Como el inventario de guantes: los sombreros en una rejilla y el elegido, en 3D al lado con sus pinturas
export function CosmeticsInventory() {
  const t = useT();
  const locale = useLocale();
  const [chosen, setChosen] = useState(tf2Cosmetics[0][0]);
  const [paint, setPaint] = useState("base");
  const [team, setTeam] = useState("red");
  const [effect, setEffect] = useState<UnusualKind | "">("");
  const [, cls, en, es, materials] =
    tf2Cosmetics.find(([id]) => id === chosen) ?? tf2Cosmetics[0];
  const name = locale === "en" ? en : es;
  const textures = useMemo(
    () =>
      materials.map(([index, material, paintable]): [string, string] => [
        material,
        `${folder}/${chosen}-${index}-${team}-${paintable ? paint : "base"}.webp`,
      ]),
    [materials, chosen, team, paint],
  );

  return (
    <section
      className={styles["glove-inventory"]}
      aria-label={t("Inventario de cosméticos")}
    >
      <ul className={styles["glove-inventory__grid"]}>
        {tf2Cosmetics.map(([id, owner, english, spanish]) => (
          <li key={id}>
            <button
              type="button"
              className={styles["glove-inventory__item"]}
              aria-pressed={id === chosen}
              onClick={() => setChosen(id)}
            >
              <Image
                src={`/images/tf2-cosmetics/${id}.webp`}
                alt=""
                width={400}
                height={300}
              />
              <span>
                {locale === "en" ? english : spanish} · {owner}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className={styles["glove-inventory__view"]}>
        <div
          className={styles["glove-inventory__stage"]}
          role="img"
          aria-label={`${name} (${cls})`}
        >
          <CosmeticsCanvas
            model={`${folder}/${chosen}.glb`}
            textures={textures}
            effect={effect || undefined}
          />
        </div>
        <div className={styles["glove-inventory__controls"]}>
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
            {t("Pintura")}
            <select
              value={paint}
              onChange={(event) => setPaint(event.target.value)}
            >
              <option value="base">{t("Sin pintar")}</option>
              {tf2Paints.map(([id, english, spanish]) => (
                <option key={id} value={id}>
                  {locale === "en" ? english : spanish}
                </option>
              ))}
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
              {tf2Effects.map(([id, english, spanish]) => (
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
