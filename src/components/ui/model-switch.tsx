"use client";

import { useState, type ReactNode } from "react";
import styles from "./model-switch.module.css";
import { useT } from "@/lib/i18n/client";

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
  const t = useT();
  const [index, setIndex] = useState(0);
  const title = t(name);
  const label = labels?.[index] === undefined ? undefined : t(labels[index]);
  const last = models.length - 1;
  const step = (by: number) =>
    setIndex((current) => (current + by + models.length) % models.length);

  return (
    <div className={styles["model-switch"]}>
      {models[index]}
      <div
        className={styles["model-switch__controls"]}
        role="group"
        aria-label={t("Cambiar de {name}", { name: title.toLowerCase() })}
      >
        <span className={styles["model-switch__title"]} aria-hidden="true">
          {title}
        </span>
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label={t("Anterior")}
        >
          ←
        </button>
        <input
          type="range"
          min={0}
          max={last}
          value={index}
          onChange={(event) => setIndex(Number(event.target.value))}
          aria-label={title}
          aria-valuetext={
            label ??
            t("{name} {n} de {total}", {
              name: title,
              n: index + 1,
              total: models.length,
            })
          }
        />
        <button
          type="button"
          onClick={() => step(1)}
          aria-label={t("Siguiente")}
        >
          →
        </button>
        <output>{label ?? `${index + 1} / ${models.length}`}</output>
      </div>
    </div>
  );
}
