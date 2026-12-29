"use client";

import { useEffect, useState } from "react";
import type { LineIcon } from "@/data/universe-art";

const EVERY = 9000;

// El dibujo principal y sus variantes, por turnos. Con «reducir movimiento» se queda el principal
export function useRotatingArt(
  icons: LineIcon[],
  variants?: LineIcon[],
): LineIcon[] {
  const [turn, setTurn] = useState(0);
  const count = 1 + (variants?.length ?? 0);

  useEffect(() => {
    if (count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setTurn((now) => now + 1), EVERY);
    return () => window.clearInterval(timer);
  }, [count]);

  const at = turn % count;
  return at && variants ? [variants[at - 1]] : icons;
}
