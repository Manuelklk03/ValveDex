"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { tf2Actions } from "@/data/tf2-actions";
import { useT } from "@/lib/i18n/client";
import styles from "./action-viewer.module.css";

// Three.js y los modelos solo se descargan al pedir verlos
const ActionCanvas = dynamic(() => import("./action-canvas"), { ssr: false });

const LABELS: Record<string, string> = {
  idle: "En reposo",
  run: "Correr",
  attack: "Atacar",
};

// El personaje con sus animaciones del juego: reposo, correr, atacar y sus burlas
export function ActionViewer({ model, name }: { model: string; name: string }) {
  const t = useT();
  const [clip, setClip] = useState<string>();
  const found = tf2Actions.find(([id]) => id === model);
  if (!found) return null;
  const [, armed, clips] = found;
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
            model={`/models/actions/tf2-${model}.glb`}
            weapon={
              armed && !clip.startsWith("taunt")
                ? `/models/actions/tf2-${model}-weapon.glb`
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
