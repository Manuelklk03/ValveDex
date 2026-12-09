import type { ValvePerson } from "@/domain/valve-person";

export type PersonArea =
  "direction" | "writing" | "design" | "sound" | "engineering";

export const personAreaLabels: Record<PersonArea, string> = {
  direction: "Dirección y gestión",
  writing: "Guion",
  design: "Diseño",
  sound: "Sonido",
  engineering: "Programación",
};

// El área sale del cargo, en este orden: un «programador y director» cuenta como programación
const rules: Array<[RegExp, PersonArea]> = [
  [/guionista/i, "writing"],
  [/compositor/i, "sound"],
  [/programador/i, "engineering"],
  [/dise[ñn]ador|cocreador/i, "design"],
];

export function getPersonArea(person: Pick<ValvePerson, "role">): PersonArea {
  const match = rules.find(([pattern]) => pattern.test(person.role));
  return match ? match[1] : "direction";
}
