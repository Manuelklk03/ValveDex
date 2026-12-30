"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useT } from "@/lib/i18n/client";
import styles from "./action-viewer.module.css";

// Three.js y los modelos solo se descargan al pedir verlos
const ActionCanvas = dynamic(() => import("./action-canvas"), { ssr: false });

const LABELS: Record<string, string> = {
  idle: "En reposo",
  run: "Correr",
  attack: "Atacar",
};

type ActionViewerProps = {
  // Archivo en public/models/actions, sin extensión
  file: string;
  armed: boolean;
  clips: string[];
  name: string;
};

// El personaje con sus animaciones del juego: reposo, correr, atacar y sus burlas
export function ActionViewer({ file, armed, clips, name }: ActionViewerProps) {
  const t = useT();
  const [clip, setClip] = useState<string>();
  const label = (id: string) =>
    LABELS[id] ? t(LABELS[id]) : `${t("Burla")} ${id.slice(5)}`;

  return (
    <div className={styles["action-viewer"]}>
      {clip && (
        <div
          className={styles["action-viewer__stage"]}
          role="group"
          aria-label={`${name}: ${label(clip)}`}
        >
          <ActionCanvas
            model={`/models/actions/${file}.glb`}
            weapon={
              armed && !clip.startsWith("taunt")
                ? `/models/actions/${file}-weapon.glb`
                : undefined
            }
            clip={clip}
          />
        </div>
      )}
      <div className={styles["action-viewer__buttons"]}>
        {clips.map((id) => (
          <button
            key={id}
            type="button"
            className={styles["action-viewer__button"]}
            aria-pressed={clip === id}
            onClick={() => setClip(id)}
          >
            {label(id)}
          </button>
        ))}
      </div>
    </div>
  );
}
