"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n/client";
import styles from "./action-viewer.module.css";

// Three.js y los modelos solo se descargan cuando el apartado está en pantalla
const ActionCanvas = dynamic(() => import("./action-canvas"), { ssr: false });

const LABELS: Record<string, string> = {
  idle: "En reposo",
  run: "Correr",
  attack: "Atacar",
};

// En estas burlas el mercenario suelta o lanza el arma y, suelta, queda flotando
const WITHOUT_WEAPON = new Set(["tf2-soldier:taunt5", "tf2-demo:taunt4"]);

const TURN = Math.PI / 8;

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
  const [clip, setClip] = useState(clips[0]);
  const [seen, setSeen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [turn, setTurn] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const label = (id: string) =>
    LABELS[id] ? t(LABELS[id]) : `${t("Burla")} ${id.slice(5)}`;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        // Con «reducir movimiento» arranca parado
        setPaused(matchMedia("(prefers-reduced-motion: reduce)").matches);
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: "200px" },
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  const groups = [
    [t("Movimientos"), clips.filter((id) => !id.startsWith("taunt"))],
    [t("Burlas"), clips.filter((id) => id.startsWith("taunt"))],
  ] as const;

  return (
    <div className={styles["action-viewer"]} ref={root}>
      {groups.map(
        ([title, ids]) =>
          ids.length > 0 && (
            <div
              key={title}
              className={styles["action-viewer__group"]}
              role="group"
              aria-label={title}
            >
              <span className={styles["action-viewer__title"]}>{title}</span>
              {ids.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={styles["action-viewer__button"]}
                  aria-pressed={clip === id}
                  onClick={() => {
                    setClip(id);
                    setPaused(false);
                  }}
                >
                  {label(id)}
                </button>
              ))}
            </div>
          ),
      )}
      <div
        className={styles["action-viewer__stage"]}
        role="group"
        aria-label={`${name}: ${label(clip)}`}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          setTurn(turn + (event.key === "ArrowLeft" ? -TURN : TURN));
        }}
      >
        {seen && (
          <ActionCanvas
            model={`/models/actions/${file}.glb`}
            weapon={
              armed && !WITHOUT_WEAPON.has(`${file}:${clip}`)
                ? `/models/actions/${file}-weapon.glb`
                : undefined
            }
            clip={clip}
            paused={paused}
            turn={turn}
            zoom={1.3}
          />
        )}
      </div>
      <div className={styles["action-viewer__controls"]}>
        <button
          type="button"
          className={styles["action-viewer__button"]}
          onClick={() => setTurn(turn - TURN)}
          aria-label={t("Girar a la izquierda")}
        >
          ⟲
        </button>
        <button
          type="button"
          className={styles["action-viewer__button"]}
          onClick={() => setTurn(turn + TURN)}
          aria-label={t("Girar a la derecha")}
        >
          ⟳
        </button>
        <button
          type="button"
          className={styles["action-viewer__button"]}
          onClick={() => setPaused(!paused)}
        >
          {paused ? t("Reanudar") : t("Pausar")}
        </button>
      </div>
    </div>
  );
}
