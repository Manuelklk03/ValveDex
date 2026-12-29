"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, type CSSProperties, type ReactNode } from "react";
import type { Team } from "@/domain/team";
import styles from "./team-skin-switch.module.css";
import { useT } from "@/lib/i18n/client";

type TeamSkinSwitchProps = {
  teams: Team[];
  // Lo que se enseña con cada equipo (id de equipo → imagen)
  variants: Record<string, ReactNode>;
  // Sin botones: solo sigue al equipo que diga la URL
  options?: boolean;
};

// Deja el equipo elegido en la URL, para que todo lo que lo lee en la página cambie a la vez
function choose(teamId: string) {
  const query = new URLSearchParams(window.location.search);
  query.set("equipo", teamId);
  window.history.replaceState(null, "", `?${query}`);
}

function Switch({
  teams,
  variants,
  options = true,
  chosen,
}: TeamSkinSwitchProps & { chosen: string | null }) {
  const t = useT();
  const current = teams.find((team) => team.id === chosen) ?? teams[0];

  if (!options) return variants[current.id];

  return (
    <div className={styles["team-skin"]} data-team-tint={current.id}>
      {variants[current.id]}
      <div
        className={styles["team-skin__options"]}
        role="group"
        aria-label={t("Color de equipo")}
      >
        {teams.map((team) => (
          <button
            key={team.id}
            type="button"
            className={styles["team-skin__option"]}
            style={{ "--team-accent": team.accent } as CSSProperties}
            aria-pressed={team.id === current.id}
            onClick={() => choose(team.id)}
          >
            {t(team.name)}
          </button>
        ))}
      </div>
    </div>
  );
}
function FromUrl(props: TeamSkinSwitchProps) {
  return <Switch {...props} chosen={useSearchParams().get("equipo")} />;
}

// El mismo mercenario en RED o en BLU: la URL (`?equipo=…`) dice con cuál se llega y los botones lo cambian
export function TeamSkinSwitch(props: TeamSkinSwitchProps) {
  return (
    <Suspense fallback={<Switch {...props} chosen={null} />}>
      <FromUrl {...props} />
    </Suspense>
  );
}
