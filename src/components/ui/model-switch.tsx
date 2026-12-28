"use client";

import { useState, type ReactNode } from "react";
import styles from "./model-switch.module.css";

// Varios modelos o poses de la misma ficha: se enseña uno y se pasa a los otros con las flechas o el deslizador
export function ModelSwitch({
  models,
  labels,
  name = "Modelo",
}: {
  models: ReactNode[];
  labels?: string[];
  name?: string;
}) {
  const [index, setIndex] = useState(0);
  const last = models.length - 1;
  const step = (by: number) =>
    setIndex((current) => (current + by + models.length) % models.length);

  return (
    <div className={styles["model-switch"]}>
      {models[index]}
      <div
        className={styles["model-switch__controls"]}
        role="group"
        aria-label={`Cambiar de ${name.toLowerCase()}`}
      >
        <span className={styles["model-switch__title"]} aria-hidden="true">
          {name}
        </span>
        <button type="button" onClick={() => step(-1)} aria-label="Anterior">
          ←
        </button>
        <input
          type="range"
          min={0}
          max={last}
          value={index}
          onChange={(event) => setIndex(Number(event.target.value))}
          aria-label={name}
          aria-valuetext={
            labels?.[index] ?? `${name} ${index + 1} de ${models.length}`
          }
        />
        <button type="button" onClick={() => step(1)} aria-label="Siguiente">
          →
        </button>
        <output>{labels?.[index] ?? `${index + 1} / ${models.length}`}</output>
      </div>
    </div>
  );
}
