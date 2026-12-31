import type { Entry } from "@/domain/entry";

// Descripción que da el propio juego de cada arma, en su versión en español. Sale de sus archivos (© Valve)
const descriptions: Record<string, string[]> = {
  "tf-invis-watch": [
    "Descripción en Team Fortress 2: «Disparo secundario: te vuelves invisible. No puedes atacar mientras eres invisible. Chocarte con algún enemigo te hará ligeramente visible»",
  ],
  "tf-weapon-flamethrower": [
    "Descripción en Team Fortress 2: «El daño causado por quemaduras reduce los efectos de curación y escudo de resistencia de la Pistola Médica. Disparo secundario: lanza una ráfaga de aire comprimido que empuja a los enemigos y los proyectiles, y extingue el fuego de los compañeros en llamas.»",
  ],
  "tf-weapon-flare-gun": [
    "Descripción en Team Fortress 2: «Esta arma se recargará cuando no esté activa»",
  ],
  "tf-weapon-stickybomb-launcher": [
    "Descripción en Team Fortress 2: «Disparo secundario: detonar todas las bombas lapa»",
  ],
  "tf-weapon-eyelander": [
    "Descripción en Team Fortress 2: «Confiere más velocidad y salud con cada decapitación.»",
  ],
  "tf-weapon-sapper": [
    "Descripción en Team Fortress 2: «Colócalo en construcciones enemigas para desactivarlas y dañarlas lentamente. Colocar un zapador no te quitará tu disfraz.»",
  ],
  "tf-weapon-wrangler": [
    "Descripción en Team Fortress 2: «Controla manualmente tu arma centinela. Las armas centinelas controladas por un arreo obtienen un escudo que reduce el daño y las reparaciones en un 66% Las armas centinelas estarán inactivas durante 3 segundos tras la desactivación del arreo.»",
  ],
  "cs-weapon-ak47": [
    "Descripción en Counter-Strike 2: «Potente y fiable, el AK-47 es uno de los rifles de asalto más famosos del mundo. Es sumamente letal en ráfagas cortas y controladas.»",
  ],
  "cs-weapon-m4a4": [
    "Descripción en Counter-Strike 2: «Más preciso pero menos potente que su equivalente, el AK-47, el M4A4 es el rifle de asalto automático disponible para los antiterroristas.»",
  ],
  "cs-weapon-m4a1s": [
    "Descripción en Counter-Strike 2: «El M4A1 con silenciador tiene un cargador más pequeño que su homólogo no silenciado, pero proporciona disparos menos audibles con menor retroceso y mayor precisión.»",
  ],
  "cs-weapon-aug": [
    "Descripción en Counter-Strike 2: «Poderoso y preciso, el rifle de asalto con mira telescópica AUG compensa sus largos tiempos de recarga con su baja dispersión y una alta cadencia de fuego.»",
  ],
  "cs-weapon-sg553": [
    "Descripción en Counter-Strike 2: «El SG553 exclusivo de los terroristas es una alternativa superior al AK-47 por su mayor efectividad en largas distancias.»",
  ],
  "cs-weapon-famas": [
    "Descripción en Counter-Strike 2: «Una opción económica para los jugadores con poco dinero, el FAMAS cubre con efectividad el vacío que hay entre el más caro de los rifles y el subfusil menos efectivo.»",
  ],
  "cs-weapon-galil": [
    "Descripción en Counter-Strike 2: «Una opción más barata entre los rifles de asalto exclusivos de los terroristas es el Galil AR, un arma útil en combate a media y larga distancia.»",
  ],
  "cs-weapon-awp": [
    "Descripción en Counter-Strike 2: «Alto riesgo y alta recompensa, el infame AWP es reconocible por su característico sonido y su política de «un tiro, una muerte».»",
  ],
  "cs-weapon-ssg08": [
    "Descripción en Counter-Strike 2: «El SSG08 de cerrojo es un rifle de francotirador que no causa mucho daño pero es bastante rentable, considerándose una sabia elección para los enfrentamientos a larga distancia durante las primeras rondas.»",
  ],
  "cs-weapon-g3sg1": [
    "Descripción en Counter-Strike 2: «El costoso G3SG1 reduce considerablemente la velocidad de movimiento, pero lo compensa con una cadencia de disparo superior a la de otros rifles de francotirador.»",
  ],
  "cs-weapon-scar20": [
    "Descripción en Counter-Strike 2: «El SCAR-20 es un rifle de francotirador semiautomático que ofrece una alta cadencia de disparo y un potente daño a larga distancia a cambio de una velocidad de movimiento lenta y un precio elevado.»",
  ],
  "cs-weapon-glock18": [
    "Descripción en Counter-Strike 2: «La Glock 18 es una práctica pistola de primera ronda que funciona mejor contra oponentes sin protección y cuenta con un modo ráfaga de tres balas.»",
  ],
  "cs-weapon-usps": [
    "Descripción en Counter-Strike 2: «La favorita de los fans de Counter‑Strike: Source, la pistola USP con silenciador desmontable tiene menos retroceso y hace menos ruido para no llamar la atención.»",
  ],
  "cs-weapon-p250": [
    "Descripción en Counter-Strike 2: «Una pistola con poco retroceso y una gran cadencia de disparo, la P250 es una elección relativamente económica contra enemigos con protección.»",
  ],
  "cs-weapon-deagle": [
    "Descripción en Counter-Strike 2: «Tan cara como potente, la Desert Eagle es una emblemática pistola difícil de dominar pero sorprendentemente precisa a larga distancia.»",
  ],
  "cs-weapon-fiveseven": [
    "Descripción en Counter-Strike 2: «Muy precisa y perforante, la cara Five-seveN es lenta de recargar, pero lo compensa con un generoso cargador de 20 balas y un bajo retroceso.»",
  ],
  "cs-weapon-tec9": [
    "Descripción en Counter-Strike 2: «Como pistola ideal para el terrorista en movimiento, la Tec-9 es letal en espacios cerrados y cuenta con una generosa capacidad en el cargador.»",
  ],
  "cs-weapon-cz75": [
    "Descripción en Counter-Strike 2: «La CZ75-Auto, variante totalmente automática de la CZ75, es la opción ideal a corto plazo para darle la vuelta a la tortilla y apropiarte del arma de tu oponente. Aunque con tan poca munición en el cargador, requiere una excelente disciplina de gatillo.»",
  ],
  "cs-weapon-r8": [
    "Descripción en Counter-Strike 2: «El revólver R8 ofrece una ronda de alta precisión y potencia a expensas de una pulsación de gatillo más larga. Disparar rápidamente 'abanicando' el percutor podría ser la mejor opción cuando se necesita poder de parada a quemarropa.»",
  ],
  "cs-weapon-dualies": [
    "Descripción en Counter-Strike 2: «Disparar dos Berettas a la vez disminuirá la precisión y aumentará los tiempos de recarga. El lado positivo es que podrás disparar dos Berettas a la vez.»",
  ],
  "cs-weapon-mp7": [
    "Descripción en Counter-Strike 2: «Versátil pero caro, el subfusil alemán MP7 es la mejor elección para combates a corta distancia.»",
  ],
  "cs-weapon-mp9": [
    "Descripción en Counter-Strike 2: «Fabricado en Suiza, el innovador subfusil MP9 es el arma ergonómica de polímero favorita de las empresas de seguridad privada.»",
  ],
  "cs-weapon-mac10": [
    "Descripción en Counter-Strike 2: «Básicamente es una caja de la que salen balas, el subfusil MAC-10 cuenta con una gran cadencia de disparo, pero su precisión no es muy buena y su retroceso es muy elevado.»",
  ],
  "cs-weapon-ump45": [
    "Descripción en Counter-Strike 2: «El UMP-45 es el hijo mediano incomprendido de la familia de los subfusiles. Su reducido cargador es el único inconveniente de esta versátil arma automática para distancias cortas.»",
  ],
  "cs-weapon-p90": [
    "Descripción en Counter-Strike 2: «Fácil de reconocer por su diseño bullpup único, el P90 es un arma ideal para disparar en movimiento debido a su cargador de gran capacidad y su bajo retroceso.»",
  ],
  "cs-weapon-bizon": [
    "Descripción en Counter-Strike 2: «El subfusil PP-Bizon no causa mucho daño, pero ofrece un cargador cilíndrico de alta capacidad y diseño único que se recarga rápidamente.»",
  ],
  "cs-weapon-nova": [
    "Descripción en Counter-Strike 2: «El bajísimo precio de la Nova la convierte en una escopeta excelente para los equipos con poco dinero.»",
  ],
  "cs-weapon-xm1014": [
    "Descripción en Counter-Strike 2: «La XM1014 es una poderosa escopeta automática que, aunque es muy cara, cuenta con la habilidad de rociar una sala de plomo rápidamente.»",
  ],
  "cs-weapon-mag7": [
    "Descripción en Counter-Strike 2: «La Mag-7 exclusiva de los antiterroristas es un arma con una devastadora potencia de daño a corta distancia. Su cargador es fácil de recargar y ello lo hace una gran elección táctica.»",
  ],
  "cs-weapon-sawedoff": [
    "Descripción en Counter-Strike 2: «La clásica recortada hace mucho daño a corta distancia, pero dada su poca precisión, alta dispersión de las balas y baja cadencia de disparo, será mejor que si disparas a alguien no lo dejes con vida.»",
  ],
  "cs-weapon-m249": [
    "Descripción en Counter-Strike 2: «La M249, una potente ametralladora ligera de espacio abierto, es la elección perfecta para los jugadores dispuestos a sacrificar cadencia de disparo a cambio de mayor precisión y un cargador de gran capacidad.»",
  ],
  "cs-weapon-negev": [
    "Descripción en Counter-Strike 2: «La Negev es una bestia que puede mantener a raya al enemigo con su preciso fuego de supresión, siempre y cuando dispongas del tiempo necesario para hacerte con su control.»",
  ],
  "cs-weapon-flashbang": [
    "Descripción en Counter-Strike 2: «La granada aturdidora no es letal y ciega temporalmente a todos los que miren directamente al foco de su explosión, haciéndola perfecta para asaltar zonas poco fiables. Su ruidosa explosión también ensordece temporalmente, haciendo imposible oír el ruido de disparos o pasos.»",
  ],
  "cs-weapon-smoke-grenade": [
    "Descripción en Counter-Strike 2: «La granada de humo crea una cortina de humo de medio área. Es útil cuando quieres provocar distracciones al enemigo o simplemente esconderte de un francotirador.»",
  ],
  "cs-weapon-decoy-grenade": [
    "Descripción en Counter-Strike 2: «Al lanzarla, la granada señuelo emula el sonido del arma más poderosa que lleves en ese momento, provocando una ilusión que hará pensar al enemigo que hay fuerzas de apoyo adicionales.»",
  ],
  "cs-weapon-c4": [
    "Descripción en Counter-Strike 2: «Estable y resistente a la mayoría de los impactos físicos, este explosivo plástico improvisado tiene una velocidad de detonación de más de 8000 metros por segundo cuando se enciende.»",
  ],
  "cs-weapon-zeus-x27": [
    "Descripción en Counter-Strike 2: «Perfecta para emboscadas a corta distancia y combate en espacios cerrados, la Zeus x27 recargable puede incapacitar a un enemigo de un solo disparo.»",
  ],
  "cs-weapon-knife": [
    "Descripción en Counter-Strike 2: «El cuchillo, silencioso y siempre disponible, tiene un ataque principal rápido y de daño reducido y un ataque secundario lento y de daño elevado. Una puñalada por la espalda con el ataque secundario permite asesinar de manera instantánea y discreta.»",
  ],
};

export function withGameDescriptions(entry: Entry): Entry {
  const found = descriptions[entry.id];
  return found
    ? { ...entry, notes: [...(entry.notes ?? []), ...found] }
    : entry;
}
