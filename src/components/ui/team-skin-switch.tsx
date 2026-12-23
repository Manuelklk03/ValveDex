"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState, type CSSProperties, type ReactNode } from "react";
import type { Team } from "@/domain/team";
import styles from "./team-skin-switch.module.css";

type TeamSkinSwitchProps = {
  teams: Team[];
  // Lo que se enseña con cada equipo (id de equipo → imagen)
  variants: Record<string, ReactNode>;
};

function Switch({
  teams,
  variants,
  initial,
}: TeamSkinSwitchProps & { initial: string | null }) {
  const [chosen, setChosen] = useState<string>();
  const current =
    teams.find((team) => team.id === (chosen ?? initial)) ?? teams[0];

  return (
    <div className={styles["team-skin"]}>
      {variants[current.id]}
      <div
        className={styles["team-skin__options"]}
        role="group"
        aria-label="Color de equipo"
      >
        {teams.map((team) => (
          <button
            key={team.id}
            type="button"
            className={styles["team-skin__option"]}
            style={{ "--team-accent": team.accent } as CSSProperties}
            aria-pressed={team.id === current.id}
            onClick={() => setChosen(team.id)}
          >
            {team.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function FromUrl(props: TeamSkinSwitchProps) {
  const team = useSearchParams().get("equipo");

  // La clave descarta la elección anterior si se llega con otro enlace
  return <Switch key={team} {...props} initial={team} />;
}

// El mismo mercenario en RED o en BLU: la URL (`?equipo=…`) dice con cuál se llega y los botones lo cambian
export function TeamSkinSwitch(props: TeamSkinSwitchProps) {
  return (
    <Suspense fallback={<Switch {...props} initial={null} />}>
      <FromUrl {...props} />
    </Suspense>
  );
}
