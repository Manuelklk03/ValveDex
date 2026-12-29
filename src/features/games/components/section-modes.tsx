"use client";

import { useState, type ReactNode } from "react";
import styles from "./section-modes.module.css";

type SectionModesProps = {
  label: string;
  modes: { name: string; content: ReactNode }[];
};

// Conmutador entre los modos de un apartado (campaña y cooperativo): se enseña uno cada vez
export function SectionModes({ label, modes }: SectionModesProps) {
  const [active, setActive] = useState(0);

  return (
    <>
      <div className={styles["section-modes"]} role="group" aria-label={label}>
        {modes.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            className={styles["section-modes__button"]}
            aria-pressed={active === index}
            onClick={() => setActive(index)}
          >
            {name}
          </button>
        ))}
      </div>
      {modes.map(({ name, content }, index) => (
        <div key={name} hidden={active !== index}>
          {content}
        </div>
      ))}
    </>
  );
}
