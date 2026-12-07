// Vocabulario de la cabecera de cada apartado, por juego: cómo llama cada juego a «sus» salas. Un armero en
// Half-Life es una intendencia en Opposing Force y una taquilla de seguridad en Blue Shift. Las claves son la
// variante del dossier (look.variant); un juego sin entrada usa la voz de serie.

import type { GameSectionId } from "@/domain/game-section";

export type BannerSection = Exclude<GameSectionId, "lore">;

export type BannerVoice = {
  // Cómo se numera cada sala: «Sala 02», «Anexo 02»…
  roomWord: string;
  sections: Record<BannerSection, { sign: string; note: string }>;
};

export const defaultBannerVoice: BannerVoice = {
  roomWord: "Sala",
  sections: {
    maps: { sign: "Planos", note: "Cartografía de campo" },
    weapons: { sign: "Armero", note: "Material reglamentario" },
    characters: { sign: "Expedientes", note: "Personal e identidades" },
    enemies: { sign: "Especímenes", note: "Amenazas catalogadas" },
    trivia: { sign: "Archivo", note: "Notas de desarrollo" },
    "easter-eggs": { sign: "Reservado", note: "Material oculto" },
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
};
