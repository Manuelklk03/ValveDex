import { getSteamEras } from "./get-steam-eras";
import { getValveHardware } from "./get-valve-hardware";
import { getValveMilestones } from "./get-valve-milestones";
import { getValvePeople } from "./get-valve-people";
import type { ValveRoom } from "./components/valve-rooms";

// Las cuatro salas de Valve con sus recuentos reales: las usan /valve y la portada
export function getValveRooms(): ValveRoom[] {
  const milestones = getValveMilestones();
  const first = Math.min(...milestones.map((milestone) => milestone.year));
  const last = Math.max(...milestones.map((milestone) => milestone.year));
  // Un año por barra, también los que no tienen hitos
  const counts = Array.from({ length: last - first + 1 }, (_, i) => ({
    year: first + i,
    count: milestones.filter((milestone) => milestone.year === first + i)
      .length,
  }));
  const device = getValveHardware().find((item) => item.id === "valve-index");

  return [
    {
      id: "history",
      kicker: "Sala 01",
      title: "Historia",
      summary:
        "De los antiguos empleados de Microsoft a Half-Life, Steam y Steam Deck: los hitos de la empresa, año a año, con su fuente.",
      meta: `${milestones.length} hitos`,
      href: "/valve/historia",
      visual: { kind: "years", counts },
    },
    {
      id: "people",
      kicker: "Sala 02",
      title: "Gente",
      summary:
        "Fundadores, guionistas y diseñadores: las personas clave de Valve y lo que hicieron.",
      meta: `${getValvePeople().length} personas`,
      href: "/valve/personas",
      visual: {
        kind: "names",
        names: getValvePeople().map((person) => person.name),
      },
    },
    {
      id: "hardware",
      kicker: "Sala 03",
      title: "Hardware",
      summary:
        "Mandos, realidad virtual y ordenadores portátiles: los dispositivos que Valve ha diseñado, con su ficha técnica.",
      meta: `${getValveHardware().length} dispositivos`,
      href: "/valve/hardware",
      visual: { kind: "device", image: device!.image! },
    },
    {
      id: "steam",
      kicker: "Sala 04",
      title: "Steam",
      summary:
        "Cómo una herramienta de actualizaciones se convirtió en la mayor tienda de juegos de PC, en sus tres épocas.",
      meta: `${getSteamEras().length} épocas`,
      href: "/valve/steam",
      visual: {
        kind: "steam",
        eras: getSteamEras().map((era) => ({
          name: era.name,
          years: `${era.yearFrom}–${era.yearTo ?? "hoy"}`,
        })),
      },
    },
  ];
}
