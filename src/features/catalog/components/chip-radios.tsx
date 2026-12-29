"use client";

import { useId } from "react";
import styles from "./skin-viewer.module.css";

type ChipRadiosProps = {
  legend: string;
  options: [value: string, label: string][];
  selected: string;
  onSelect: (value: string) => void;
};

// Grupo de opciones en una fila que se desliza
export function ChipRadios({
  legend,
  options,
  selected,
  onSelect,
}: ChipRadiosProps) {
  const id = useId();
  return (
    <fieldset className={styles["skin-viewer__row"]}>
      <legend className="sr-only">{legend}</legend>
      {options.map(([value, label]) => (
        <label key={value} className={styles["skin-viewer__chip"]}>
          <input
            type="radio"
            name={id}
            checked={selected === value}
            onChange={() => onSelect(value)}
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
