// Generado por scripts/bake-tf2-extra-weapons.mjs desde los archivos del juego. No editar a mano.
import type { Entry } from "@/domain/entry";
import type { EntryRelation } from "@/domain/entry-relation";
import { steamSources } from "./steam-sources";

const source = steamSources["team-fortress-2"];

export const tf2ExtraWeapons: Entry[] = [
  {
    id: "tf-weapon-force-a-nature",
    slug: "arma-force-a-nature",
    name: "Force-a-Nature",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Scout. Esta arma tiene un cargador que se recarga de una sola vez. Empuja al objetivo y al tirador. +50 % de velocidad de disparo. +20 % de balas por disparo. -10 % de daño. -66 % de tamaño de cargador.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-force-a-nature-team-fortress-2.webp",
            alt: "Force-a-Nature, imagen de inventario del juego",
            width: 465,
            height: 249,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_double_barrel_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-force-a-nature-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-bonk-atomic-punch",
    slug: "arma-bonk-atomic-punch",
    name: "Bonk! Atomic Punch",
    category: "weapons",
    details: {
      slot: 2,
    },
    summary:
      "Arma secundaria desbloqueable: Scout. Bébetela para volverte invulnerable al daño durante 8 segundos. No puedes atacar durante ese tiempo. El daño absorbido te ralentizará cuando el efecto acabe.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-bonk-atomic-punch-team-fortress-2.webp",
            alt: "Bonk! Atomic Punch, imagen de inventario del juego",
            width: 281,
            height: 191,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_energy_drink/c_energy_drink_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-bonk-atomic-punch-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-crit-a-cola",
    slug: "arma-crit-a-cola",
    name: "Crit-a-Cola",
    category: "weapons",
    details: {
      slot: 2,
    },
    summary:
      "Arma secundaria desbloqueable: Scout. Mientras esté activo: tus ataques se volverán minicríticos y te marcarán de muerte durante 5 segundos.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-crit-a-cola-team-fortress-2.webp",
            alt: "Crit-a-Cola, imagen de inventario del juego",
            width: 281,
            height: 191,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_energy_drink/c_critcola_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-boston-basher",
    slug: "arma-boston-basher",
    name: "Boston Basher",
    category: "weapons",
    details: {
      slot: 3,
    },
    summary:
      "Arma cuerpo a cuerpo desbloqueable: Scout. Al impactar: 5 segundos de hemorragia. Al fallar: te golpeas a ti mismo. Idiota.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-boston-basher-team-fortress-2.webp",
            alt: "Boston Basher, imagen de inventario del juego",
            width: 398,
            height: 309,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_boston_basher/c_boston_basher_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-boston-basher-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-mad-milk",
    slug: "arma-mad-milk",
    name: "Mad Milk",
    category: "weapons",
    details: {
      slot: 2,
    },
    summary:
      "Arma secundaria desbloqueable: Scout. El jugador se cura del 60 % de los daños infligidos. a un enemigo cubierto de leche. Puede usarse para apagar el fuego. Apagar a compañeros de equipo en llamas reduce el tiempo de recarga un -20 %.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-mad-milk-team-fortress-2.webp",
            alt: "Mad Milk, imagen de inventario del juego",
            width: 283,
            height: 212,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_madmilk/c_madmilk_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-black-box",
    slug: "arma-black-box",
    name: "Black Box",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Soldier. Al impactar: obtiene hasta +20 de salud por ataque. -25 % de tamaño de cargador.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-black-box-team-fortress-2.webp",
            alt: "Black Box, imagen de inventario del juego",
            width: 402,
            height: 245,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_blackbox/c_blackbox_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-black-box-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-liberty-launcher",
    slug: "arma-liberty-launcher",
    name: "Liberty Launcher",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Soldier. +40 % de velocidad de proyectiles. -25 % de daño. +25 % de tamaño de cargador. -25 % de daño explosivo por saltos con cohete.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-liberty-launcher-team-fortress-2.webp",
            alt: "Liberty Launcher, imagen de inventario del juego",
            width: 439,
            height: 164,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_liberty_launcher/c_liberty_launcher_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-liberty-launcher-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-buff-banner",
    slug: "arma-buff-banner",
    name: "Buff Banner",
    category: "weapons",
    details: {
      slot: 2,
    },
    summary:
      "Arma secundaria desbloqueable: Soldier. Proporciona un subidón ofensivo que. provoca minicríticos en los compañeros de equipo cercanos.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-buff-banner-team-fortress-2.webp",
            alt: "Buff Banner, imagen de inventario del juego",
            width: 318,
            height: 322,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_buffpack/c_buffpack_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-buff-banner-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-cow-mangler-5000",
    slug: "arma-cow-mangler-5000",
    name: "Cow Mangler 5000",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Soldier. No necesita munición. Disparo secundario: un disparo cargado que provoca. minicríticos, quema a los jugadores. y desactiva las construcciones durante 4 segundos. Solo inflige un 20 % de daño a construcciones. Causa minicríticos cuando normalmente provocaría críticos. Sin impactos críticos aleatorios.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-cow-mangler-5000-team-fortress-2.webp",
            alt: "Cow Mangler 5000, imagen de inventario del juego",
            width: 413,
            height: 292,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_drg_cowmangler/c_drg_cowmangler_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-cow-mangler-5000-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-escape-plan",
    slug: "arma-escape-plan",
    name: "Escape Plan",
    category: "weapons",
    details: {
      slot: 3,
    },
    summary:
      "Arma cuerpo a cuerpo desbloqueable: Soldier. Cuando el arma está activa:. Aumenta la velocidad del usuario a medida que lo hieren. -90 % de curación procedente de un Medic. Estarás marcado de muerte mientras esté activo y durante un breve periodo de tiempo tras cambiar de arma.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-escape-plan-team-fortress-2.webp",
            alt: "Escape Plan, imagen de inventario del juego",
            width: 296,
            height: 336,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_pickaxe/c_pickaxe_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-escape-plan-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-degreaser",
    slug: "arma-degreaser",
    name: "Degreaser",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Pyro. Apagar a compañeros de equipo en llamas cura 20 de salud. Esta arma se despliega un 60 % más rápido. Esta arma se guarda un 30 % más rápido. -66 % de daño causado por quemaduras. +25 % de coste de aire comprimido.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-degreaser-team-fortress-2.webp",
            alt: "Degreaser, imagen de inventario del juego",
            width: 460,
            height: 236,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_degreaser/c_degreaser_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-degreaser-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-phlogistinator",
    slug: "arma-phlogistinator",
    name: "Phlogistinator",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Pyro. Un aparato revolucionario capaz de despertar la sustancia ígnea llamada flogistón que existe en todas las criaturas combustibles, es decir, en todas. Inflige daño para llenar el medidor de 'MMMF'. Una vez lleno, búrlate para infligir daño crítico durante varios segundos. Mientras te burlas con el 'MMMF', eres invulnerable. Sin aire comprimido. Sin impactos críticos aleatorios.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-phlogistinator-team-fortress-2.webp",
            alt: "Phlogistinator, imagen de inventario del juego",
            width: 468,
            height: 218,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_drg_phlogistinator/c_drg_phlogistinator_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-phlogistinator-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-axtinguisher",
    slug: "arma-axtinguisher",
    name: "Axtinguisher",
    category: "weapons",
    details: {
      slot: 3,
    },
    summary:
      "Arma cuerpo a cuerpo desbloqueable: Pyro. Causa minicríticos a objetivos en llamas y los apaga. El daño aumenta según la duración restante de las quemaduras. Matar a objetivos en llamas da un subidón de velocidad. -33 % de daño. Esta arma se guarda un 35 % más despacio. Sin impactos críticos aleatorios.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-axtinguisher-team-fortress-2.webp",
            alt: "Axtinguisher, imagen de inventario del juego",
            width: 483,
            height: 259,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_axtinguisher/c_axtinguisher_pyro_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-axtinguisher-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-detonator",
    slug: "arma-detonator",
    name: "Detonator",
    category: "weapons",
    details: {
      slot: 2,
    },
    summary:
      "Arma secundaria desbloqueable: Pyro. Disparo secundario: detonar bengala. Esta arma se recarga automáticamente cuando no está activa. +50 % de daño a ti mismo. -25 % de daño. 100 % de minicríticos contra jugadores ardiendo.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-detonator-team-fortress-2.webp",
            alt: "Detonator, imagen de inventario del juego",
            width: 347,
            height: 245,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_detonator/c_detonator_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-detonator-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-loose-cannon",
    slug: "arma-loose-cannon",
    name: "Loose Cannon",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Demoman. ¡Doble Donk! Las explosiones de bombas tras el impacto de una bola de cañón infligirán minicríticos a las víctimas impactadas. Las balas de cañón tienen una espoleta de 1 segundo; las espoletas pueden prepararse para explotar antes manteniendo presionado el botón de disparo. Las balas de cañón no explotan al impactar. +20 % de velocidad de proyectiles. Al impactar, las balas de cañón hacen retroceder a los jugadores.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-loose-cannon-team-fortress-2.webp",
            alt: "Loose Cannon, imagen de inventario del juego",
            width: 377,
            height: 279,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_demo_cannon/c_demo_cannon_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-loose-cannon-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-scottish-resistance",
    slug: "arma-scottish-resistance",
    name: "Scottish Resistance",
    category: "weapons",
    details: {
      slot: 2,
    },
    summary:
      "Arma secundaria desbloqueable: Demoman. +25 % de velocidad de disparo. Detona bombas lapa junto a la mira y bajo tus pies. Puede destruir las bombas lapa enemigas. +50 % de munición secundaria máxima al portador. Máximo de bombas lapa desplegadas aumentado en 6. Periodo detonable de las bombas 0.8 seg. más lento.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-scottish-resistance-team-fortress-2.webp",
            alt: "Scottish Resistance, imagen de inventario del juego",
            width: 443,
            height: 311,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/w_models/w_stickybomb_defender_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-scottish-resistance-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-chargin-targe",
    slug: "arma-chargin-targe",
    name: "Chargin' Targe",
    category: "weapons",
    details: {
      slot: 2,
    },
    summary:
      "Arma secundaria desbloqueable: Demoman. Disparo secundario: embiste contra los enemigos y elimina efectos negativos. Consigue un golpe crítico cuerpo a cuerpo tras impactar contra un enemigo a distancia. +50 % de resistencia al daño por fuego al portador. +30 % de resistencia al daño explosivo al portador.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-chargin-targe-team-fortress-2.webp",
            alt: "Chargin' Targe, imagen de inventario del juego",
            width: 316,
            height: 331,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_targe/c_targe_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-chargin-targe-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-scotsman-s-skullcutter",
    slug: "arma-scotsman-s-skullcutter",
    name: "Scotsman's Skullcutter",
    category: "weapons",
    details: {
      slot: 3,
    },
    summary:
      "Arma cuerpo a cuerpo desbloqueable: Demoman. Esta arma tiene mayor alcance cuerpo a cuerpo y. se despliega y guarda con más lentitud. Cuando el arma está activa:. +20 % de daño. -15 % de velocidad al portador.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-scotsman-s-skullcutter-team-fortress-2.webp",
            alt: "Scotsman's Skullcutter, imagen de inventario del juego",
            width: 318,
            height: 358,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_battleaxe/c_battleaxe_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-scotsman-s-skullcutter-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-tomislav",
    slug: "arma-tomislav",
    name: "Tomislav",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Heavy. +20 % de velocidad de giro. Asesino sigiloso: el cañón del arma no emite sonido alguno al girar. --20 % de velocidad de disparo. +20 % de precisión.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-tomislav-team-fortress-2.webp",
            alt: "Tomislav, imagen de inventario del juego",
            width: 406,
            height: 288,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_tomislav/c_tomislav_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-tomislav-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-brass-beast",
    slug: "arma-brass-beast",
    name: "Brass Beast",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Heavy. +20 % de daño. -50 % de velocidad de giro. -60 % de velocidad de movimiento mientras se despliega. -20 % de resistencia al daño cuando está girando y la salud es inferior al 50 %.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-brass-beast-team-fortress-2.webp",
            alt: "Brass Beast, imagen de inventario del juego",
            width: 461,
            height: 271,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_gatling_gun/c_gatling_gun_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-brass-beast-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-sandvich",
    slug: "arma-sandvich",
    name: "Sandvich",
    category: "weapons",
    details: {
      slot: 2,
    },
    summary:
      "Arma secundaria desbloqueable: Heavy. Comételo para recuperar hasta 300 de salud. Disparo secundario: comparte un Focata con un amigo (botiquín mediano).",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-sandvich-team-fortress-2.webp",
            alt: "Sandvich, imagen de inventario del juego",
            width: 335,
            height: 186,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_sandwich/c_sandwich_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-sandvich-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-killing-gloves-of-boxing",
    slug: "arma-killing-gloves-of-boxing",
    name: "Killing Gloves of Boxing",
    category: "weapons",
    details: {
      slot: 3,
    },
    summary:
      "Arma cuerpo a cuerpo desbloqueable: Heavy. Al causar baja: 100 % de probabilidad de crítico durante 5 segundos. --20 % de velocidad de disparo.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-killing-gloves-of-boxing-team-fortress-2.webp",
            alt: "Killing Gloves of Boxing, imagen de inventario del juego",
            width: 485,
            height: 269,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_boxing_gloves/c_boxing_gloves_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original:
              "/models/entries/tf-weapon-killing-gloves-of-boxing-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-gloves-of-running-urgently",
    slug: "arma-gloves-of-running-urgently",
    name: "Gloves of Running Urgently",
    category: "weapons",
    details: {
      slot: 3,
    },
    summary:
      "Arma cuerpo a cuerpo desbloqueable: Heavy. +30 % de velocidad de movimiento al portador. Reduce la vida máxima cuando el artículo está activo. Esta arma se guarda un 50 % más despacio.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-gloves-of-running-urgently-team-fortress-2.webp",
            alt: "Gloves of Running Urgently, imagen de inventario del juego",
            width: 489,
            height: 276,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_boxing_gloves_urgency/c_boxing_gloves_urgency_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original:
              "/models/entries/tf-weapon-gloves-of-running-urgently-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-frontier-justice",
    slug: "arma-frontier-justice",
    name: "Frontier Justice",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Engineer. Obtén 2 críticos de venganza por víctima de tu arma centinela y 1 por cada asistencia de tu arma centinela cada vez que la destruyan. Los críticos de venganza se pierden al morir. Sin impactos críticos aleatorios. -50 % de tamaño de cargador.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-frontier-justice-team-fortress-2.webp",
            alt: "Frontier Justice, imagen de inventario del juego",
            width: 461,
            height: 250,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_frontierjustice/c_frontierjustice_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-frontier-justice-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-rescue-ranger",
    slug: "arma-rescue-ranger",
    name: "Rescue Ranger",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Engineer. Disparo secundario: usa 100 de metal para recoger la construcción a la que apuntes desde lejos. Dispara un rayo especial que puede reparar construcciones aliadas. Eres marcado de muerte al mover construcciones. -50 % de munición principal máxima al portador. -34 % de tamaño de cargador. Al repararlas, gasta 1 de metal para que las construcciones recuperen 4 de salud.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-rescue-ranger-team-fortress-2.webp",
            alt: "Rescue Ranger, imagen de inventario del juego",
            width: 427,
            height: 284,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_tele_shotgun/c_tele_shotgun_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-rescue-ranger-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-pomson-6000",
    slug: "arma-pomson-6000",
    name: "Pomson 6000",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Engineer. Un utensilio portátil e innovador capaz de producir rápidos impulsos de amplia radiación en cantidades suficientes como para inmolar, mutilar e incapacitar de otras maneras a los irlandeses. No necesita munición. Los proyectiles no pueden ser desviados. Al impactar: la víctima pierde hasta un 10 % de Supercarga. Al impactar: la víctima pierde hasta un 20 % de invisibilidad. Solo inflige un 20 % de daño a construcciones.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-pomson-6000-team-fortress-2.webp",
            alt: "Pomson 6000, imagen de inventario del juego",
            width: 396,
            height: 183,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_drg_pomson/c_drg_pomson_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-pomson-6000-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-jag",
    slug: "arma-jag",
    name: "Jag",
    category: "weapons",
    details: {
      slot: 3,
    },
    summary:
      "Arma cuerpo a cuerpo desbloqueable: Engineer. Velocidad de construcción al golpear un 30 % más rápida. +15 % de velocidad de disparo. -20 % de velocidad de reparación. -25 % de daño. -33 % de daño contra construcciones.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-jag-team-fortress-2.webp",
            alt: "Jag, imagen de inventario del juego",
            width: 367,
            height: 313,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_jag/c_jag_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-jag-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-crusader-s-crossbow",
    slug: "arma-crusader-s-crossbow",
    name: "Crusader's Crossbow",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Medic. Dispara dardos especiales que curan a los compañeros e inflige daño. basado en la distancia recorrida. Esta arma se recarga automáticamente cuando no está activa. Sin disparos a la cabeza. -75 % de munición principal máxima al portador.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-crusader-s-crossbow-team-fortress-2.webp",
            alt: "Crusader's Crossbow, imagen de inventario del juego",
            width: 415,
            height: 252,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_crusaders_crossbow/c_crusaders_crossbow_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-crusader-s-crossbow-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-blutsauger",
    slug: "arma-blutsauger",
    name: "Blutsauger",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Medic. Al impactar: recupera hasta +3 de salud. -2 de salud regenerada por segundo al portador.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-blutsauger-team-fortress-2.webp",
            alt: "Blutsauger, imagen de inventario del juego",
            width: 456,
            height: 276,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_leechgun/c_leechgun_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-blutsauger-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-ubersaw",
    slug: "arma-ubersaw",
    name: "Übersaw",
    category: "weapons",
    details: {
      slot: 3,
    },
    summary:
      "Arma cuerpo a cuerpo desbloqueable: Medic. Al impactar: un 25 % de Supercarga añadida. --20 % de velocidad de disparo.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-ubersaw-team-fortress-2.webp",
            alt: "Übersaw, imagen de inventario del juego",
            width: 423,
            height: 227,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_ubersaw/c_ubersaw_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-ubersaw-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-vaccinator",
    slug: "arma-vaccinator",
    name: "Vaccinator",
    category: "weapons",
    details: {
      slot: 2,
    },
    summary:
      "Arma secundaria desbloqueable: Medic. La Supercarga proporciona una burbuja de resistencia de 2,5 segundos que protege al Medic y al paciente del 75 % de daño básico y del 100 % de daño crítico del tipo seleccionado. +67 % de velocidad de Supercarga. -33 % de velocidad de Supercarga en pacientes con exceso de curación. -66 % de velocidad de exceso de curación. Presiona tu tecla de recarga para alternar entre tipos de resistencia. Al curar, te proporciona a ti y a tu objetivo un 10 % de resistencia constante al tipo de daño seleccionado.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-vaccinator-team-fortress-2.webp",
            alt: "Vaccinator, imagen de inventario del juego",
            width: 433,
            height: 300,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_medigun_defense/c_medigun_defense_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-vaccinator-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-bazaar-bargain",
    slug: "arma-bazaar-bargain",
    name: "Bazaar Bargain",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Sniper. Cada muerte por disparo a la cabeza aumenta la velocidad de carga un 25 % hasta un máximo de 200 %. -50 % de velocidad de carga.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-bazaar-bargain-team-fortress-2.webp",
            alt: "Bazaar Bargain, imagen de inventario del juego",
            width: 428,
            height: 250,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_bazaar_sniper/c_bazaar_sniper_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-bazaar-bargain-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-jarate",
    slug: "arma-jarate",
    name: "Jarate",
    category: "weapons",
    details: {
      slot: 2,
    },
    summary:
      "Arma secundaria desbloqueable: Sniper. Los enemigos empapados sufren minicríticos. Puede usarse para apagar el fuego. Apagar a compañeros de equipo en llamas reduce el tiempo de recarga un -20 %.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-jarate-team-fortress-2.webp",
            alt: "Jarate, imagen de inventario del juego",
            width: 284,
            height: 318,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/urinejar_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-jarate-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-tribalman-s-shiv",
    slug: "arma-tribalman-s-shiv",
    name: "Tribalman's Shiv",
    category: "weapons",
    details: {
      slot: 3,
    },
    summary:
      "Arma cuerpo a cuerpo desbloqueable: Sniper. Al impactar: 6 segundos de hemorragia. -50 % de daño.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-tribalman-s-shiv-team-fortress-2.webp",
            alt: "Tribalman's Shiv, imagen de inventario del juego",
            width: 426,
            height: 190,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_wood_machete/c_wood_machete_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-tribalman-s-shiv-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-sydney-sleeper",
    slug: "arma-sydney-sleeper",
    name: "Sydney Sleeper",
    category: "weapons",
    details: {
      slot: 1,
    },
    summary:
      "Arma principal desbloqueable: Sniper. Sin disparos a la cabeza. Al impactar: Fraskungfú aplicado al objetivo de 2 a 5 segundos en función del nivel de carga. Llamada de la Naturaleza: los disparos en la cabeza con mira siempre producen minicríticos y reducen a 1 segundo el tiempo entre usos del Fraskungfú. Sin impactos críticos aleatorios. +25 % de velocidad de carga.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-sydney-sleeper-team-fortress-2.webp",
            alt: "Sydney Sleeper, imagen de inventario del juego",
            width: 426,
            height: 261,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_sydney_sleeper/c_sydney_sleeper_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-sydney-sleeper-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-ambassador",
    slug: "arma-ambassador",
    name: "Ambassador",
    category: "weapons",
    details: {
      slot: 2,
    },
    summary:
      "Arma secundaria desbloqueable: Spy. La distancia influye al daño por crítico. Críticos por disparo a la cabeza. -15 % de daño. --20 % de velocidad de disparo. Sin impactos críticos aleatorios.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-ambassador-team-fortress-2.webp",
            alt: "Ambassador, imagen de inventario del juego",
            width: 460,
            height: 251,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_ambassador/parts/c_ambassador_opt_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-ambassador-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-big-earner",
    slug: "arma-big-earner",
    name: "Big Earner",
    category: "weapons",
    details: {
      slot: 3,
    },
    summary:
      "Arma cuerpo a cuerpo desbloqueable: Spy. +30 % de invisibilidad al causar baja. -25 de salud máxima al portador. Obtiene una bonificación de velocidad al matar.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-big-earner-team-fortress-2.webp",
            alt: "Big Earner, imagen de inventario del juego",
            width: 323,
            height: 102,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_switchblade/c_switchblade_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-big-earner-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-your-eternal-reward",
    slug: "arma-your-eternal-reward",
    name: "Your Eternal Reward",
    category: "weapons",
    details: {
      slot: 3,
    },
    summary:
      "Arma cuerpo a cuerpo desbloqueable: Spy. Después de una puñalada certera en la espalda de un blanco humano, te disfrazas rápidamente de tu víctima. Asesino sigiloso: apuñalar no produce sonido alguno. +33 % de consumo de invisibilidad. Los disfraces normales requieren (y consumen) un medidor de invisibilidad completo.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-your-eternal-reward-team-fortress-2.webp",
            alt: "Your Eternal Reward, imagen de inventario del juego",
            width: 410,
            height: 294,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/workshop/weapons/c_models/c_eternal_reward/c_eternal_reward_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-your-eternal-reward-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-dead-ringer",
    slug: "arma-dead-ringer",
    name: "Dead Ringer",
    category: "weapons",
    details: {
      slot: 4,
    },
    summary:
      "Reloj desbloqueable: Spy. Tipo de invisibilidad: fingir muerte. Deja un cadáver falso al recibir daño. y proporciona temporalmente invisibilidad, velocidad y resistencia al daño. +40 % de duración de invisibilidad. -50 % de medidor de invisibilidad cuando se activa Fingir Muerte. +50 % de velocidad de regeneración de invisibilidad.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-dead-ringer-team-fortress-2.webp",
            alt: "Dead Ringer, imagen de inventario del juego",
            width: 303,
            height: 204,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_pocket_watch/parts/c_pocket_watch_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
        },
      },
    ],
    sources: [source],
  },
  {
    id: "tf-weapon-cloak-and-dagger",
    slug: "arma-cloak-and-dagger",
    name: "Cloak and Dagger",
    category: "weapons",
    details: {
      slot: 4,
    },
    summary:
      "Reloj desbloqueable: Spy. Tipo de invisibilidad: sensible al movimiento. Disparo secundario: te vuelves invisible. No puedes atacar en ese estado. Chocar con un enemigo te hará ligeramente visible. Pérdida de invisibilidad según la velocidad de movimiento. +100 % de velocidad de regeneración de invisibilidad. No se recarga el medidor de invisibilidad con cajas de munición si se está invisible. Las cajas de munición otorgan un -35 % de medidor de invisibilidad.",
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: "/images/entries/tf-weapon-cloak-and-dagger-team-fortress-2.webp",
            alt: "Cloak and Dagger, imagen de inventario del juego",
            width: 426,
            height: 262,
            credit:
              "Imagen de inventario del juego (tf/materials/backpack/weapons/c_models/c_leather_watch/parts/c_leather_watch_large.vtf)",
            license: "Material del juego © Valve",
            source,
          },
          models: {
            original: "/models/entries/tf-weapon-cloak-and-dagger-w.glb",
          },
        },
      },
    ],
    sources: [source],
  },
];

