// Vocabulario de la cabecera de cada apartado, por juego: cómo llama cada juego a «sus» salas. Un armero en
// Half-Life es una intendencia en Opposing Force y una taquilla de seguridad en Blue Shift. Las claves son la
// variante del dossier (look.variant); un juego sin entrada usa la voz de serie.

import type { GameSectionId } from "@/domain/game-section";

export type BannerSection = Exclude<GameSectionId, "lore">;

// «Modos» y «Equipos» solo existen en los juegos multijugador: el resto de voces no los nombra
type LegacySection = Exclude<
  BannerSection,
  "modes" | "teams" | "gloves" | "cosmetics" | "taunts"
>;
type Room = { sign: string; note: string };

export type BannerVoice = {
  // Cómo se numera cada sala: «Sala 02», «Anexo 02»…
  roomWord: string;
  sections: Record<LegacySection, Room> &
    Partial<
      Record<"modes" | "teams" | "gloves" | "cosmetics" | "taunts", Room>
    >;
};

export const defaultBannerVoice: BannerVoice & {
  sections: Record<BannerSection, Room>;
} = {
  roomWord: "Sala",
  sections: {
    maps: { sign: "Planos", note: "Cartografía de campo" },
    weapons: { sign: "Armero", note: "Material reglamentario" },
    characters: { sign: "Expedientes", note: "Personal e identidades" },
    enemies: { sign: "Especímenes", note: "Amenazas catalogadas" },
    trivia: { sign: "Archivo", note: "Notas de desarrollo" },
    "easter-eggs": { sign: "Reservado", note: "Material oculto" },
    modes: { sign: "Reglamento", note: "Cómo se juega cada partida" },
    teams: { sign: "Bandos", note: "Quién se enfrenta a quién" },
    gloves: { sign: "Vestuario", note: "Guantes para probarse" },
    cosmetics: { sign: "Taquilla", note: "Sombreros para probarse" },
    taunts: { sign: "Escenario", note: "Burlas para ver" },
  },
};

