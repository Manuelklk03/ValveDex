import type { GameLore } from "@/domain/game-lore";
import { counterStrikeLore } from "./counter-strike-lore";
import { portalLore } from "./portal-lore";
import { counterStrikeConditionZeroLore } from "./counter-strike-condition-zero-lore";

export const gameLore: GameLore[] = [
  ...counterStrikeLore,
  ...portalLore,
  ...counterStrikeConditionZeroLore,
  {
    gameId: "half-life",
    paragraphs: [
      {
        scene: "black-mesa-inbound",
        text: "Gordon Freeman, físico teórico, llega en tranvía a su puesto en el Centro de Investigación Black Mesa, en Nuevo México, para participar en un experimento del laboratorio de Materiales Anómalos.",
      },
      {
        scene: "anomalous-materials",
        text: "El experimento con una muestra desconocida provoca una cascada de resonancia que abre una brecha entre la Tierra y Xen, un mundo fronterizo. Criaturas alienígenas empiezan a aparecer por toda la instalación, destrozada, y Gordon intenta llegar a la superficie para pedir ayuda.",
      },
      {
        scene: "hecu-marine",
        spoiler: true,
        text: "Los soldados que llegan para el supuesto rescate son marines de la HECU, y Gordon descubre que tienen orden de eliminar a las criaturas y también a cualquiera relacionado con el proyecto, incluidos los científicos. Con la superficie bajo control militar, se entera de que el equipo Lambda, al otro lado de Black Mesa, podría cerrar la brecha, y emprende el viaje hacia el complejo Lambda.",
      },
      {
        scene: "on-a-rail",
        spoiler: true,
        text: "Por el camino acaba con los tentáculos de un viejo silo de misiles encendiendo el motor de un cohete, devuelve la corriente a la red de transporte y llega al centro de lanzamiento, donde pone en órbita un satélite que el equipo Lambda necesita para revertir la cascada. Poco después, unos soldados le tienden una emboscada, le quitan las armas y le dejan inconsciente en una compactadora de basura.",
      },
      {
        scene: "questionable-ethics",
        spoiler: true,
        text: "Tras escapar de la zona de residuos, Gordon entra en un laboratorio secreto de investigación biológica y descubre que los científicos traían especímenes de Xen desde mucho antes del accidente. Cuando vuelve a salir, la superficie es un campo de batalla que las fuerzas de Xen están ganando, y los militares deciden retirarse: «Forget about Freeman!», cubriendo la huida con bombardeos.",
      },
      {
        scene: "lambda-core",
        spoiler: true,
        text: "En el complejo Lambda, los últimos científicos le explican que allí se desarrolló la tecnología de teletransporte que permitía viajar a Xen, y que el satélite no ha bastado: un ser inmensamente poderoso mantiene la brecha abierta desde el otro lado. Gordon tiene que ir a Xen y acabar con él, y le teletransportan allí.",
      },
      {
        scene: "gonarchs-lair",
        spoiler: true,
        text: "En Xen encuentra en su hábitat a las criaturas que invadieron Black Mesa y los restos de investigadores con traje HEV que llegaron antes que él. Vence a la gonarca en su guarida, atraviesa las minas donde se almacena y transporta el ejército de alien grunts y salta a un portal que le lleva ante el Nihilanth. Destruye el cristal que le devuelve la fuerza, ataca su cerebro vulnerable y el Nihilanth estalla en una enorme explosión verde.",
      },
      {
        scene: "interloper",
        spoiler: true,
        text: "Gordon despierta frente al G-Man, que le lleva por distintos lugares de Xen mientras elogia lo que ha hecho. Le cuenta que sus «empleadores» controlan ahora el mundo fronterizo y que le han autorizado a ofrecerle un trabajo. Si Gordon acepta, cruza un portal y oye una última frase; si se niega, aparece en una caverna frente a filas de alien grunts y el juego termina con un «No regrets, Mr. Freeman».",
      },
    ],
    sources: [
      {
        title: "Half-Life storyline - Combine OverWiki",
        url: "https://combineoverwiki.net/wiki/Half-Life_storyline",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "half-life-opposing-force",
    paragraphs: [
      {
        scene: "of-boot-camp",
        text: "El cabo Adrian Shephard, de la HECU, es enviado a Black Mesa durante el incidente, pero su Osprey cae derribado antes de aterrizar y queda separado de su unidad.",
      },
      {
        scene: "of-welcome-to-black-mesa",
        text: "Solo y sin órdenes, tiene que sobrevivir en una instalación invadida por las criaturas de Xen y por una nueva amenaza alienígena. Su historia transcurre en paralelo a la de Half-Life y se cruza con lugares y sucesos del juego original.",
      },
      {
        scene: "of-we-are-pulling-out",
        spoiler: true,
        text: "Tras el accidente, Shephard despierta en una enfermería y descubre que el ejército se retira. Llega tarde al punto de extracción y se queda atrás, y el G-Man tiene que ver con ello. Se une a otros marines abandonados mientras la raza X empieza su propia invasión.",
      },
      {
        scene: "of-pit-worms-nest",
        spoiler: true,
        text: "Descubre que los Black Ops han venido a eliminar a los marines que quedan y a borrar el incidente con una cabeza nuclear. Pasando por Xen y el Sector E vence al pit worm, cruza los canales infestados de voltigores hasta la presa y, en «The Package», desactiva la bomba, aunque el G-Man vuelve a activarla.",
      },
      {
        scene: "of-worlds-collide",
        spoiler: true,
        text: "En Worlds Collide mata al gusano gen con los láseres montados y un portal lo engulle. Despierta en un Osprey frente al G-Man mientras la bomba destruye Black Mesa. El G-Man le dice que le recuerda a sí mismo, pero que, como sus empleadores le consideran un testigo peligroso, quedará retenido «en un lugar donde no pueda hacer ningún daño».",
      },
    ],
    sources: [
      {
        title: "Half-Life: Opposing Force storyline - Combine OverWiki",
        url: "https://combineoverwiki.net/wiki/Half-Life:_Opposing_Force_storyline",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "half-life-blue-shift",
    paragraphs: [
      {
        scene: "bs-living-quarters-outbound",
        text: "Barney Calhoun, guardia de seguridad de nivel medio de Black Mesa, empieza lo que parece una jornada normal: baja en tranvía desde los dormitorios, recoge su uniforme y le mandan a ayudar a unos científicos con un ascensor.",
      },
      {
        scene: "bs-insecurity",
        text: "Mientras tanto ocurre el mismo desastre que vive Gordon Freeman. Barney tiene que sobrevivir a la invasión alienígena y encontrar una forma de salir de las instalaciones junto a un grupo de científicos.",
      },
      {
        scene: "bs-captive-freight",
        spoiler: true,
        text: "La cascada de resonancia le sorprende arreglando el ascensor, y despierta en el fondo del hueco. Cruza los canales de residuos y descubre que los marines de la HECU están encubriendo el desastre. En el patio de mercancías libera al doctor Rosenberg y a otros científicos retenidos.",
      },
      {
        scene: "bs-focal-point",
        spoiler: true,
        text: "El plan de Rosenberg es usar un viejo teletransportador prototipo de los laboratorios tapiados de la Sección A-17. Barney viaja a Xen para alinear el Focuser y después baja a una central eléctrica a recargar las baterías del aparato.",
      },
      {
        scene: "bs-deliverance",
        spoiler: true,
        text: "Hace pasar por el portal a Rosenberg, Walter Bennet y Simmons y los sigue. Una descarga le lanza por varios lugares, entre ellos Xen y un rincón de Black Mesa donde ve cómo los soldados se llevan a Gordon. Al final se reúne con los científicos junto al túnel de acceso sur, donde han arreglado un todoterreno, y Walter abre la verja para escapar.",
      },
    ],
    sources: [
      {
        title: "Half-Life: Blue Shift storyline - Combine OverWiki",
        url: "https://combineoverwiki.net/wiki/Half-Life:_Blue_Shift_storyline",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "half-life-decay",
    paragraphs: [
      {
        text: "Half-Life: Decay es la expansión cooperativa que Gearbox incluyó en la versión de PlayStation 2 de Half-Life. Sus protagonistas son Gina Cross y Colette Green, dos científicas de Materiales Anómalos que preparan la prueba del espectrómetro antimasa del mismo día en que Gordon Freeman llega tarde a su puesto.",
      },
      {
        text: "Cuando la prueba provoca la cascada de resonancia, las dos doctoras sobreviven al accidente y tienen que abrirse paso por una instalación llena de criaturas para pedir ayuda desde la superficie.",
      },
      {
        spoiler: true,
        text: "Junto al doctor Rosenberg cruzan el Hazard Course en ruinas hasta la superficie y él lanza una llamada al ejército. Rosenberg se queda a esperar a los militares y Gina y Colette vuelven con el doctor Keller.",
      },
      {
        spoiler: true,
        text: "Keller dirige un plan para cerrar la grieta: reactivan los campos de amortiguación, consiguen en los dormitorios de nivel 3 el código de desbloqueo aéreo que solo conoce un guardia, toman el Control Aéreo de Black Mesa y ponen el satélite en órbita.",
      },
      {
        spoiler: true,
        text: "En los Laboratorios Gamma suben a mano el balizador de desplazamiento y activan en los Laboratorios de Cuarentena Alienígena la matriz de haces que lo alimenta. Con el satélite en posición, Keller inicia una reversión de resonancia.",
      },
      {
        spoiler: true,
        text: "Mientras defienden el balizador de una oleada de criaturas xen, Gina y Colette quedan atrapadas en un «reflujo armónico». En ese momento se oye a Rosenberg avisar de que el portal se va a cerrar, el mismo cruce de Xen que vive Barney Calhoun en Blue Shift. Las dos vuelven ilesas y Keller las felicita por el éxito de la operación.",
      },
      {
        spoiler: true,
        text: "La misión extra Xen Attacks, que se desbloquea con la nota máxima en las nueve misiones, cambia de bando: dos vortigaunts enviados por Nihilanth recorren Black Mesa para recuperar los cristales que los humanos robaron de Xen.",
      },
      {
        spoiler: true,
        text: "El juego no muestra qué ocurre después con Gina y Colette, y sus compañeros de Black Mesa nunca vuelven a saber de ellas. Tampoco queda claro si sobrevivieron a la explosión nuclear del final de Opposing Force.",
      },
    ],
    sources: [
      {
        title: "Half-Life: Decay storyline - Combine OverWiki",
        url: "https://combineoverwiki.net/wiki/Half-Life:_Decay_storyline",
        kind: "wiki",
      },
      {
        title: "Half-Life: Decay - Combine OverWiki",
        url: "https://combineoverwiki.net/wiki/Half-Life:_Decay",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "half-life-2",
    paragraphs: [
      {
        scene: "hl2-point-insertion",
        text: "Aproximadamente dos décadas después del incidente de Black Mesa, el G-Man saca a Gordon Freeman de su estado de estasis y lo introduce en un tren de pasajeros que llega a la estación de la Ciudad 17.",
      },
      {
        text: "La Tierra ha sido subyugada por el Imperio Combine (la Alianza) tras la Guerra de las Siete Horas. La humanidad vive hacinada en distritos urbanos bajo estricta vigilancia de la Protección Civil, esterilizada mediante un campo de supresión y gobernada por el doctor Wallace Breen como administrador títere.",
      },
      {
        scene: "hl2-route-kanal",
        spoiler: true,
        text: "Reclutado por Barney Calhoun y Alyx Vance, Gordon llega al laboratorio secreto del doctor Isaac Kleiner. Un fallo en el teletransportador alerta a Breen y a la Alianza de su presencia, obligando a Gordon a huir a pie y en hidrodeslizador a través de los canales de la ciudad hasta Black Mesa Este, la base de la resistencia dirigida por el doctor Eli Vance.",
      },
      {
        scene: "judith-mossman",
        spoiler: true,
        text: "En la base, Gordon se reencuentra con Eli Vance y conoce a la doctora Judith Mossman. Alyx le presenta a D0g, su robot mascota, y le entrega el arma gravitatoria.",
      },
      {
        scene: "hl2-we-dont-go-to-ravenholm",
        spoiler: true,
        text: "Un bombardeo Combine destruye Black Mesa Este y captura a Eli Vance. Gordon se ve forzado a cruzar el pueblo minero abandonado de Ravenholm, infestado de zombis y headcrabs, donde sobrevive gracias a la ayuda del enigmático padre Grigori y al arma gravitatoria.",
      },
      {
        scene: "hl2-nova-prospekt",
        spoiler: true,
        text: "Tras recorrer la Autopista 17 en un buggy y controlar las feromonas de las hormigas león en la costa, Freeman asalta Nova Prospekt, una antigua prisión convertida en centro de procesamiento y modificación cibernética de humanos. Allí rescata a Eli Vance, pero la doctora Judith Mossman los traiciona y huye con él a la Ciudadela utilizando el teletransportador Combine.",
      },
      {
        scene: "alyx-vance",
        spoiler: true,
        text: "El teletransportador de Nova Prospekt estalla justo después de que Gordon y Alyx lo usen para escapar. Al volver al laboratorio de Kleiner descubren que el aparato ha fallado: ha pasado una semana, y la resistencia ha aprovechado el asalto a la prisión para levantarse en armas.",
      },
      {
        scene: "hl2-anticitizen-one",
        spoiler: true,
        text: "La destrucción de Nova Prospekt desencadena un levantamiento armado masivo en la Ciudad 17. Gordon encabeza a los rebeldes en una feroz guerra urbana contra los Striders y las tropas Combine, abriéndose paso hasta el interior de la Ciudadela con la ayuda de Alyx y Barney.",
      },
      {
        scene: "hl2-our-benefactors",
        spoiler: true,
        text: "Dentro de la Ciudadela, el arma gravitatoria se sobrecarga de energía oscura, permitiendo a Gordon destruir las defensas de la torre. En la cima lo capturan y acaba en el despacho de Breen, con Eli y Alyx presos: Breen admite que piensa usarlos para negociar con los Combine, al contrario de lo que le había dicho a Mossman, y ella los libera. Gordon persigue entonces a Breen, que intenta escapar a través de un portal interdimensional. Gordon destruye el reactor de fusión oscura; justo en el instante de la deflagración mortal, el G-Man congela el tiempo, elogia el desempeño de Freeman y lo devuelve al estado de hibernación.",
      },
    ],
    sources: [
      {
        title: "Half-Life 2 - Wikipedia",
        url: "https://en.wikipedia.org/wiki/Half-Life_2",
        kind: "wiki",
      },
      {
        title: "Half-Life 2 storyline - Combine OverWiki",
        url: "https://combineoverwiki.net/wiki/Half-Life_2_storyline",
        kind: "wiki",
      },
      {
        title: "Half-Life 2 - Combine OverWiki",
        url: "https://combineoverwiki.net/wiki/Half-Life_2",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "half-life-2-episode-one",
    paragraphs: [
      {
        text: "Instantes después de la explosión del reactor de la Ciudadela, un grupo de vortigaunts interviene espiritualmente, rescata a Alyx Vance y arranca a Gordon Freeman del control del G-Man, depositándolo a los pies de la torre derruida.",
      },
      {
        scene: "d0g",
        spoiler: true,
        text: "El G-Man, que había sacado a Gordon de la explosión, ve cómo los vortigaunts cortan su conexión psíquica con él. Gordon despierta en las ruinas de la Ciudad 17, D0g le rescata de un montón de escombros y se reencuentra con Alyx. Kleiner, que ha escapado de la ciudad, les avisa de que el núcleo de la Ciudadela va a colapsar y la destruirá.",
      },
      {
        scene: "ep1-undue-alarm",
        text: "Con el núcleo de la Ciudadela al borde de una fusión crítica que arrasará toda la Ciudad 17, Gordon y Alyx deben infiltrarse nuevamente en la estructura para retrasar la detonación el tiempo suficiente para evacuar a la población civil.",
      },
      {
        scene: "ep1-direct-intervention",
        spoiler: true,
        text: "En las profundidades de la Ciudadela, Gordon estabiliza manualmente las cámaras de contención del núcleo. Durante la misión, descubren que las fuerzas Combine están apresurando deliberadamente la sobrecarga para enviar un mensaje de socorro de emergencia a su mundo natal.",
      },
      {
        scene: "ep1-lowlife",
        spoiler: true,
        text: "Alyx descarga una copia de la transmisión de los Combine y un vídeo grabado por Judith Mossman, en el que habla de un proyecto del que aún no saben nada antes de que un ataque la interrumpa. Junto con Barney Calhoun, organizan convoyes de refugiados hacia la estación de ferrocarril.",
      },
      {
        scene: "ep1-urban-flight",
        spoiler: true,
        text: "Cerca de una estación tomada por los Combine, Gordon y Alyx se reencuentran con Barney Calhoun y escoltan a los refugiados. Al estallar el reactor sale la transmisión de los Combine, mientras varias cápsulas con Consejeros huyen de la Ciudadela.",
      },
      {
        scene: "ep1-exit-17",
        spoiler: true,
        text: "Tras derrotar a un Strider en las vías del tren, Gordon y Alyx abordan el último vagón de evacuación. Mientras el tren se aleja, la Ciudadela colapsa en una cataclísmica explosión de energía oscura que destruye la Ciudad 17 y descarrila el convoy en las montañas circundantes.",
      },
    ],
    sources: [
      {
        title: "Half-Life 2: Episode One - Wikipedia",
        url: "https://en.wikipedia.org/wiki/Half-Life_2:_Episode_One",
        kind: "wiki",
      },
      {
        title: "Half-Life 2: Episode One storyline - Combine OverWiki",
        url: "https://combineoverwiki.net/wiki/Half-Life_2:_Episode_One_storyline",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "half-life-2-episode-two",
    paragraphs: [
      {
        scene: "ep2-to-the-white-forest",
        text: "Tras el descarrilamiento del tren en las afueras rurales de la destruida Ciudad 17, Gordon Freeman y Alyx Vance contemplan la formación de un superportal en el cielo, que amenaza con traer refuerzos masivos del Imperio Combine.",
      },
      {
        scene: "ep2-our-mutual-fiend",
        text: "Su objetivo es llegar a White Forest, una base de misiles soviética reconvertida en centro de mando de la resistencia por Eli Vance y el doctor Arne Magnusson, portando el paquete de datos recuperado de la Ciudadela.",
      },
      {
        scene: "ep2-this-vortal-coil",
        spoiler: true,
        text: "Al inicio del viaje, un Hunter de la Alianza hiere gravemente a Alyx. Gordon, asistido por un vortigaunt, desciende a un nido subterráneo de hormigas león para recolectar extracto larval curativo mientras defiende la posición frente a enjambres enemigos.",
      },
      {
        scene: "ep2-riding-shotgun",
        spoiler: true,
        text: "Tras curar a Alyx, el G-Man se manifiesta brevemente para reactivar su inversión en ella y encargarle un mensaje para su padre: «Prepárate para consecuencias imprevistas». Viajando en un viejo Dodge Charger, la pareja supera emboscadas y se reúne con la resistencia en White Forest.",
      },
      {
        scene: "ep2-our-mutual-fiend",
        spoiler: true,
        text: "En White Forest les esperan Eli, Kleiner, D0g y el doctor Arne Magnusson. Alyx entrega un mensaje grabado por Judith Mossman con la posición del Borealis, un barco de investigación de Aperture Science: Kleiner cree que lleva tecnología capaz de combatir a los Combine y Eli opina que hay que destruirlo. Sin saberlo, Alyx repite a su padre el mensaje del G-Man, y Eli le cuenta a Gordon que fue el G-Man quien proporcionó la muestra que provocó el incidente de Black Mesa.",
      },
      {
        scene: "ep2-t-minus-one",
        spoiler: true,
        text: "La base es atacada por decenas de Striders y Hunters, repelidos por Gordon mediante los dispositivos adhesivos Magnusson. El cohete de la resistencia es lanzado con éxito, cerrando definitivamente el superportal.",
      },
      {
        spoiler: true,
        text: "Cuando Gordon, Alyx y Eli se disponen a despegar en helicóptero hacia el Ártico, dos Combine Advisors irrumpen en el hangar. Inmovilizan a los presentes y uno de ellos asesina a Eli Vance extrayendo su memoria cerebral, antes de ser ahuyentado por D0g, dejando a Alyx llorando sobre el cuerpo de su padre.",
      },
    ],
    sources: [
      {
        title: "Half-Life 2: Episode Two - Wikipedia",
        url: "https://en.wikipedia.org/wiki/Half-Life_2:_Episode_Two",
        kind: "wiki",
      },
      {
        title: "Half-Life 2: Episode Two storyline - Combine OverWiki",
        url: "https://combineoverwiki.net/wiki/Half-Life_2:_Episode_Two_storyline",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "half-life-alyx",
    paragraphs: [
      {
        scene: "alyx-russell",
        text: "Cinco años antes de la llegada de Gordon Freeman a la Ciudad 17, Alyx Vance, de diecinueve años, opera en la resistencia clandestina junto a su padre Eli y el excéntrico inventor Russell.",
      },
      {
        text: "Cuando Eli es arrestado por la Protección Civil y enviado en un tren prisión hacia Nova Prospekt, Alyx se adentra en la peligrosa Zona de Cuarentena, un sector urbano sellado y colonizado por infestaciones biológicas de Xen.",
      },
      {
        scene: "alyx-russell",
        spoiler: true,
        text: "La detención fue una redada contra la resistencia en la que también cayó Alyx: Russell la rescató y le avisó de que los Combine pensaban llevar a Eli a Nova Prospekt para interrogarlo.",
      },
      {
        spoiler: true,
        text: "En la Zona de Cuarentena, Alyx conoce al vortigaunt Gary, que le pide que salve a sus compañeros y le anuncia que Eli va a morir. Gary es quien saca a Eli del tren descarrilado.",
      },
      {
        scene: "alyx-gravity-gloves",
        spoiler: true,
        text: "Equipada con los «guantes Russell» (gravitatorios) y armas modificadas, Alyx intercepta y descarrila el tren, rescatando a su padre con la intervención de un vortigaunt aliado. Durante la operación descubren la existencia de la «Bóveda» (The Vault), una colosal prisión flotante suspendida sobre la ciudad.",
      },
      {
        scene: "alyx-pistol",
        spoiler: true,
        text: "Para apagar las centrales que mantienen la Bóveda en el aire, Alyx descubre que cada una funciona con un vortigaunt esclavizado. Libera al primero, que le promete que ellos desactivarán las demás, y atraviesa una destilería de la que escapa de Jeff, un trabajador de residuos consumido por la infección.",
      },
      {
        spoiler: true,
        text: "Interceptando comunicaciones de la Alianza, Alyx y Russell descubren que la Bóveda fue construida para contener a una entidad de inmenso poder que sobrevivió al incidente de Black Mesa, la cual asumen que es Gordon Freeman.",
      },
      {
        spoiler: true,
        text: "Alyx desactiva las estaciones de energía de la ciudad, hace descender la Bóveda y penetra en su interior, un entorno donde la física y el espacio están distorsionados por la gravedad cuántica. Al alcanzar el centro de la prisión, no encuentra a Freeman, sino al G-Man.",
      },
      {
        spoiler: true,
        text: "Agradecido por su liberación, el G-Man ofrece a Alyx una recompensa. Rechazando la expulsión de la Alianza de la Tierra por exceder sus órdenes, el G-Man le concede cambiar el futuro: la transporta al hangar de White Forest cinco años después, permitiéndole abatir al Advisor antes de que mate a Eli. Satisfecho con su valía y descontento con la falta de sumisión de Freeman, el G-Man recluta a Alyx forzosamente y la pone en estasis, dejando a Eli vivo y furioso buscando la palanca de Gordon.",
      },
    ],
    sources: [
      {
        title: "Half-Life: Alyx - Wikipedia",
        url: "https://en.wikipedia.org/wiki/Half-Life:_Alyx",
        kind: "wiki",
      },
      {
        title: "Half-Life: Alyx storyline - Combine OverWiki",
        url: "https://combineoverwiki.net/wiki/Half-Life:_Alyx_storyline",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "team-fortress-classic",
    paragraphs: [
      {
        text: "Team Fortress Classic adapta al motor GoldSrc el mod Team Fortress de Quake: una partida por equipos en la que cada jugador elige una de las nueve clases, con armas y habilidades propias.",
      },
      {
        text: "Los equipos compiten por objetivos como capturar la bandera del rival o defender un punto. El trasfondo de las compañías RED y BLU y de la guerra de los hermanos Mann pertenece a Team Fortress 2.",
      },
      {
        text: "Salió en abril de 1999 como mod de Half-Life, con Sierra Studios como editora. Valve contrató a los creadores del mod original para desarrollarlo, y cada servidor admite hasta 32 jugadores. Entre sus escenarios figuran capturar la bandera, el control de territorios y la escolta de un jugador VIP.",
      },
      {
        text: "En 2000, Valve publicó una versión independiente, Team Fortress 1.5, con modelos de personaje y mapas nuevos. Team Fortress 2 llegó en 2007.",
      },
    ],
    sources: [
      {
        title: "Team Fortress Classic - Wikipedia (inglés)",
        url: "https://en.wikipedia.org/wiki/Team_Fortress_Classic",
        kind: "wiki",
      },
      {
        title: "Team Fortress Classic - Combine OverWiki",
        url: "https://combineoverwiki.net/wiki/Team_Fortress_Classic",
        kind: "wiki",
      },
      {
        title: "Team Fortress Classic - Official TF2 Wiki",
        url: "https://wiki.teamfortress.com/wiki/Team_Fortress_Classic",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "team-fortress-2",
    paragraphs: [
      {
        text: "En 1968, las Guerras de la Grava (Gravel Wars) entre los hermanos gemelos Redmond y Blutarch Mann alcanzan su apogeo. Ambos contratan a equipos idénticos de nueve mercenarios excéntricos para arrebatarse mutuas parcelas de tierra estéril en Nuevo México.",
      },
      {
        text: "El conflicto es supervisado en secreto por la enigmática Administradora y financiado a través del conglomerado industrial Mann Co., presidido por Saxton Hale, que abastece de armamento absurdo y munición a ambos bandos para prolongar indefinidamente la guerra.",
      },
      {
        text: "Team Fortress 2 es ante todo un juego multijugador abierto y no tiene campaña con historia: el relato de Mann Co. se cuenta en el propio juego y en material adicional. En la mayoría de los modos, dos equipos, RED (Reliable Excavation and Demolition) y BLU (Builders League United), compiten por un objetivo, y cada jugador elige una de las nueve clases.",
      },
      {
        text: "Con el tiempo aparece un tercer contendiente, Gray Mann, que mata a sus dos hermanos y obliga a Saxton Hale a volver a contratar a los mercenarios para defender Mann Co. del ejército de robots de Gray en el modo cooperativo Mann vs. Machine.",
        spoiler: true,
      },
    ],
    sources: [
      {
        title: "Team Fortress 2 - Wikipedia (inglés)",
        url: "https://en.wikipedia.org/wiki/Team_Fortress_2",
        kind: "wiki",
      },
      {
        title: "Storyline - Official TF2 Wiki",
        url: "https://wiki.teamfortress.com/wiki/Storyline",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "left-4-dead",
    paragraphs: [
      {
        text: "Pocas semanas después del brote inicial de la «Gripe Verde» en Pensilvania, la civilización ha colapsado. El patógeno, un virus similar a la rabia con mutaciones fulminantes, transforma a los humanos infectados en criaturas violentas e hiperactivas.",
      },
      {
        text: "Cuatro supervivientes inmunes al contagio —Bill, un veterano de Vietnam; Zoey, una estudiante universitaria; Louis, un oficinista júnior; y Francis, un motero rebelde— deben cooperar a través de ciudades devastadas y zonas rurales para alcanzar las zonas de evacuación militar de CEDA.",
      },
      {
        text: "Las cuatro campañas originales se dividen en cinco niveles unidos por refugios, donde los supervivientes se curan, se rearman y reviven a los caídos; el último nivel de cada una consiste en resistir una oleada hasta que llega el rescate. En todos los modos, una inteligencia artificial llamada el Director controla el ritmo de cada nivel y la aparición de objetos.",
      },
      {
        text: "El juego nació de Terror Strike, un mod que Turtle Rock Studios creó para Counter-Strike: Condition Zero: cuatro jugadores terroristas plantaban una bomba y la defendían de oleadas interminables de antiterroristas. En septiembre de 2009 se añadió Crash Course, una campaña corta de dos niveles ambientada entre «No Mercy» y «Death Toll».",
      },
      {
        text: "En «No Mercy», los supervivientes llegan a la azotea del hospital Mercy y los recoge un helicóptero cuyo piloto resulta estar infectado; Zoey se ve obligada a matarlo y la aeronave se estrella en una zona industrial a las afueras de la ciudad.",
        spoiler: true,
      },
      {
        scene: "l4d-francis",
        spoiler: true,
        text: "Con un camión blindado de reparto llegan al pueblo de Riverside. Tras dar en la iglesia con un hombre paranoico y delirante, ven que el pueblo está invadido y van a un cobertizo de botes, desde donde contactan con un pequeño pesquero («Death Toll»).",
      },
      {
        scene: "l4d-zoey",
        spoiler: true,
        text: "El barco los deja en Newburg, al otro lado del río, con buena parte de la ciudad en llamas. Ven pasar un avión militar C-130 y suponen que aterrizará en el aeropuerto: el ejército lo ha bombardeado para contener la infección, pero la pista resiste lo justo para que repongan combustible y escapen en el avión («Dead Air»).",
      },
      {
        scene: "l4d-bill",
        spoiler: true,
        text: "Ese avión también se estrella, junto al bosque nacional de Allegheny. Siguiendo las vías llegan a un puesto de evacuación militar abandonado y resisten hasta que un blindado viene a por ellos («Blood Harvest»). En la instalación militar descubren que no son inmunes, sino portadores sin síntomas que han contagiado a la mayoría de quienes los rescataron. La base cae por un motín y huyen en tren hacia el sur, porque Bill cree que en los Cayos de Florida estarán a salvo.",
      },
      {
        scene: "l4d-louis",
        spoiler: true,
        text: "En el puerto de Rayford, en Georgia, encuentran un velero, pero antes deben alzar un puente levadizo con tres generadores. El más viejo falla y Bill se sacrifica para volver a arrancarlo. Louis, Zoey y Francis ayudan después a los supervivientes de Left 4 Dead 2 a cruzar y zarpan rumbo a los Cayos («The Sacrifice»).",
      },
    ],
    sources: [
      {
        title: "Left 4 Dead - Wikipedia (inglés)",
        url: "https://en.wikipedia.org/wiki/Left_4_Dead",
        kind: "wiki",
      },
      {
        title: "Left 4 Dead - Left 4 Dead Wiki",
        url: "https://left4dead.fandom.com/wiki/Left_4_Dead",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "left-4-dead-2",
    paragraphs: [
      {
        text: "Una semana después de los acontecimientos del primer juego, el contagio de la Gripe Verde ha barrido el sureste de los Estados Unidos. La Agencia de Emergencias y Defensa Civil (CEDA) se ve superada y el ejército estadounidense bombardea infraestructuras para contener el avance de la plaga.",
      },
      {
        text: "Cuatro nuevos supervivientes inmunes —Coach, un entrenador de instituto; Ellis, un joven mecánico; Nick, un ludópata cínico; y Rochelle, una productora de televisión— se unen en Savannah (Georgia) y atraviesan Luisiana hasta Nueva Orleans en busca de una última oportunidad de rescate militar.",
      },
      {
        scene: "l4d2-coach",
        spoiler: true,
        text: "En «Dead Center», los helicópteros de rescate los abandonan en la azotea de un hotel de Savannah. Buscan el segundo punto de evacuación de CEDA en el centro comercial, hablan de pasada con Whitaker, el armero, y descubren que los agentes han muerto o se han infectado. Ellis ayuda a sacar al grupo en un coche de carreras de exhibición, camino de Nueva Orleans.",
      },
      {
        text: "Aunque se concibió como continuación del primero, Valve decidió crear un reparto nuevo porque cambiaba el escenario: el Sur profundo. Las cinco campañas forman un arco que empieza en Savannah (Georgia) y termina en Nueva Orleans (Luisiana), con refugios intermedios donde descansar hasta llegar a cada punto de extracción.",
      },
      {
        text: "Además de los cuatro supervivientes, aparecen dos secundarios: Whitaker, un armero, y Virgil, un capitán de barco cajún que solo se oye en las tres últimas campañas.",
      },
      {
        text: "La campaña «The Passing» transcurre entre «Dead Center» y «Dark Carnival», después de los hechos de «The Sacrifice»: en el puente de Rayford, los supervivientes de la secuela se encuentran con Francis, Louis y Zoey, los del primer juego.",
        spoiler: true,
      },
      {
        scene: "l4d2-dark-carnival",
        spoiler: true,
        text: "En «Dark Carnival», la autopista está bloqueada y cruzan a pie un parque de atracciones abandonado que sigue funcionando. En el estadio, Coach propone usar el espectáculo de luces del concierto que dejaron los Midnight Riders para avisar a un helicóptero. El piloto está infectado, Nick tiene que matarlo y el aparato cae en un pantano.",
      },
      {
        scene: "l4d2-swamp-fever",
        spoiler: true,
        text: "En «Swamp Fever» atraviesan el pantano entre un avión estrellado, paracaidistas muertos y aldeas que resistieron hasta ser arrasadas. Llegan a la mansión de una plantación y contactan por radio con Virgil, cuyo barco se está quedando sin gasóleo.",
      },
      {
        scene: "l4d2-rochelle",
        spoiler: true,
        text: "Con un huracán encima, en «Hard Rain» desembarcan en Ducatel, en Misisipi, cruzan un ingenio azucarero plagado de Witches hasta una gasolinera y vuelven para avisar a Virgil con el neón de una hamburguesería.",
      },
      {
        scene: "l4d2-ellis",
        spoiler: true,
        text: "En «The Parish», Virgil los deja en Nueva Orleans. La ciudad está invadida y el ejército se marcha mientras bombardea carreteras y puentes. Los pilotos sospechan que son portadores; aun así, bajan el puente, lo cruzan y escapan en helicóptero justo cuando lo destruyen. El juego no aclara su destino: el guionista Chet Faliszek dijo en 2009 que el ejército llevaba a los supervivientes en cruceros al Caribe.",
      },
    ],
    sources: [
      {
        title: "Left 4 Dead 2 - Wikipedia (inglés)",
        url: "https://en.wikipedia.org/wiki/Left_4_Dead_2",
        kind: "wiki",
      },
      {
        title: "Left 4 Dead 2 - Left 4 Dead Wiki",
        url: "https://left4dead.fandom.com/wiki/Left_4_Dead_2",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "sven-co-op",
    paragraphs: [
      {
        text: "Sven Co-op es una variante cooperativa de Half-Life: los jugadores completan niveles juntos en servidores en línea contra criaturas y enemigos controlados por el ordenador. Usa el motor GoldSrc y mejora la inteligencia artificial de enemigos y aliados respecto al juego original.",
      },
      {
        text: "Salió como mod el 19 de enero de 1999, unos tres meses después de Half-Life, de la mano de Daniel «Sven Viking» Fearon, que dio al mod su apodo. Al principio solo generaba enemigos en un mapa para jugar en grupo; después atrajo a diseñadores de niveles que crearon mapas con objetivos, y más tarde permitió jugar en cooperativo toda la campaña de Half-Life y sus dos expansiones.",
      },
      {
        text: "El proyecto lo dirige desde hace años David «Sniper» McDermott. Valve, dueña de los derechos de la saga, permitió al equipo publicarlo como juego independiente en Steam y distribuir los mapas y recursos de Half-Life (el permiso se anunció en 2013); esa versión 5.0 salió en enero de 2016.",
      },
    ],
    sources: [
      {
        title: "Sven Co-op - Wikipedia (inglés)",
        url: "https://en.wikipedia.org/wiki/Sven_Co-op",
        kind: "wiki",
      },
    ],
  },
  {
    gameId: "half-life-dreamcast",
    paragraphs: [
      {
        text: "Captivation Digital Laboratories y Gearbox Software desarrollaron una versión de Half-Life para Dreamcast, con modelos de personaje y texturas nuevos y una expansión exclusiva, Blue Shift.",
      },
      {
        text: "Tras la decisión de Sega de abandonar la Dreamcast en marzo de 2001 y la cancelación de varios juegos de terceros, Sierra canceló el port pocas semanas antes de su salida, prevista para junio de 2001, alegando «condiciones de mercado cambiantes». Blue Shift se adaptó entonces a Windows.",
      },
    ],
    sources: [
      {
        title: "Half-Life (video game) - Wikipedia (inglés)",
        url: "https://en.wikipedia.org/wiki/Half-Life_(video_game)",
        kind: "wiki",
      },
    ],
  },
];
