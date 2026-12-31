"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import {
  cs2Sleeves,
  csDefaultGloves,
  csSleeves,
  type ArmsTeam,
} from "@/data/cs-arms";
import { knifeModels } from "@/data/cs-knives";
import { csModels } from "@/data/cs-skins";
import { useT } from "@/lib/i18n/client";
import { ChipRadios } from "./chip-radios";
import styles from "./skin-viewer.module.css";
import type { Wear } from "./use-weapon-paint";
import type { Sticker } from "./weapon-parts";

// Three.js y los modelos solo se descargan al pedir la inspección
const InspectCanvas = dynamic(() => import("./inspect-canvas"), { ssr: false });

type InspectViewerProps = {
  weapon: string;
  entryName: string;
  skin?: string;
  wear?: Wear;
  // Counter-Strike 2 tiene sus propios modelos, brazos y animaciones
  cs2?: boolean;
  // CS2: piezas colgadas del arma
  stattrak?: boolean;
  nametag?: string;
  keychain?: string;
  stickers?: Sticker[];
};

const file = (path: string) => `/models/inspect/${path}.glb`;

export function InspectViewer({
  weapon,
  entryName,
  skin,
  wear,
  cs2,
  stattrak = false,
  nametag = "",
  keychain,
  stickers = [],
}: InspectViewerProps) {
  const t = useT();
  const [team, setTeam] = useState<ArmsTeam>("t");
  const [sleeve, setSleeve] = useState(0);
  const [play, setPlay] = useState(0);
  const [material] = csModels[weapon] ?? knifeModels[weapon];
  // Las mangas del bando elegido y los guantes que trae de serie, con los modelos de cada juego
  const sleeves = (cs2 ? cs2Sleeves : csSleeves)[team];
  const arms = cs2
    ? [
        `/models/cs2/sleeves/${sleeves[sleeve][0]}.glb`,
        `/models/cs2/gloves/${csDefaultGloves[team]}.glb`,
      ]
    : [
        file(`arms/${sleeves[sleeve][0]}`),
        file(`arms/${csDefaultGloves[team]}`),
      ];
  return (
    <div className={styles["skin-viewer"]}>
      <div
        className={styles["skin-viewer__eye"]}
        role="img"
        aria-label={`${t("Inspección en primera persona de")} ${t(entryName)}`}
      >
        <InspectCanvas
          driver={cs2 ? `/models/cs2/${weapon}.glb` : file(weapon)}
          followers={arms}
          clip="inspect"
          // La malla de las skins de CS2 se llama «legacy» en las armas y «legacy_extra» en los cuchillos
          material={cs2 ? "legacy*" : material}
          skin={skin}
          wear={wear}
          play={play}
          accessories={
            cs2
              ? {
                  weapon,
                  stattrak,
                  nametag,
                  keychain,
                  stickers,
                  legacy: Boolean(skin),
                }
              : undefined
          }
        />
      </div>
      <button
        type="button"
        className={styles["skin-viewer__chip"]}
        onClick={() => setPlay((times) => times + 1)}
      >
        {t("Repetir inspección")}
      </button>
      <ChipRadios
        legend={t("Bando")}
        options={[
          ["t", t("Terroristas")],
          ["ct", t("Antiterroristas")],
        ]}
        selected={team}
        onSelect={(value) => {
          setTeam(value as ArmsTeam);
          setSleeve(0);
        }}
      />
      <ChipRadios
        legend={t("Brazos")}
        options={sleeves.map(([, label], index) => [String(index), t(label)])}
        selected={String(sleeve)}
        onSelect={(value) => setSleeve(Number(value))}
      />
    </div>
  );
}