export const tf2ExtraWeaponUsers: EntryRelation[] = [
  {
    fromId: "tf-weapon-force-a-nature",
    toId: "tf-scout",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-bonk-atomic-punch",
    toId: "tf-scout",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-crit-a-cola",
    toId: "tf-scout",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-boston-basher",
    toId: "tf-scout",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-mad-milk",
    toId: "tf-scout",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-black-box",
    toId: "tf-soldier",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-liberty-launcher",
    toId: "tf-soldier",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-buff-banner",
    toId: "tf-soldier",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-cow-mangler-5000",
    toId: "tf-soldier",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-escape-plan",
    toId: "tf-soldier",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-degreaser",
    toId: "tf-pyro",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-phlogistinator",
    toId: "tf-pyro",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-axtinguisher",
    toId: "tf-pyro",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-detonator",
    toId: "tf-pyro",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-loose-cannon",
    toId: "tf-demoman",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-scottish-resistance",
    toId: "tf-demoman",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-chargin-targe",
    toId: "tf-demoman",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-scotsman-s-skullcutter",
    toId: "tf-demoman",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-tomislav",
    toId: "tf-heavy",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-brass-beast",
    toId: "tf-heavy",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-sandvich",
    toId: "tf-heavy",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-killing-gloves-of-boxing",
    toId: "tf-heavy",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-gloves-of-running-urgently",
    toId: "tf-heavy",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-frontier-justice",
    toId: "tf-engineer",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-rescue-ranger",
    toId: "tf-engineer",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-pomson-6000",
    toId: "tf-engineer",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-jag",
    toId: "tf-engineer",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-crusader-s-crossbow",
    toId: "tf-medic",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-blutsauger",
    toId: "tf-medic",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-ubersaw",
    toId: "tf-medic",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-vaccinator",
    toId: "tf-medic",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-bazaar-bargain",
    toId: "tf-sniper",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-jarate",
    toId: "tf-sniper",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-tribalman-s-shiv",
    toId: "tf-sniper",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-sydney-sleeper",
    toId: "tf-sniper",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-ambassador",
    toId: "tf-spy",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-big-earner",
    toId: "tf-spy",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-your-eternal-reward",
    toId: "tf-spy",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-dead-ringer",
    toId: "tf-spy",
    type: "used-by",
  },
  {
    fromId: "tf-weapon-cloak-and-dagger",
    toId: "tf-spy",
    type: "used-by",
  },
];
