import type { ValveHardwareCategory } from "@/domain/valve-hardware";

export const hardwareCategoryLabels: Record<ValveHardwareCategory, string> = {
  controller: "Controlador",
  streaming: "Transmisión",
  pc: "Ordenador y SO",
  vr: "Realidad Virtual",
  handheld: "Portátil",
};
