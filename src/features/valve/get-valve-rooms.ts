import { getGameCover } from "@/data/game-covers";
import { getSteamEras } from "./get-steam-eras";
import { getValveHardware } from "./get-valve-hardware";
import { getValveMilestones } from "./get-valve-milestones";
import { getValvePeople } from "./get-valve-people";
import type { ValveRoom } from "./components/valve-rooms";

// Las cuatro salas de Valve con sus recuentos reales: las usan /valve y la portada
export function getValveRooms(): ValveRoom[] {
  const milestones = getValveMilestones();
  // Cuatro lanzamientos que marcan la cronología
  const shots = (
    [
      ["half-life", 1998],
      ["half-life-2", 2004],
      ["portal", 2007],
      ["half-life-alyx", 2020],
    ] as const
  ).map(([gameId, year]) => ({ year, image: getGameCover(gameId)! }));
  const people = getValvePeople();
  const badges = people
    .flatMap(({ name, role, image }) => (image ? [{ name, role, image }] : []))
    .slice(0, 3);
  const device = getValveHardware().find((item) => item.id === "valve-index");

  return [
    {
      id: "history",
      kicker: "Sala 01",
      title: "Historia",
      summary:
        "De los antiguos empleados de Microsoft a Half-Life, Steam y Steam Deck: los hitos de la empresa, año a año, con su fuente.",
      meta: "{n} hitos",
      count: milestones.length,
      href: "/valve/historia",
      visual: { kind: "timeline", shots },
    },
    {
      id: "people",
      kicker: "Sala 02",
      title: "Gente",
      summary:
        "Fundadores, guionistas y diseñadores: las personas clave de Valve y lo que hicieron.",
      meta: "{n} personas",
      count: people.length,
      href: "/valve/personas",
      visual: {
        kind: "badges",
        people: badges,
        more: people.length - badges.length,
      },
    },
    {
      id: "hardware",
      kicker: "Sala 03",
      title: "Hardware",
      summary:
        "Mandos, realidad virtual y ordenadores portátiles: los dispositivos que Valve ha diseñado, con su ficha técnica.",
      meta: "{n} dispositivos",
      count: getValveHardware().length,
      href: "/valve/hardware",
      visual: { kind: "device", image: device!.image! },
    },
    {
      id: "steam",
      kicker: "Sala 04",
      title: "Steam",
      summary:
        "Cómo una herramienta de actualizaciones se convirtió en la mayor tienda de juegos de PC, en sus tres épocas.",
      meta: "{n} épocas",
      count: getSteamEras().length,
      href: "/valve/steam",
      visual: {
        kind: "steam",
        eras: getSteamEras().map((era) => ({
          id: era.id,
          name: era.name,
          years: `${era.yearFrom}–${era.yearTo ?? "hoy"}`,
        })),
      },
    },
  ];
}
