"use client";

import dynamic from "next/dynamic";
import { useId, useState } from "react";
import {
  csDefaultGloves,
  csGloves,
  csSleeves,
  type ArmsTeam,
} from "@/data/cs-arms";
import { csModels } from "@/data/cs-skins";
import { useT } from "@/lib/i18n/client";
import styles from "./skin-viewer.module.css";

// Three.js y los modelos solo se descargan al pedir la inspección
const InspectCanvas = dynamic(() => import("./inspect-canvas"), { ssr: false });

type InspectViewerProps = {
  weapon: string;
  entryName: string;
  skin?: string;
  // En la ficha de guantes se elige el guante; en un arma, van los de serie del bando
  chooseGloves?: boolean;
};

const file = (path: string) => `/models/inspect/${path}.glb`;

export function InspectViewer({
  weapon,
  entryName,
  skin,
  chooseGloves = false,
}: InspectViewerProps) {
  const t = useT();
  const id = useId();
  const [team, setTeam] = useState<ArmsTeam>("t");
  const [sleeve, setSleeve] = useState(0);
  const [glove, setGlove] = useState(csGloves[0][0]);
  const [play, setPlay] = useState(0);
  const [material] = csModels[weapon];
  const arms = [
    file(`arms/${csSleeves[team][sleeve][0]}`),
    file(`arms/${chooseGloves ? glove : csDefaultGloves[team]}`),
  ];

  const radios = (
    legend: string,
    options: [value: string, label: string][],
    selected: string,
    select: (value: string) => void,
  ) => (
    <fieldset className={styles["skin-viewer__row"]}>
      <legend className="sr-only">{legend}</legend>
      {options.map(([value, label]) => (
        <label key={value} className={styles["skin-viewer__chip"]}>
          <input
            type="radio"
            name={`${id}-${legend}`}
            checked={selected === value}
            onChange={() => select(value)}
          />
          {label}
        </label>
      ))}
    </fieldset>
  );

  return (
    <div className={styles["skin-viewer"]}>
      <div
        className={styles["skin-viewer__eye"]}
        role="img"
        aria-label={`${t("Inspección en primera persona de")} ${t(entryName)}`}
      >
        <InspectCanvas
          weapon={file(weapon)}
          arms={arms}
          material={material}
          skin={skin}
          play={play}
        />
      </div>
      <button
        type="button"
        className={styles["skin-viewer__chip"]}
        onClick={() => setPlay((times) => times + 1)}
      >
        {t("Repetir inspección")}
      </button>
      {radios(
        t("Bando"),
        [
          ["t", t("Terroristas")],
          ["ct", t("Antiterroristas")],
        ],
        team,
        (value) => setTeam(value as ArmsTeam),
      )}
      {radios(
        t("Brazos"),
        csSleeves[team].map(([, label], index) => [String(index), t(label)]),
        String(sleeve),
        (value) => setSleeve(Number(value)),
      )}
      {chooseGloves &&
        radios(
          t("Guantes"),
          csGloves.map(([value, label]) => [value, t(label)]),
          glove,
          setGlove,
        )}
    </div>
  );
}
