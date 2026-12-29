"use client";

import dynamic from "next/dynamic";
import Link from "@/components/ui/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { SceneBoundary } from "@/components/ui/scene-boundary";
import { Skeleton } from "@/components/ui/skeleton";
import { useScrollTravel } from "@/components/ui/use-scroll-travel";
import type { DossierTransition } from "@/domain/dossier-transition";
import { useLocale, useT } from "@/lib/i18n/client";
import { localePath } from "@/lib/i18n/translate";
import type { Mention } from "../valve-mentions";
import {
  INTRO_SEEN_KEY,
  ValveIntro,
  rememberIntro,
} from "@/components/ui/valve-intro";
import type { StationPerson } from "./valve-people-stop";
import {
  ROOM_DIVE_EVENT,
  type RoomDiveDetail,
} from "@/components/ui/room-dive";
import type { StationSaga } from "./valve-station-scene";
import type { ValveRoom } from "./valve-rooms";
import styles from "./valve-station.module.css";

// Three.js solo se descarga en el navegador
const StationScene = dynamic(() => import("./valve-station-scene"), {
  ssr: false,
  // Mientras llega Three.js, el escenario es un esqueleto
  loading: () => <Skeleton width="100%" height="100%" />,
});

export type StationUniverse = StationSaga & {
  slug: string;
  name: string;
  entry?: DossierTransition;
};

// Un párrafo de la historia con los nombres que menciona (los saca el servidor)
export type StationHistory = {
  year: string;
  text: string;
  mentions: Mention[];
};

export type StationEra = {
  id: "origins" | "platform" | "unified";
  name: string;
  years: string;
  summary: string;
};

type ValveStationProps = {
  eras: StationEra[];
  rooms: ValveRoom[];
  history: StationHistory[];
  people: StationPerson[];
  portraitSrc?: string;
  universes: StationUniverse[];
  stats: { label: string; value: number }[];
};

// Entrada animada de cada sala de Valve
// Orden de los cajones: las flechas saltan entre vecinos según este orden
const UNIVERSE_ORDER = [
  "half-life",
  "portal",
  "team-fortress",
  "left-4-dead",
  "counter-strike",
];

// Color de cada parada: la pared, las cuatro salas (Historia, Personal, Hardware y Steam) y las sagas
const accents = [
  "#e5513c",
  "#f39a2e",
  "#e9e4d6",
  "#35d0e8",
  "#4aa3ff",
  "#f3efe6",
];

