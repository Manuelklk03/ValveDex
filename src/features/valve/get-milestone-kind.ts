import { milestoneKinds, type MilestoneKind } from "@/data/milestone-kinds";
import { universePalettes } from "@/data/universe-palettes";

// Color de cada tipo sobre el fondo oscuro de la línea; un juego de una saga usa el acento de su saga
const kindColors: Record<MilestoneKind, string> = {
  game: "#f39a2e",
  platform: "#5ab0ff",
  hardware: "#c792ea",
  company: "#e8e0cf",
};

export function getMilestoneKind(id: string): {
  kind: MilestoneKind;
  color: string;
} {
  const entry = milestoneKinds[id] ?? { kind: "company" as const };
  const saga = entry.universeId && universePalettes[entry.universeId];
  return {
    kind: entry.kind,
    color: saga ? saga.accent : kindColors[entry.kind],
  };
}
