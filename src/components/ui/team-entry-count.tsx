"use client";

import { useTeam } from "./team-scope";
import { useT } from "@/lib/i18n/client";

type TeamEntryCountProps = {
  // Fichas visibles de cada equipo; `total` vale cuando el juego no tiene equipos
  counts: Record<string, number>;
  total: number;
};

// «N fichas» que sigue al equipo elegido, porque el CSS oculta las fichas de los otros equipos
export function TeamEntryCount({ counts, total }: TeamEntryCountProps) {
  const t = useT();
  const team = useTeam()?.team;
  const count = team ? (counts[team.id] ?? total) : total;

  return t(count === 1 ? "{n} ficha" : "{n} fichas", { n: count });
}
