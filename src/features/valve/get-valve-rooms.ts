import { getGameCover } from "@/data/game-covers";
import type { MediaAsset } from "@/domain/media-asset";
import { getSteamEras } from "./get-steam-eras";
import { getMilestoneGame } from "./get-valve-links";
import { getValveHardware } from "./get-valve-hardware";
import { getValveMilestones } from "./get-valve-milestones";
import { getValvePeople } from "./get-valve-people";
import type { ValveRoom } from "./components/valve-rooms";

// Las cuatro salas de Valve con sus recuentos reales: las usan /valve y la portada
export function getValveRooms(): ValveRoom[] {
  // Cuatro fotos reales por sala para el índice
  const four = (images: (MediaAsset | undefined)[]) =>
    images.flatMap((image) => (image ? [image] : [])).slice(0, 4);

  return [
    {
      id: "history",
      kicker: "Sala 01 · Línea de producción",
      title: "Historia",
      summary:
        "De los antiguos empleados de Microsoft a Half-Life, Steam y Steam Deck: los hitos de la empresa, año a año, con su fuente.",
      meta: `${getValveMilestones().length} hitos`,
      href: "/valve/historia",
      photos: four(
        getValveMilestones().map(
          (milestone) =>
            milestone.image ?? getMilestoneGame(milestone.id)?.cover,
        ),
      ),
    },
    {
      id: "people",
      kicker: "Sala 02 · Credenciales",
      title: "Gente",
      summary:
        "Fundadores, guionistas y diseñadores: las personas clave de Valve y lo que hicieron.",
      meta: `${getValvePeople().length} personas`,
      href: "/valve/personas",
      photos: four(getValvePeople().map((person) => person.image)),
    },
    {
      id: "hardware",
      kicker: "Sala 03 · Laboratorio",
      title: "Hardware",
      summary:
        "Mandos, realidad virtual y ordenadores portátiles: los dispositivos que Valve ha diseñado, con su ficha técnica.",
      meta: `${getValveHardware().length} dispositivos`,
      href: "/valve/hardware",
      photos: four([...getValveHardware()].reverse().map((item) => item.image)),
    },
    {
      id: "steam",
      kicker: "Sala 04 · La plataforma",
      title: "Steam",
      summary:
        "Cómo una herramienta de actualizaciones se convirtió en la mayor tienda de juegos de PC, en sus tres épocas.",
      meta: `${getSteamEras().length} épocas`,
      href: "/valve/steam",
      photos: four(
        [
          "counter-strike-2",
          "half-life-alyx",
          "portal-2",
          "team-fortress-2",
        ].map((id) => getGameCover(id)),
      ),
    },
  ];
}
