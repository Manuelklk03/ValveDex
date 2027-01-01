"use client";

import { useState, type ReactNode } from "react";
import { tf2ClassNames } from "@/data/tf2-class-names";
import { useT } from "@/lib/i18n/client";
import { ChipRadios } from "./chip-radios";

type ClassFilterProps = {
  // Cada tarjeta ya viene pintada del servidor; aquí solo se decide cuáles se ven
  items: { classes: string[]; node: ReactNode }[];
  className: string;
};

export function ClassFilter({ items, className }: ClassFilterProps) {
  const t = useT();
  const [chosen, setChosen] = useState("");

  return (
    <>
      <ChipRadios
        legend={t("Clase")}
        options={[
          ["", t("Todas las clases")],
          ...tf2ClassNames.map((name): [string, string] => [name, name]),
        ]}
        selected={chosen}
        onSelect={setChosen}
      />
      <ul className={className}>
        {items
          .filter((item) => !chosen || item.classes.includes(chosen))
          .map((item) => item.node)}
      </ul>
    </>
  );
}
