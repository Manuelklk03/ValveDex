import Link from "@/components/ui/link";
import { getSelectableTeams } from "@/data/game-teams";
import { engineerBuildings } from "@/data/team-fortress-buildings";
import {
  getEntryAppearance,
  getEntrySummaryForGame,
  getEntryThumbnail,
} from "@/features/catalog/get-entries";
import { getEntryFacts } from "@/features/catalog/get-entry-facts";
import type {
  SectionEntry,
  SectionGroup,
} from "@/features/games/get-section-entries";
import { BuildingList } from "./building-list";
import { EntryTile } from "./entry-tile";
import styles from "./team-roster.module.css";

const groupNames: Record<SectionGroup, string> = {
  leader: "Líder del equipo",
  mercenaries: "Clases",
  neutral: "Neutrales (Mann Co.)",
  robots: "Robots",
  units: "Unidades",
  others: "Otros personajes",
};

type TeamRosterProps = {
  items: SectionEntry[];
  teamId: string;
  game: { id: string; slug: string };
};

// Miembros de un equipo, cada uno con la imagen de ese equipo; el enlace recuerda con qué color se abrió
export function TeamRoster({ items, teamId, game }: TeamRosterProps) {
  const groups = [...new Set(items.map((item) => item.group))];

  return (
    <div className={styles["team-roster"]} data-team-tint={teamId}>
      {/* Cambio de equipo sin volver atrás: cada equipo es su página */}
      <nav
        className={styles["team-roster__switch"]}
        aria-label="Cambiar de equipo"
      >
        {getSelectableTeams(game.id).map((team) => (
          <Link
            key={team.id}
            href={`/fichas/equipo-${team.id}?juego=${game.slug}`}
            className={styles["team-roster__team"]}
            style={{ borderColor: team.accent }}
            aria-current={team.id === teamId ? "page" : undefined}
          >
            {team.name}
          </Link>
        ))}
      </nav>
      {groups.map((group) => (
        <section key={group}>
          <h3 className={styles["team-roster__title"]}>{groupNames[group]}</h3>
          <ul className={styles["team-roster__list"]}>
            {items
              .filter((item) => item.group === group)
              .map(({ entry }) => {
                const images = getEntryAppearance(entry, game.id)?.images;
                const buildings = engineerBuildings.filter(
                  (building) =>
                    building.gameId === game.id &&
                    (entry.id === "tf-engineer" ||
                      entry.id === "tfc-class-engineer"),
                );

                return (
                  <EntryTile
                    key={entry.id}
                    href={`/fichas/${entry.slug}?juego=${game.slug}&equipo=${teamId}`}
                    name={entry.name}
                    summary={getEntrySummaryForGame(entry, game.id)}
                    image={
                      images?.teams?.[teamId] ??
                      getEntryThumbnail(entry, game.id)
                    }
                    facts={getEntryFacts(entry).slice(0, 2)}
                  >
                    {buildings.length > 0 && (
                      <BuildingList buildings={buildings} />
                    )}
                  </EntryTile>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