export const bannerVoices: Record<string, BannerVoice> = {
  // Black Mesa, finales de los 90: laboratorio, taquillas y terminales
  "half-life": {
    roomWord: "Sala",
    sections: {
      maps: { sign: "Sectores", note: "Planos de la instalación" },
      weapons: { sign: "Armero", note: "Material de laboratorio y seguridad" },
      characters: { sign: "Personal", note: "Fichas de Black Mesa" },
      enemies: { sign: "Especímenes", note: "Fauna de Xen y del incidente" },
      trivia: { sign: "Archivo", note: "Notas de desarrollo" },
      "easter-eggs": {
        sign: "Reservado",
        note: "Taquillas y rincones ocultos",
      },
    },
  },
  // HECU: operaciones, partes tácticos e intendencia
  "opposing-force": {
    roomWord: "Anexo",
    sections: {
      maps: { sign: "Zona de operaciones", note: "Mapa táctico" },
      weapons: { sign: "Intendencia", note: "Equipo reglamentario HECU" },
      characters: { sign: "Filiación", note: "Mandos y escuadra" },
      enemies: { sign: "Hostiles", note: "Parte de amenazas" },
      trivia: { sign: "Diario", note: "Notas de campaña" },
      "easter-eggs": { sign: "Clasificado", note: "Solo personal autorizado" },
    },
  },
  // Seguridad de Black Mesa: vigilancia, credenciales y registro de turno
  "blue-shift": {
    roomWord: "Puesto",
    sections: {
      maps: { sign: "Vigilancia", note: "Cámaras por sector" },
      weapons: { sign: "Taquilla", note: "Equipo del guardia" },
      characters: { sign: "Credenciales", note: "Personal y accesos" },
      enemies: { sign: "Alertas", note: "Incidentes registrados" },
      trivia: { sign: "Turno", note: "Registro de servicio" },
      "easter-eggs": { sign: "Restringido", note: "Acceso de nivel superior" },
    },
  },
  // Materiales Anómalos: cuaderno de laboratorio y muestras
  decay: {
    roomWord: "Prueba",
    sections: {
      maps: { sign: "Zonas de pruebas", note: "Plano del laboratorio" },
      weapons: { sign: "Prototipos", note: "Equipo experimental" },
      characters: { sign: "Investigadoras", note: "Registro de personal" },
      enemies: { sign: "Muestras", note: "Especímenes en contención" },
      trivia: { sign: "Cuaderno", note: "Notas del proyecto" },
      "easter-eggs": { sign: "Fuera de protocolo", note: "Muestra reservada" },
    },
  },
  // Resistencia y Alianza: alijos, boletines y pintadas
  "half-life-2": {
    roomWord: "Sector",
    sections: {
      maps: { sign: "Rutas", note: "Mapa de la Resistencia" },
      weapons: {
        sign: "Alijo",
        note: "Armas de la Resistencia y de la Alianza",
      },
      characters: { sign: "Archivo", note: "Aliados y figuras de la Alianza" },
      enemies: { sign: "Boletín", note: "Amenazas de la Alianza" },
      trivia: { sign: "Frecuencia", note: "Emisión clandestina" },
      "easter-eggs": { sign: "Pintadas", note: "Mensajes en las paredes" },
    },
  },
  // Colapso de la Ciudadela: evacuación y contención
  "half-life-2-episode-one": {
    roomWord: "Planta",
    sections: {
      maps: { sign: "Evacuación", note: "Rutas de salida" },
      weapons: { sign: "Suministros", note: "Lo que queda a mano" },
      characters: { sign: "Supervivientes", note: "Lista de evacuación" },
      enemies: { sign: "Contención", note: "Amenazas activas" },
      trivia: { sign: "Registro", note: "Datos de la emergencia" },
      "easter-eggs": { sign: "Sellado", note: "Compartimento cerrado" },
    },
  },
  // White Forest: mapas topográficos y cuaderno de campo
  "half-life-2-episode-two": {
    roomWord: "Parcela",
    sections: {
      maps: { sign: "Topografía", note: "Caminos de las afueras" },
      weapons: { sign: "Taller", note: "Armas de White Forest" },
      characters: { sign: "Base", note: "Gente de White Forest" },
      enemies: { sign: "Fauna", note: "Cuaderno de campo" },
      trivia: { sign: "Diario", note: "Notas de campo" },
      "easter-eggs": { sign: "Escondite", note: "Secretos del bosque" },
    },
  },
  // Realidad virtual: interfaz, guante y registro Combine
  "half-life-alyx": {
    roomWord: "Zona",
    sections: {
      maps: { sign: "Sistema", note: "Mapa de la Zona de Cuarentena" },
      weapons: { sign: "Banco", note: "Equipo y guantes" },
      characters: { sign: "Contactos", note: "Aliados de la Resistencia" },
      enemies: { sign: "Registro Combine", note: "Amenazas de City 17" },
      trivia: { sign: "Datos", note: "Notas de la instalación" },
      "easter-eggs": { sign: "Guardado", note: "Rincones ocultos" },
    },
  },
  // Aperture clínica: cámaras de pruebas y sujetos
  portal: {
    roomWord: "Sala",
    sections: {
      maps: { sign: "Cámaras", note: "Cámaras de pruebas" },
      weapons: { sign: "Equipo", note: "Dispositivos de pruebas" },
      characters: { sign: "Sujetos", note: "Personal y sujetos de pruebas" },
      enemies: { sign: "Seguridad", note: "Sistemas de defensa" },
      trivia: { sign: "Archivo", note: "Registros internos" },
      "easter-eggs": { sign: "Reservado", note: "Sala sin catalogar" },
    },
  },
  // Aperture en ruinas: galerías, geles y robots
  "portal-2": {
    roomWord: "Galería",
    sections: {
      maps: { sign: "Complejo", note: "Galerías de Aperture" },
      weapons: { sign: "Geles", note: "Dispositivos y propulsión" },
      characters: { sign: "Núcleos", note: "Personal y robots" },
      enemies: { sign: "Defensas", note: "Torretas y sistemas" },
      trivia: { sign: "Registros", note: "Archivo de la instalación" },
      "easter-eggs": { sign: "Sin catalogar", note: "Rincones olvidados" },
    },
  },
  // Team Fortress Classic: parte de guerra de un campo de batalla de 1999
  "team-fortress-classic": {
    roomWord: "Frente",
    sections: {
      maps: { sign: "Campos", note: "Mapas de captura" },
      weapons: { sign: "Arsenal", note: "Armas por clase" },
      characters: { sign: "Alistados", note: "Clases y mercenarios" },
      enemies: { sign: "Bando rival", note: "El otro equipo" },
      trivia: { sign: "Diario", note: "Notas de campaña" },
      "easter-eggs": { sign: "Secreto", note: "Rincones del campo" },
    },
  },
  // Team Fortress 2: cartel retro de Mann Co.
  "team-fortress-2": {
    roomWord: "Anuncio",
    sections: {
      maps: { sign: "Cartelera", note: "Mapas de Mann Co." },
      weapons: { sign: "Catálogo", note: "Armas y equipo" },
      characters: { sign: "Reparto", note: "Mercenarios y rostros" },
      enemies: { sign: "Rivales", note: "Robots y monstruos" },
      trivia: { sign: "Noticias", note: "Curiosidades de Mann Co." },
      "easter-eggs": { sign: "Oferta oculta", note: "Solo para clientes" },
    },
  },
  // Left 4 Dead: refugio, paredes con spray y cinta de cuarentena
  "left-4-dead": {
    roomWord: "Refugio",
    sections: {
      maps: { sign: "Rutas", note: "Campañas y refugios" },
      weapons: { sign: "Suministros", note: "Armas y objetos" },
      characters: { sign: "Supervivientes", note: "Los cuatro inmunes" },
      enemies: { sign: "Infectados", note: "Comunes y especiales" },
      trivia: { sign: "Diario", note: "Notas de los supervivientes" },
      "easter-eggs": { sign: "Pintada", note: "Mensajes en las paredes" },
    },
  },
  // Left 4 Dead 2: el Sur profundo
  "left-4-dead-2": {
    roomWord: "Parada",
    sections: {
      maps: { sign: "Carretera", note: "Campañas del Sur" },
      weapons: { sign: "Alijo", note: "Armas y objetos" },
      characters: { sign: "Grupo", note: "Los cuatro supervivientes" },
      enemies: { sign: "Infectados", note: "Comunes y especiales" },
      trivia: { sign: "Cuaderno", note: "Notas de viaje" },
      "easter-eggs": { sign: "Escondrijo", note: "Mensajes en las paredes" },
    },
  },
  // Counter-Strike: sala táctica, comunicaciones y mapas de operaciones
  "counter-strike": {
    roomWord: "Ronda",
    sections: {
      maps: { sign: "Mapas", note: "Zonas de bombas y rehenes" },
      weapons: { sign: "Compra", note: "Menú de armas y equipo" },
      characters: { sign: "Unidades", note: "T y antiterroristas" },
      enemies: { sign: "Bando rival", note: "Unidades contrarias" },
      trivia: { sign: "Informe", note: "Notas de la comunidad" },
      "easter-eggs": { sign: "Secreto", note: "Rincones de los mapas" },
    },
  },
  "counter-strike-source": {
    roomWord: "Ronda",
    sections: {
      maps: { sign: "Mapas", note: "Zonas de bombas y rehenes" },
      weapons: { sign: "Compra", note: "Menú de armas y equipo" },
      characters: { sign: "Unidades", note: "T y antiterroristas" },
      enemies: { sign: "Bando rival", note: "Unidades contrarias" },
      trivia: { sign: "Informe", note: "Notas de la comunidad" },
      "easter-eggs": { sign: "Secreto", note: "Rincones de los mapas" },
    },
  },
  "counter-strike-global-offensive": {
    roomWord: "Ronda",
    sections: {
      maps: { sign: "Mapas", note: "Pool competitivo" },
      weapons: { sign: "Compra", note: "Armas y economía" },
      characters: { sign: "Agentes", note: "T y antiterroristas" },
      enemies: { sign: "Bando rival", note: "Unidades contrarias" },
      trivia: { sign: "Estadísticas", note: "Datos de partida" },
      "easter-eggs": { sign: "Secreto", note: "Rincones de los mapas" },
    },
  },
  "counter-strike-2": {
    roomWord: "Ronda",
    sections: {
      maps: { sign: "Mapas", note: "Source 2" },
      weapons: { sign: "Compra", note: "Armas y economía" },
      characters: { sign: "Agentes", note: "T y antiterroristas" },
      enemies: { sign: "Bando rival", note: "Unidades contrarias" },
      trivia: { sign: "Estadísticas", note: "Datos de partida" },
      "easter-eggs": { sign: "Secreto", note: "Rincones de los mapas" },
    },
  },
  "counter-strike-condition-zero": {
    roomWord: "Misión",
    sections: {
      maps: { sign: "Operaciones", note: "Misiones de campaña" },
      weapons: { sign: "Armería", note: "Equipo de misión" },
      characters: { sign: "Escuadra", note: "Unidades y bots" },
      enemies: { sign: "Objetivos", note: "Fuerzas hostiles" },
      trivia: { sign: "Informe", note: "Notas de campaña" },
      "easter-eggs": { sign: "Reservado", note: "Material oculto" },
    },
  },
  "counter-strike-condition-zero-deleted-scenes": {
    roomWord: "Misión",
    sections: {
      maps: { sign: "Misiones", note: "Cuaderno de campaña" },
      weapons: { sign: "Armería", note: "Equipo de misión" },
      characters: { sign: "Escuadra", note: "Unidades y facciones" },
      enemies: { sign: "Amenazas", note: "Fuerzas hostiles" },
      trivia: { sign: "Cinta", note: "Material recortado" },
      "easter-eggs": { sign: "Reservado", note: "Material oculto" },
    },
  },
};