// La portada es la entrada del espacio de ValveDex: una estación de Valve con sus cuatro salas en línea y, al fondo, las
// sagas, en un archivero. El scroll mueve la cámara de parada en parada; cada sala se puede pulsar o abrir con su botón, y entrar a una
// sala o a una saga lanza la cámara hacia ella mientras se cierra la entrada animada
export function ValveStation({
  eras,
  rooms,
  history,
  people,
  portraitSrc,
  universes,
  stats,
}: ValveStationProps) {
  const t = useT();
  const locale = useLocale();
  const [steamEra, setSteamEra] = useState(0);
  // Saga con el cajón abierto (con su botón o pulsando el cajón)
  const [focus, setFocus] = useState<string | null>(null);
  const steamPicked = useRef(0);
  const pickEra = useCallback((index: number) => {
    steamPicked.current = performance.now();
    setSteamEra(index);
  }, []);
  const stopCount = rooms.length + 2;
  const { section, target, entering, active, reduced, goTo, startEntering } =
    useScrollTravel(stopCount);
  const room = active >= 1 && active <= rooms.length ? rooms[active - 1] : null;
  const names = ["Valve", ...rooms.map((item) => item.title), "Universos"].map(
    (name) => t(name),
  );
  const [intro, setIntro] = useState(false);

  // Universos ordenados para navegar con flechas (los que no estén en la lista van al final)
  const slugs = useMemo(() => {
    const all = universes.map((universe) => universe.slug);
    return [
      ...UNIVERSE_ORDER.filter((slug) => all.includes(slug)),
      ...all.filter((slug) => !UNIVERSE_ORDER.includes(slug)),
    ];
  }, [universes]);
  const lastStop = stopCount - 1;
  // Universo pedido por la URL (?universo=): se aplica al llegar a la parada del archivero
  const pendingSlug = useRef<string | null>(null);
  const stepFocus = useCallback(
    (direction: 1 | -1) =>
      setFocus((current) => {
        if (!current) return current;
        const at = slugs.indexOf(current);
        return slugs[(at + direction + slugs.length) % slugs.length];
      }),
    [slugs],
  );

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("universo");
    if (slug === "archivo") {
      // Solo el archivero, sin abrir ningún cajón
      goTo(lastStop);
    } else if (slug && slugs.includes(slug)) {
      pendingSlug.current = slug;
      goTo(lastStop);
    }
    // Solo al montar: leer la URL y viajar hasta el archivero
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Al llegar al archivero se abre el cajón de la URL; al salir de la parada se cierra
  useEffect(() => {
    if (active === lastStop) {
      if (pendingSlug.current) {
        setFocus(pendingSlug.current);
        pendingSlug.current = null;
      }
    } else if (!pendingSlug.current) {
      setFocus(null);
    }
  }, [active, lastStop]);

  // La URL recuerda el universo elegido, para poder enlazarlo sin recargar la página
  useEffect(() => {
    const url = new URL(window.location.href);
    if (focus) url.searchParams.set("universo", focus);
    // «archivo» no es una saga: se conserva para que el enlace siga valiendo al recargar
    else if (url.searchParams.get("universo") === "archivo") return;
    else if (!pendingSlug.current) url.searchParams.delete("universo");
    else return;
    window.history.replaceState(window.history.state, "", url);
  }, [focus]);

  // Con un universo elegido, las flechas saltan al vecino y Escape cierra el cajón. Va en captura para que las
  // flechas no muevan además la parada
  useEffect(() => {
    if (!focus || active !== lastStop) return;
    function onKey(event: KeyboardEvent) {
      const el = event.target as HTMLElement | null;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (
        el?.closest("input, textarea, select, dialog, [role='combobox']") ||
        !(!el || el === document.body || section.current?.contains(el))
      )
        return;
      if (event.key === "Escape") setFocus(null);
      else if (event.key === "ArrowRight") stepFocus(1);
      else if (event.key === "ArrowLeft") stepFocus(-1);
      else return;
      event.preventDefault();
      event.stopPropagation();
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [focus, active, lastStop, section, stepFocus]);
  const historyLines = useMemo(
    () => history.map(({ year, text }) => ({ year, text: t(text) })),
    [history, t],
  );
  const stationPeople = useMemo(
    () => people.map((person) => ({ ...person, role: t(person.role) })),
    [people, t],
  );
  // Tarjetas de los nombres del pergamino: aparecen según se escribe (las tres últimas); con movimiento reducido ya está
  // todo escrito y salen las tres primeras
  const [written, setWritten] = useState<Mention[]>([]);
  const firstMentions = useMemo(() => {
    const seen = new Map<string, Mention>();
    for (const line of history) {
      for (const mention of line.mentions) {
        seen.set(mention.href + mention.label, mention);
      }
    }
    return [...seen.values()].slice(0, 3);
  }, [history]);
  const cards = reduced ? firstMentions : written;
  const onHistoryLine = useCallback(
    (index: number) => {
      if (index < 0) {
        setWritten([]);
        return;
      }
      const found = history[index]?.mentions ?? [];
      if (found.length === 0) return;
      // El primer párrafo empieza una pasada nueva: se parte de cero aunque la anterior no se limpiara
      setWritten((previous) =>
        [
          ...found,
          ...(index === 0 ? [] : previous).filter(
            (card) =>
              !found.some(
                (item) => item.href === card.href && item.label === card.label,
              ),
          ),
        ].slice(0, 3),
      );
    },
    [history],
  );

  // Entrar al mundo: la primera vez de la sesión suena la intro; después (o con movimiento reducido) se entra directo
  const begin = useCallback(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
    } catch {
      // sin almacenamiento: se muestra
    }
    if (seen || reduced) goTo(1);
    else setIntro(true);
  }, [goTo, reduced]);

  const finishIntro = useCallback(() => {
    rememberIntro();
    setIntro(false);
    goTo(1);
    // El botón que abrió la intro desaparece al avanzar: el foco pasa a la sección
    section.current?.focus({ preventScroll: true });
  }, [goTo, section]);

  // Clic en un objeto de la escena: si es la parada activa se entra, si no la cámara viaja hasta ella
  const select = useCallback(
    (stop: number) => {
      if (stop === 0 && active === 0) {
        begin();
      } else if (stop === active && stop >= 1 && stop <= rooms.length) {
        document.getElementById("station-enter")?.click();
      } else if (stop === active && stop === stopCount - 1) {
        document.getElementById("station-universes")?.click();
      } else {
        goTo(stop);
      }
    },
    [active, begin, goTo, rooms.length, stopCount],
  );

  return (
    <section
      ref={section}
      className={styles["station"]}
      aria-label={t("Entrada a ValveDex")}
      tabIndex={-1}
      data-world-home
      style={
        {
          "--station-accent": accents[active] ?? accents[0],
          "--station-count": stopCount,
        } as CSSProperties
      }
    >
      <h1 className={styles["station__sr"]}>
        {t("Valve, de Black Mesa a Steam")}
      </h1>
      <div className={styles["station__stage"]}>
        <div className={styles["station__canvas"]} aria-hidden="true">
          <SceneBoundary>
            <StationScene
              sagas={universes}
              target={target}
              entering={entering}
              reduced={reduced}
              onSelect={select}
              onStart={begin}
              historyLines={historyLines}
              people={stationPeople}
              portraitSrc={portraitSrc}
              steamEra={steamEra}
              steamPicked={steamPicked}
              onSteamAuto={setSteamEra}
              onSteamPick={pickEra}
              onGame={(id) =>
                document.getElementById(`station-game-${id}`)?.click()
              }
              focus={focus}
              onFocus={setFocus}
              onPerson={(slug) =>
                window.dispatchEvent(
                  new CustomEvent<RoomDiveDetail>(ROOM_DIVE_EVENT, {
                    detail: {
                      room: "people",
                      href: localePath(locale, `/valve/personas/${slug}`),
                      title:
                        people.find((person) => person.slug === slug)?.name ??
                        "",
                    },
                  }),
                )
              }
              onHistoryLine={onHistoryLine}
            />
          </SceneBoundary>
        </div>
        <div className={styles["station__vignette"]} aria-hidden="true" />

        {active === 1 && cards.length > 0 && (
          <ul
            className={styles["station__cards"]}
            aria-label={t("Menciones de la historia")}
          >
            {cards.map((card, index) => (
              <li
                key={card.href + card.label}
                className={styles["station__card-item"]}
                style={{ "--i": index } as CSSProperties}
              >
                <Link href={card.href} className={styles["station__card"]}>
                  <span className={styles["station__card-kind"]}>
                    {t(card.kind)}
                  </span>
                  <span className={styles["station__card-name"]}>
                    {t(card.label)}
                  </span>
                  <span
                    className={styles["station__card-go"]}
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {active === 4 && eras[steamEra] && (
          <aside
            className={`${styles["station__era"]} ${styles[`station__era--${eras[steamEra].id}`]}`}
          >
            {/* Región viva estable (no se remonta): anuncia la época nueva a los lectores de pantalla */}
            <p className={styles["station__sr"]} role="status">
              {t(eras[steamEra].name)},{" "}
              {eras[steamEra].years.replace("hoy", t("hoy"))}.{" "}
              {t(eras[steamEra].summary)}
            </p>
            {/* El texto se remonta al cambiar de época para animarse; los botones no, para no perder el foco */}
            <div
              key={eras[steamEra].id}
              className={styles["station__era-body"]}
            >
              <p className={styles["station__era-years"]}>
                {eras[steamEra].years.replace("hoy", t("hoy"))}
              </p>
              <p className={styles["station__era-name"]}>
                {t(eras[steamEra].name)}
              </p>
              <p className={styles["station__era-text"]}>
                {t(eras[steamEra].summary)}
              </p>
            </div>
            <div
              className={styles["station__era-pick"]}
              role="group"
              aria-label={t("Elegir época de Steam")}
            >
              {eras.map((era, index) => (
                <button
                  key={era.id}
                  type="button"
                  aria-pressed={index === steamEra}
                  onClick={() => pickEra(index)}
                >
                  {t(era.name)}
                </button>
              ))}
            </div>
          </aside>
        )}

        <div className={styles["station__info"]}>
          {active === 2 && (
            <ul
              className={styles["station__people"]}
              aria-label={t("Personal de Valve: abrir su ficha")}
            >
              {people.map((person) => (
                <li key={person.name}>
                  <Link href={`/valve/personas/${person.slug}`}>
                    {person.name}: {t(person.role)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {active === 1 && (
            <ol
              className={styles["station__sr"]}
              aria-label={t("Historia de Valve, año a año")}
            >
              {history.map((line) => (
                <li key={line.year + line.text}>
                  {line.year}: {t(line.text)}
                </li>
              ))}
            </ol>
          )}
          <div className={styles["station__text"]} key={active}>
            {active === 0 && (
              <>
                <p className={styles["station__kicker"]}>
                  {t("Enciclopedia de fans")}
                </p>
                <p
                  className={`${styles["station__title"]} ${styles["station__title--hero"]}`}
                  aria-hidden="true"
                >
                  {t("Valve, de Black Mesa a Steam")}
                </p>
                <p className={styles["station__summary"]}>
                  {t(
                    "Juegos, personajes, armas, mapas y lore de las sagas de Valve. Entra al mundo de Valve: su historia, su gente, su hardware, Steam y cinco universos.",
                  )}
                </p>
                <dl className={styles["station__stats"]}>
                  {stats.map((stat) => (
                    <div key={stat.label}>
                      <dt>{t(stat.label)}</dt>
                      <dd>{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
            {room && (
              <>
                <p className={styles["station__kicker"]}>{t(room.kicker)}</p>
                <h2 className={styles["station__title"]}>{t(room.title)}</h2>
                <p className={styles["station__summary"]}>{t(room.summary)}</p>
                <p className={styles["station__meta"]}>
                  {t(room.meta, { n: room.count })}
                </p>
              </>
            )}
            {active === stopCount - 1 && (
              <>
                <p className={styles["station__kicker"]}>
                  {t("Archivo de sagas")}
                </p>
                <h2 className={styles["station__title"]}>
                  {t("Universos de Valve")}
                </h2>
                <p className={styles["station__summary"]}>
                  {t(
                    "Half-Life, Portal, Team Fortress, Left 4 Dead y Counter-Strike: abre un cajón para ver sus juegos.",
                  )}
                </p>
                <div
                  className={styles["station__sagas"]}
                  role="group"
                  aria-label={t("Elegir universo")}
                >
                  {universes.map((universe) => (
                    <button
                      key={universe.id}
                      type="button"
                      aria-pressed={focus === universe.slug}
                      onClick={() =>
                        setFocus(focus === universe.slug ? null : universe.slug)
                      }
                      style={{ "--dot": universe.accent } as CSSProperties}
                    >
                      {t(universe.name)}
                    </button>
                  ))}
                  {focus && (
                    <>
                      <button
                        type="button"
                        className={styles["station__sagas-reset"]}
                        aria-label={t("Universo anterior")}
                        onClick={() => stepFocus(-1)}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        className={styles["station__sagas-reset"]}
                        aria-label={t("Universo siguiente")}
                        onClick={() => stepFocus(1)}
                      >
                        →
                      </button>
                      <button
                        type="button"
                        className={styles["station__sagas-reset"]}
                        onClick={() => setFocus(null)}
                      >
                        {t("Cerrar el cajón (Esc)")}
                      </button>
                    </>
                  )}
                </div>
                <p className={styles["station__sr"]} role="status">
                  {universes.find((universe) => universe.slug === focus)
                    ? t("Cajón de {name} abierto", {
                        name: t(
                          universes.find((universe) => universe.slug === focus)!
                            .name,
                        ),
                      })
                    : t("Archivero cerrado")}
                </p>
                {universes.map((universe) => (
                  <ul
                    key={universe.id}
                    className={styles["station__games"]}
                    aria-label={t("Juegos de {name}", {
                      name: t(universe.name),
                    })}
                    hidden={focus !== universe.slug}
                  >
                    {universe.games.map((game) => (
                      <li key={game.id}>
                        <Link
                          id={`station-game-${game.id}`}
                          href={game.href}
                          data-cover={game.cover}
                          data-elevator={universe.entry}
                          data-elevator-title={t(game.name)}
                          data-elevator-label={t("Juego")}
                        >
                          {t(game.name)} <small>{game.year}</small>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ))}
                {universes.map((universe) => (
                  <Link
                    key={universe.id}
                    id={`station-saga-${universe.slug}`}
                    href={`/universos/${universe.slug}`}
                    hidden={focus !== universe.slug}
                    className={styles["station__button"]}
                    data-elevator={universe.entry}
                    data-elevator-title={t(universe.name)}
                    data-elevator-label={t("Universo")}
                    onClick={startEntering}
                    style={{ "--dot": universe.accent } as CSSProperties}
                  >
                    {t("Entrar a {name}", { name: t(universe.name) })}
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </>
            )}
          </div>

          {active === 0 && (
            <div className={styles["station__actions"]}>
              <button
                type="button"
                className={styles["station__button"]}
                id="station-start"
                onClick={begin}
              >
                {t("Entrar al mundo")}
                <span aria-hidden="true">↓</span>
              </button>
              <Link
                href="/explorar"
                prefetch={false}
                className={styles["station__link"]}
              >
                {t("Explorar fichas")}
              </Link>
            </div>
          )}
          {room && (
            <Link
              id="station-enter"
              href={room.href}
              className={styles["station__button"]}
              data-dive={room.id}
              data-dive-title={t(room.title)}
              // La ventana de la entrada lleva la piel de la época que se está viendo
              data-dive-era={
                room.id === "steam" ? eras[steamEra]?.id : undefined
              }
              onClick={startEntering}
            >
              {t("Entrar a la sala")}
              <span aria-hidden="true">→</span>
            </Link>
          )}
          {active === stopCount - 1 && (
            <Link
              id="station-universes"
              href="/universos"
              className={styles["station__button"]}
              data-dive="universes"
              data-dive-drawers={JSON.stringify(
                universes.map((universe) => [
                  t(universe.name),
                  universe.accent,
                  universe.games.map((game) => game.cover).filter(Boolean),
                ]),
              )}
              data-dive-title={t("Universos")}
              onClick={startEntering}
            >
              {t("Ver todos los universos")}
              <span aria-hidden="true">→</span>
            </Link>
          )}
          <p className={styles["station__sr"]} role="status">
            {names[active]},{" "}
            {t("parada {n} de {total}", { n: active + 1, total: stopCount })}
          </p>
        </div>

        <nav
          className={styles["station__dots"]}
          aria-label={t("Ir a una parada")}
        >
          <ul>
            {names.map((name, index) => (
              <li key={name}>
                <button
                  type="button"
                  className={
                    index === active
                      ? `${styles["station__dot"]} ${styles["station__dot--on"]}`
                      : styles["station__dot"]
                  }
                  aria-label={name}
                  aria-current={index === active}
                  style={{ "--dot": accents[index] } as CSSProperties}
                  onClick={() => goTo(index)}
                />
              </li>
            ))}
          </ul>
        </nav>
        <p className={styles["station__hint"]} aria-hidden="true">
          {t("Desplaza para avanzar · ← →")}
        </p>
      </div>
      {intro && <ValveIntro onDone={finishIntro} />}
    </section>
  );
}
