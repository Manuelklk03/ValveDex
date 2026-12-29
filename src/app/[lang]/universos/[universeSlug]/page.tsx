import { artVariants } from "@/data/art-variants";
import type { Metadata } from "next";
import Link from "@/components/ui/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SmoothScroll } from "@/components/ui/smooth-scroll";
import { universeArt } from "@/data/universe-art";
import { getGameYear, type Game } from "@/domain/game";
import { getEntries } from "@/features/catalog/get-entries";
import { DossierMotion } from "@/features/games/components/dossier-motion";
import { GameDossier } from "@/features/games/components/game-dossier";
import { GameHero } from "@/features/games/components/game-hero";
import { getDossierLook } from "@/features/games/dossier-looks";
import { GameShelf } from "@/features/universes/components/game-shelf";
import { engineNotes } from "@/data/engine-notes";
import { UniverseStage } from "@/features/universes/components/universe-stage";
import { getUniverseOverview } from "@/features/universes/get-universe-overview";
import {
  getGamesByStage,
  getOfficialGamesByUniverse,
  getStagesByUniverse,
  getUniverseBySlug,
  getUniverses,
} from "@/features/universes/get-universes";
import styles from "./page.module.css";
import { getT } from "@/lib/i18n/server";

// Next 16.4 avisa en desarrollo de que `params` se lee fuera de Suspense; la página se genera entera
// en el build, así que se excluye de la validación de navegación instantánea
export const instant = false;

export function generateStaticParams() {
  return getUniverses()
    .filter((universe) => universe.status === "available")
    .map((universe) => ({
      universeSlug: universe.slug,
    }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/universos/[universeSlug]">): Promise<Metadata> {
  const { universeSlug } = await params;

  const universe = getUniverseBySlug(universeSlug);

  const t = await getT();

  return {
    title: t(universe?.name ?? "Universo no encontrado"),
    description: t(universe?.description ?? "Descripción no encontrada"),
  };
}

export default async function UniversePage({
  params,
}: PageProps<"/[lang]/universos/[universeSlug]">) {
  const { universeSlug } = await params;

  const universe = getUniverseBySlug(universeSlug);

  if (!universe || universe.status !== "available") {
    notFound();
  }

  const t = await getT();
  const stages = getStagesByUniverse(universe.id);
  const officialGames = getOfficialGamesByUniverse(universe.id);
  const gameIds = new Set(officialGames.map((game) => game.id));
  const entryCount = getEntries().filter((entry) =>
    entry.appearances.some((appearance) => gameIds.has(appearance.gameId)),
  ).length;
  const art = universeArt[universe.id];

  // «1998–2001» o «2020»: los años de los juegos de una etapa
  const stageYears = (games: Game[]) => {
    const years = games.map(getGameYear).sort((a, b) => a - b);
    if (years.length === 0) return "";
    const [first, last] = [years[0], years[years.length - 1]];
    return first === last ? String(first) : `${first}–${last}`;
  };

  const overviewByGame = new Map(
    getUniverseOverview(universe).games.map((game) => [game.id, game]),
  );

  // Estantería de portadas con el dossier del juego elegido debajo
  const renderDossiers = (games: Game[]) => (
    <GameShelf
      games={games.map((game) => ({
        id: game.id,
        name: t(game.name),
        year: getGameYear(game),
        entryCount: overviewByGame.get(game.id)?.entryCount ?? 0,
        cover: overviewByGame.get(game.id)?.cover,
        dossier: (
          <GameDossier
            game={game}
            universeName={t(universe.name)}
            universeSlug={universe.slug}
            look={getDossierLook(game.id)}
          />
        ),
      }))}
    />
  );

  return (
    <main className={styles["universe-page"]}>
      <GameHero
        artVariants={artVariants[`universe:${universe.id}`]}
        name={t(universe.name)}
        summary={`${t(universe.description)}${stages.length > 0 ? ` ${t("Elige una etapa y abre el dossier de cada juego.")}` : ""}`}
        art={
          art && {
            backdrop: art.backdrop,
            icons: [art.icon],
            model: art.model,
            modelTilt: art.modelTilt,
            heroWidth: art.heroWidth,
          }
        }
        specs={[
          { label: t("Juegos"), value: String(officialGames.length) },
          { label: t("Etapas"), value: String(stages.length) },
          { label: t("Fichas"), value: String(entryCount) },
        ]}
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Universos", href: "/universos" },
              { label: universe.name },
            ]}
          />
        }
      >
        <Link
          href={`/?universo=${universe.slug}`}
          className={styles["universe-page__map-link"]}
        >
          <span aria-hidden="true">← </span>
          {t("Volver al archivero")}
        </Link>
        {stages.length > 0 && (
          <nav
            className={styles["universe-page__nav"]}
            aria-label={t("Etapas de {name}", { name: t(universe.name) })}
          >
            <ul className={styles["universe-page__stages"]}>
              {stages.map((stage) => {
                const stageGames = getGamesByStage(stage.id);
                return (
                  <li key={stage.id}>
                    <a
                      href={`#${stage.id}`}
                      className={`${styles["universe-page__stage-link"]} ${styles[`universe-page__stage-link--${stage.id}`] ?? ""}`}
                    >
                      <span className={styles["universe-page__stage-name"]}>
                        {t(stage.name)}
                      </span>
                      <span className={styles["universe-page__stage-subtitle"]}>
                        {t(stage.subtitle)}
                      </span>
                      <span className={styles["universe-page__stage-meta"]}>
                        {stageGames.length > 0
                          ? `${stageYears(stageGames)} · ${t(stageGames.length === 1 ? "{n} juego" : "{n} juegos", { n: stageGames.length })}`
                          : t("En preparación")}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </GameHero>

      {stages.length > 0 ? (
        stages.map((stage, index) => {
          const stageGames = getGamesByStage(stage.id);

          return (
            <UniverseStage
              key={stage.id}
              stage={stage}
              engineNote={engineNotes[stage.name]}
              gameCount={stageGames.length}
              years={stageYears(stageGames) || undefined}
              number={index + 1}
              total={stages.length}
              previous={stages[index - 1]}
              next={stages[index + 1]}
            >
              {renderDossiers(stageGames)}
            </UniverseStage>
          );
        })
      ) : (
        <div className={styles["universe-page__dossiers"]}>
          {renderDossiers(officialGames)}
        </div>
      )}

      <DossierMotion />
      <SmoothScroll />
    </main>
  );
}