// Modos y equipos de los juegos multijugador: cada saga los cuenta a su manera. Se añaden a las voces ya
// escritas para no tocar los seis apartados de siempre
const multiplayerRooms: Record<
  string,
  Partial<Record<"modes" | "teams", Room>>
> = {
  "team-fortress-classic": {
    teams: { sign: "Cuarteles", note: "RED y BLU, base contra base" },
    modes: { sign: "Reglamento", note: "Captura la bandera y compañía" },
  },
  "team-fortress-2": {
    teams: { sign: "Vestuario", note: "RED, BLU y el ejército GRAY" },
    modes: { sign: "Cartelera", note: "Los modos de las partidas de Mann Co." },
  },
  "left-4-dead": {
    modes: { sign: "Director", note: "Campaña, Versus y Supervivencia" },
  },
  "left-4-dead-2": {
    modes: { sign: "Director", note: "Los modos de la secuela" },
  },
};

for (const variant of Object.keys(bannerVoices)) {
  const rooms =
    multiplayerRooms[variant] ??
    (variant.startsWith("counter-strike")
      ? {
          teams: { sign: "Bandos", note: "Terroristas contra antiterroristas" },
          modes: { sign: "Objetivos", note: "Bomba, rehenes y más" },
        }
      : undefined);
  if (rooms) Object.assign(bannerVoices[variant].sections, rooms);
}
