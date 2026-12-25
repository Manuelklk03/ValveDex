import type { Entry } from "@/domain/entry";
import type { Source } from "@/domain/source";

// Armas que puede llevar cada NPC de Half-Life 2 y su comportamiento, leídos del código de
// los NPC publicado por Valve (Source SDK 2013). Solo lo que el código respalda: las
// cifras de salud y daño no se copian porque dependen de los archivos de dificultad del juego.

function sdk(file: string): Source {
  return {
    title: `${file} - Source SDK 2013 (Valve)`,
    url: `https://github.com/ValveSoftware/source-sdk-2013/blob/master/src/game/server/${file}`,
    kind: "official",
  };
}

type NpcBehavior = { notes: string[]; files: string[] };

const behaviors: Record<string, NpcBehavior> = {
  "hl2-civil-protection": {
    notes: [
      "Armas en el código: pistola, subfusil SMG1 y porra eléctrica (stunstick). Su puntería se califica «muy buena» con el subfusil y «pobre» con la pistola, y con una pistola equipada la lleva guardada hasta que saca el arma.",
      "Puede llevar manhacks que despliega en combate: el NPC tiene un campo con su número y un indicador que impide el despliegue.",
    ],
    files: ["hl2/npc_metropolice.cpp"],
  },
  "hl2-overwatch-soldier": {
    notes: [
      "Armas en el código: rifle de pulso AR2, escopeta y subfusil SMG1, además de un lanzagranadas con su propia animación. Con la escopeta cambia el aspecto del modelo (el «shotgunner») y su puntería pasa a «perfecta»; con el AR2 es «buena» («muy buena» en los episodios) y con el SMG1, «buena».",
      "Lanza granadas de fragmentación si tiene espacio libre y puede soltar una al morir.",
    ],
    files: ["hl2/npc_combine.cpp", "hl2/npc_combines.cpp"],
  },
  "hl2-combine-elite": {
    notes: [
      "El código exige que el soldado de élite lleve un AR2 y avisa si no lo lleva. Puede disparar la bola de energía del AR2 (disparo alternativo) cuando el escuadrón puede alcanzar con ella la última posición conocida del jugador.",
      "Tiene sus propios valores de salud y patada, distintos de los del soldado normal, y al morir suelta munición del disparo alternativo del AR2, salvo que lo disuelva un campo de energía.",
    ],
    files: ["hl2/npc_combine.cpp", "hl2/npc_combines.cpp"],
  },
  "hl2-strider": {
    notes: [
      "Dispone de una ametralladora y de un cañón: el código tiene entradas para fijar el objetivo de cada uno.",
      "Se agacha cuando dispara a un enemigo cercano y se levanta cuando lo tiene lejos; el código lo marca con dos distancias de referencia, de 4.000 y 6.000 unidades.",
    ],
    files: ["hl2/npc_strider.cpp"],
  },
  "hl2-gunship": {
    notes: [
      "Dispara su cañón en ráfagas (el código tiene un tamaño de ráfaga y una distancia mínima propios) y cuenta con un ataque de «bellyblast» que ejecuta sobre su objetivo a unos 512 de altura.",
    ],
    files: ["hl2/npc_combinegunship.cpp"],
  },
  "hl2-fast-zombie": {
    notes: [
      "Ataca saltando sobre su presa (salto de hasta 128 unidades de altura) y el código le da un comportamiento de trepar.",
      "También puede saltar sobre un vehículo para atacar a quien lo conduzca.",
    ],
    files: ["hl2/npc_fastzombie.cpp"],
  },
  "hl2-classic-zombie": {
    notes: [
      "El código lo describe como un zombi lento que solo ataca cuerpo a cuerpo.",
      "El headcrab de su cabeza puede soltarse al dañarlo, y el zombi puede quedar reducido a un torso.",
    ],
    files: ["hl2/npc_zombie.cpp"],
  },
  "hl2-poison-zombie": {
    notes: [
      "Lleva hasta tres headcrabs venenosos a la espalda. A corta distancia saltan desde su nido; a larga distancia arranca uno y lo lanza contra su enemigo.",
    ],
    files: ["hl2/npc_PoisonZombie.cpp"],
  },
  "hl2-classic-headcrab": {
    notes: [
      "Puede enterrarse y salir de nuevo (hay una búsqueda de punto de entierro y un campo de visión propio cuando está enterrado), y un indicador del mapa lo coloca colgado del techo.",
    ],
    files: ["hl2/npc_headcrab.cpp"],
  },
  "hl2-antlion": {
    notes: [
      "Puede empezar enterrada y salir al activarse; el código tiene entradas para enterrarla y desenterrarla.",
    ],
    files: ["hl2/npc_antlion.cpp"],
  },
  "hl2-antlion-guard": {
    notes: [
      "Ataca embistiendo (con un daño de carga propio) y empujando con un golpe a los objetos físicos que encuentra.",
      "En los episodios, la versión «de caverna» envenena al jugador hasta dejarlo en 12 puntos de salud, para que le dé tiempo a regenerarse antes de la siguiente embestida.",
    ],
    files: ["hl2/npc_antlionguard.cpp"],
  },
  "hl2-manhack": {
    notes: [
      "Ataca con unas cuchillas giratorias y su código incluye un comportamiento de enjambre, que está activado por defecto.",
    ],
    files: ["hl2/npc_manhack.cpp"],
  },
  "hl2-rollermine": {
    notes: [
      "Descarga una sacudida eléctrica (daño de tipo «shock») al tocar a su víctima.",
      "Si Alyx la hackea, o el jugador la sostiene con el arma gravitatoria, deja de contar como Combine y pasa a una clase propia; una mina hackeada acaba apagándose y detonando.",
      "Si se la golpea con el arma gravitatoria, queda aturdida un instante antes de volver a atacar.",
    ],
    files: ["hl2/npc_rollermine.cpp"],
  },
  "hl2-city-scanner": {
    notes: [
      "Inspecciona a las personas y las fotografía: el código tiene campos para decidir si inspecciona, si solo inspecciona al jugador o nunca lo hace, y guarda si ya tomó la foto.",
    ],
    files: ["hl2/npc_scanner.cpp"],
  },
  "hl2-sentry-gun": {
    notes: [
      "Es hostil (clase Combine), pero si Alyx la hackea pasa a ser una aliada del jugador y deja de atacarlo.",
    ],
    files: ["hl2/npc_turret_floor.cpp"],
  },
  "hl2-combine-dropship": {
    notes: [
      "Transporta tropas que salen al aterrizar. Puede soltar un contenedor de soldados, un Strider o un transporte blindado, y el contenedor lleva un cañón propio.",
    ],
    files: ["hl2/npc_combinedropship.cpp"],
  },
  "ep1-zombine": {
    notes: [
      "Saca el pasador de una granada cuando se acerca (el código lo hace a menos de 256 unidades) y puede correr. El código prevé que suelte la granada para que el arma gravitatoria la recoja.",
    ],
    files: ["hl2/npc_zombine.cpp"],
  },
  "ep2-hunter": {
    notes: [
      "Dispara salvas de ocho dardos explosivos por defecto, a distancias entre 100 y 1.200 unidades. Los dardos estallan unos 2,5 segundos después de clavarse.",
      "También ataca embistiendo: el código le da un ataque de carga con su propio daño.",
    ],
    files: ["episodic/npc_hunter.cpp"],
  },
  "ep2-lone-vort": {
    notes: [
      "Ataca con un rayo de energía que carga con las manos (el código distingue el rayo de las ráfagas pequeñas de sus brazos) y puede curar a un aliado.",
      "También puede extraer la esencia de la larva de hormiga león (bugbait) cuando se le da la orden.",
    ],
    files: ["hl2/npc_vortigaunt_episodic.cpp"],
  },
  "alyx-vance": {
    notes: [
      "El código de Alyx distingue cuatro armas: su pistola (alyxgun), el subfusil SMG1, la escopeta y el rifle de pulso AR2.",
    ],
    files: ["hl2/npc_alyx_episodic.cpp"],
  },
  "hl2-barney-calhoun": {
    notes: [
      "En Episode One, si lleva un AR2, el código le permite disparar a quemarropa para que pueda defenderse en el mapa c17_05.",
    ],
    files: ["hl2/npc_barney.cpp"],
  },
  d0g: {
    notes: [
      "Su código incluye un comportamiento de coger y lanzar objetos: puede devolver al jugador lo que este le arroja y lanzar un objeto hacia un blanco indicado.",
    ],
    files: ["hl2/npc_dog.cpp"],
  },
};

export function withNpcBehavior(entry: Entry): Entry {
  const extra = behaviors[entry.id];
  if (!extra) return entry;
  return {
    ...entry,
    notes: [...(entry.notes ?? []), ...extra.notes],
    sources: [...entry.sources, ...extra.files.map(sdk)],
  };
}

export const npcBehaviorIds = Object.keys(behaviors);
