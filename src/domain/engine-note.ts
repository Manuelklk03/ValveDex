import type { Source } from "./source";

// Qué motor mueve una etapa y de cuál viene; solo lo que cuentan sus fuentes
export type EngineNote = {
  text: string;
  sources: Source[];
};
