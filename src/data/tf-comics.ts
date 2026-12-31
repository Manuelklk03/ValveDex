import type { Entry } from "@/domain/entry";
import type { Source } from "@/domain/source";

// Lo que cuentan de cada personaje los cómics oficiales de teamfortress.com, resumido y traducido; cada cómic citado
// va en las fuentes. Lo que destripa el final va en «spoilers» y la ficha lo pliega
type ComicLore = {
  realName?: string;
  facts: string[];
  spoilers: string[];
  sources: Source[];
};

const lore: Record<string, ComicLore> = {
  "tf-scout": {
    facts: [
      "Cree que su padre desapareció y llega a decir que está muerto o que no tiene padre.",
      "Admira a Tom Jones: invirtió sus ahorros en recuerdos del cantante.",
      "Acaba en la cárcel de Teufort con Spy, condenados a la horca, hasta que Miss Pauling los libera.",
    ],
    spoilers: [
      "Se llama Jeremy.",
      "Siete años después recibe en Boston una carta a nombre de Jeremy Willis.",
      "Spy, disfrazado de Tom Jones, le dice que es su padre mientras Scout agoniza.",
      "Antes del desenlace le dice a Miss Pauling que ha decidido pasar página.",
      "En el epílogo cría solo a muchos hijos tras haber demandado a la ciudad de Teufort.",
    ],
    sources: [
      {
        title: "Cómic de Team Fortress 2: The Naked and the Dead",
        url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/188.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: The Days Have Worn Away",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/tf07_thedayshavewornaway/images/comic/2048x1536/305.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Blood in the Water",
        url: "https://www.teamfortress.com/tf04_blood_in_the_water/mobile/images/021.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Unhappy Returns",
        url: "https://www.teamfortress.com/tf02_unhappy_returns/mobile/images/096.png",
        kind: "official",
      },
    ],
  },
  "tf-soldier": {
    realName: "«Mister Jane Doe», según el cartel de su puerta",
    facts: [
      "No estuvo en el ejército: fabricó sus propias medallas y viajó por su cuenta al extranjero, donde asegura haber hecho tres campañas.",
      "Fue compañero de piso del mago Merasmus y lo desalojó de su castillo.",
      "Se compromete con Zhanna, hermana de Heavy.",
    ],
    spoilers: [
      "Tras ser despedido guía visitas para ancianas; en una de ellas mata a Tom Jones.",
      "Deja que culpen a Merasmus de la muerte de Tom Jones.",
      "Pide matrimonio a Zhanna y ella acepta.",
      "Tiene hijos con Zhanna llamados General Patton Doe y Georgia Washington Doe.",
      "La cueva donde vive esconde una gran cantidad de australium, que él tomaba por oro.",
    ],
    sources: [
      {
        title: "Cómic de Team Fortress 2: WAR!",
        url: "https://www.teamfortress.com/war/soldier/images/01.jpg",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Ring of Fired",
        url: "https://www.teamfortress.com/tf01_ring_of_fired/mobile/images/079.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Blood in the Water",
        url: "https://www.teamfortress.com/tf04_blood_in_the_water/mobile/images/037.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: The Days Have Worn Away",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/tf07_thedayshavewornaway/images/comic/2048x1536/301.png",
        kind: "official",
      },
    ],
  },
  "tf-pyro": {
    facts: [
      "Cuando los mercenarios son despedidos trabaja en Frontier Engineering, y ve el mundo como un lugar de colores y fantasía.",
    ],
    spoilers: [],
    sources: [
      {
        title: "Cómic de Team Fortress 2: Ring of Fired",
        url: "https://www.teamfortress.com/tf01_ring_of_fired/mobile/images/093.png",
        kind: "official",
      },
    ],
  },
  "tf-demoman": {
    realName: "Tavish Finnegan DeGroot",
    facts: [
      "Su madre lo llama Tavish Finnegan DeGroot.",
      "Vive con su madre en una mansión en las Badlands (Nuevo México) y ella le exige tener varios trabajos aunque gana millones.",
      "Se crió como escocés; su padre, ya fallecido, también era demoman.",
      "La Administradora le ofrece la espada Eyelander a cambio de matar a su mejor amigo, Soldier.",
      "La Eyelander está embrujada.",
      "Medic asegura haberle devuelto el ojo al menos ocho veces; la cuenca está embrujada y el ojo acaba atacando cada Halloween.",
    ],
    spoilers: [],
    sources: [
      {
        title: "Cómic de Team Fortress 2: Ring of Fired",
        url: "https://www.teamfortress.com/tf01_ring_of_fired/mobile/images/110.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: WAR!",
        url: "https://www.teamfortress.com/war/demo/images/01.jpg",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: The Naked and the Dead",
        url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/102.png",
        kind: "official",
      },
    ],
  },
  "tf-heavy": {
    realName: "Mikhail («Misha» para su familia)",
    facts: [
      "Lo llaman Mikhail.",
      "Sus hermanas Yana, Zhanna y Bronislava lo llaman Misha.",
      "Protege a su madre y a sus hermanas, escondidas en las montañas de Siberia, de quienes ya las apresaron.",
      "Zhanna cuenta que estuvo atrapada en una prisión helada desde niña.",
      "Acepta volver al equipo y su familia viaja con él a Estados Unidos.",
      "Llama Sasha a su ametralladora.",
    ],
    spoilers: ["Se enfurece cuando cree que han matado a Medic."],
    sources: [
      {
        title: "Cómic de Team Fortress 2: Old Wounds",
        url: "https://www.teamfortress.com/tf05_old_wounds/mobile/images/057.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: A Cold Day in Hell",
        url: "https://www.teamfortress.com/tf03_cold_day_in_hell/mobile/images/094.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: The Naked and the Dead",
        url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/065.png",
        kind: "official",
      },
    ],
  },
  "tf-engineer": {
    realName: "Dell Conagher",
    facts: [
      "Se llama Dell Conagher.",
      "Su abuelo, Radigan Conagher, trabajó para los hermanos Mann y construyó máquinas para prolongarles la vida.",
      "Blutarch Mann le manda estudiar los apuntes de su abuelo para reparar su máquina.",
    ],
    spoilers: [
      "Mantiene con vida a la Administradora con una máquina alimentada por australium; ella recuerda lo mucho que su familia le ha dado.",
      "Al final aconseja a Miss Pauling sobre qué hacer con el último australium.",
    ],
    sources: [
      {
        title: "Cómic de Team Fortress 2: Loose Canon",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/engycomic/03.jpg",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Blood in the Water",
        url: "https://www.teamfortress.com/tf04_blood_in_the_water/mobile/images/087.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: The Days Have Worn Away",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/tf07_thedayshavewornaway/images/comic/2048x1536/239.png",
        kind: "official",
      },
    ],
  },
  "tf-medic": {
    facts: [],
    spoilers: [
      "El Diablo lo llama «Mr. Ludwig».",
      "Trabaja un tiempo para el equipo rival de Gray Mann (el de Team Fortress Classic).",
      "Devuelve a Sniper a la vida.",
      "Había vendido su alma y después se injertó otras ocho, lo que le permite negociar con el Diablo.",
      "Mantiene una amistad estrecha con Heavy.",
    ],
    sources: [
      {
        title: "Cómic de Team Fortress 2: The Naked and the Dead",
        url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/247.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: A Cold Day in Hell",
        url: "https://www.teamfortress.com/tf03_cold_day_in_hell/mobile/images/115.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Old Wounds",
        url: "https://www.teamfortress.com/tf05_old_wounds/mobile/images/101.png",
        kind: "official",
      },
    ],
  },
  "tf-sniper": {
    realName: "Mundy (apellido de sus padres adoptivos)",
    facts: [
      "Sus padres adoptivos son el señor y la señora Mundy.",
      "Sus padres adoptivos murieron seis meses antes y él descubre que no eran sus padres biológicos.",
    ],
    spoilers: [
      "Nació en Nueva Zelanda; sus padres, Bill-Bel y Lar-Nah, lo enviaron en un cohete que cayó en Australia.",
      "Muere de un disparo.",
      "Medic lo resucita después de que vea a sus padres adoptivos en el más allá.",
    ],
    sources: [
      {
        title: "Cómic de Team Fortress 2: Blood in the Water",
        url: "https://www.teamfortress.com/tf04_blood_in_the_water/mobile/images/027.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Old Wounds",
        url: "https://www.teamfortress.com/tf05_old_wounds/mobile/images/090.png",
        kind: "official",
      },
    ],
  },
  "tf-spy": {
    facts: [
      "Guarda herramientas en dientes falsos, que usa en la celda de Teufort.",
    ],
    spoilers: [
      "Es el padre de Scout; se lo dice disfrazado de Tom Jones.",
      "En el epílogo visita a Scout y a sus hijos y se presenta como un amigo del trabajo de su padre.",
    ],
    sources: [
      {
        title: "Cómic de Team Fortress 2: Unhappy Returns",
        url: "https://www.teamfortress.com/tf02_unhappy_returns/mobile/images/038.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: The Naked and the Dead",
        url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/195.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: The Days Have Worn Away",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/tf07_thedayshavewornaway/images/comic/2048x1536/313.png",
        kind: "official",
      },
    ],
  },
  "tf-char-saxton-hale": {
    facts: [
      "Dirige Mann Co., la empresa de armas que Zepheniah Mann dejó a Barnabus Hale, antepasado de Saxton.",
      "Su padre fue Bilious Hale.",
      "Quince años antes recorría África con Margaret, «Maggie».",
      "Pasó por la prisión de Millhaven tras colarse en el zoo de Charles Darling.",
      "Pierde Mann Co. al negarse a pelear a puñetazos contra Olivia, la hija de Gray Mann.",
    ],
    spoilers: [
      "Recupera la empresa y años después la deja en otras manos.",
      "Termina en la sabana africana junto a Maggie.",
    ],
    sources: [
      {
        title: "Cómic de Team Fortress 2: Catch-Up",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/catchup/images/comic/2048x1536/005.jpg",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Unhappy Returns",
        url: "https://www.teamfortress.com/tf02_unhappy_returns/mobile/images/001.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Ring of Fired",
        url: "https://www.teamfortress.com/tf01_ring_of_fired/mobile/images/044.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: The Days Have Worn Away",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/tf07_thedayshavewornaway/images/comic/2048x1536/278.png",
        kind: "official",
      },
    ],
  },
  "tf-char-miss-pauling": {
    facts: [
      "Es la ayudante de la Administradora.",
      "Lleva una década al servicio de la Administradora.",
      "Reúne de nuevo al equipo tras el despido de los mercenarios.",
      "Libera a Scout y Spy de la cárcel de Teufort.",
    ],
    spoilers: [
      "El Engineer la llama Flo.",
      "Dice haber trabajado para ella toda su vida y haber mentido y matado por encargo suyo.",
      "Hereda el último australium y debe decidir qué hacer con él.",
    ],
    sources: [
      {
        title: "Cómic de Team Fortress 2: Catch-Up",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/catchup/images/comic/2048x1536/017.jpg",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: The Days Have Worn Away",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/tf07_thedayshavewornaway/images/comic/2048x1536/084.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: The Naked and the Dead",
        url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/010.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Old Wounds",
        url: "https://www.teamfortress.com/tf05_old_wounds/mobile/images/082.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Ring of Fired",
        url: "https://www.teamfortress.com/tf01_ring_of_fired/mobile/images/086.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Unhappy Returns",
        url: "https://www.teamfortress.com/tf02_unhappy_returns/mobile/images/102.png",
        kind: "official",
      },
    ],
  },
  "tf-char-administrator": {
    facts: [
      "Charles Darling la llama Helen.",
      "Saxton Hale también la llama Helen.",
      "Trabaja en secreto para los dos bandos de la guerra de la grava.",
      "Era la criada de Zepheniah Mann, que le dejó todo su oro.",
      "Ha acumulado durante más de 150 años la mayor reserva de australium.",
    ],
    spoilers: [
      "Ha usado varias identidades: Emily, Elizabeth, Helen.",
      "Convenció a Radigan Conagher de construir una máquina también para el otro hermano.",
      "Entró como institutriz de Redmond y Blutarch y prometió a Zepheniah que sus hijos pelearían para siempre.",
      "Muere al final, tras decir que mereció la pena.",
    ],
    sources: [
      {
        title: "Cómic de Team Fortress 2: A Cold Day in Hell",
        url: "https://www.teamfortress.com/tf03_cold_day_in_hell/mobile/images/017.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: WAR!",
        url: "https://www.teamfortress.com/war/saxtonhale/images/04.jpg",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: The Days Have Worn Away",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/tf07_thedayshavewornaway/images/comic/2048x1536/188.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Catch-Up",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/catchup/images/comic/2048x1536/017.jpg",
        kind: "official",
      },
    ],
  },
  "tf-char-redmond-mann": {
    facts: [
      "Hijo de Zepheniah Mann y hermano de Blutarch; nacido en Mann Manor en 1822.",
      "Los hermanos se odiaban; convencieron a su padre de comprar gran parte de Nuevo México y él les legó esas tierras a medias para que se las disputaran.",
      "Contrataron mercenarios y alargaron su vida con máquinas, prolongando la guerra durante generaciones.",
    ],
    spoilers: ["Gray Mann, el tercer hermano, lo mata."],
    sources: [
      {
        title: "Cómic de Team Fortress 2: Blood Brothers",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/bloodbrothers/images/comic/1024x768/016.jpg",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Catch-Up",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/catchup/images/comic/2048x1536/008.jpg",
        kind: "official",
      },
    ],
  },
  "tf-char-blutarch-mann": {
    facts: [
      "Hijo de Zepheniah Mann y hermano de Redmond; nacido en 1822.",
      "Encargó a Radigan Conagher una máquina para sobrevivir a su hermano.",
      "Décadas después contrata a Dell Conagher, nieto de Radigan, para repararla.",
    ],
    spoilers: ["Gray Mann lo mata."],
    sources: [
      {
        title: "Cómic de Team Fortress 2: Blood Brothers",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/bloodbrothers/images/comic/1024x768/016.jpg",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Loose Canon",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/engycomic/06.jpg",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Catch-Up",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/catchup/images/comic/2048x1536/019.jpg",
        kind: "official",
      },
    ],
  },
  "tf-char-gray-mann": {
    facts: [
      "Ataca Mann Co. con un ejército de robots.",
      "Con su hija Olivia se hace con Mann Co. y despide a los mercenarios.",
      "Necesita australium para su máquina de prolongar la vida.",
    ],
    spoilers: [
      "Es el tercer hermano Mann; su padre lo rechazó por débil y un águila se lo llevó y lo crió.",
      "Mata a Redmond y Blutarch.",
      "Muere tras pedir ayuda a Miss Pauling.",
    ],
    sources: [
      {
        title: "Cómic de Team Fortress 2: Catch-Up",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/catchup/images/comic/2048x1536/018.jpg",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Blood Brothers",
        url: "https://steamcdn-a.akamaihd.net/apps/tf2/bloodbrothers/images/comic/1024x768/013.jpg",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Ring of Fired",
        url: "https://www.teamfortress.com/tf01_ring_of_fired/mobile/images/023.png",
        kind: "official",
      },
      {
        title: "Cómic de Team Fortress 2: Old Wounds",
        url: "https://www.teamfortress.com/tf05_old_wounds/mobile/images/085.png",
        kind: "official",
      },
    ],
  },
};

export const comicPanels = [
  {
    ids: ["tf-scout"],
    caption: "Scout en el cómic «The Naked and the Dead»",
    width: 563,
    height: 900,
    file: "tf-scout",
    url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/067.png",
  },
  {
    ids: ["tf-soldier"],
    caption: "Soldier en el cómic «The Naked and the Dead»",
    width: 563,
    height: 900,
    file: "tf-soldier",
    url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/066.png",
  },
  {
    ids: ["tf-pyro"],
    caption: "Pyro en el cómic «Ring of Fired»",
    width: 385,
    height: 900,
    file: "tf-pyro",
    url: "https://www.teamfortress.com/tf01_ring_of_fired/mobile/images/093.png",
  },
  {
    ids: ["tf-demoman"],
    caption: "Demoman en el cómic «The Naked and the Dead»",
    width: 535,
    height: 900,
    file: "tf-demoman",
    url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/023.png",
  },
  {
    ids: ["tf-heavy"],
    caption: "Heavy en el cómic «The Naked and the Dead»",
    width: 587,
    height: 900,
    file: "tf-heavy",
    url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/065.png",
  },
  {
    ids: ["tf-engineer"],
    caption: "Engineer en el cómic «Loose Canon»",
    width: 466,
    height: 900,
    file: "tf-engineer",
    url: "https://steamcdn-a.akamaihd.net/apps/tf2/engycomic/13.jpg",
  },
  {
    ids: ["tf-medic"],
    caption: "Medic en el cómic «The Naked and the Dead»",
    width: 513,
    height: 900,
    file: "tf-medic",
    url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/020.png",
  },
  {
    ids: ["tf-spy"],
    caption: "Spy en el cómic «The Naked and the Dead»",
    width: 532,
    height: 900,
    file: "tf-spy",
    url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/088.png",
  },
  {
    ids: ["tf-char-saxton-hale"],
    caption: "Saxton Hale en el cómic «WAR!»",
    width: 583,
    height: 900,
    file: "tf-char-saxton-hale",
    url: "https://www.teamfortress.com/war/saxtonhale/images/02.jpg",
  },
  {
    ids: ["tf-char-miss-pauling"],
    caption: "Miss Pauling en el cómic «The Naked and the Dead»",
    width: 553,
    height: 900,
    file: "tf-char-miss-pauling",
    url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/243.png",
  },
  {
    ids: ["tf-char-administrator"],
    caption: "La Administradora en el cómic «The Naked and the Dead»",
    width: 510,
    height: 900,
    file: "tf-char-administrator",
    url: "https://www.teamfortress.com/tf06_thenakedandthedead/mobile/images/012.png",
  },
  {
    ids: ["tf-char-redmond-mann", "tf-char-blutarch-mann"],
    caption: "Redmond y Blutarch Mann en el cómic «Blood Brothers»",
    width: 600,
    height: 450,
    file: "tf-char-redmond-mann",
    url: "https://steamcdn-a.akamaihd.net/apps/tf2/bloodbrothers/images/comic/1024x768/007.jpg",
  },
  {
    ids: ["tf-char-blutarch-mann"],
    caption: "Blutarch en el cómic «Catch-Up»",
    width: 600,
    height: 450,
    file: "tf-char-blutarch-mann",
    url: "https://steamcdn-a.akamaihd.net/apps/tf2/catchup/images/comic/2048x1536/004.jpg",
  },
  {
    ids: ["tf-char-gray-mann"],
    caption: "Gray Mann en el cómic «Catch-Up»",
    width: 600,
    height: 450,
    file: "tf-char-gray-mann",
    url: "https://steamcdn-a.akamaihd.net/apps/tf2/catchup/images/comic/2048x1536/018.jpg",
  },
];

export function withTfComics(entry: Entry): Entry {
  const found = lore[entry.id];
  if (!found) return entry;
  const { sources, ...comics } = found;
  return { ...entry, comics, sources: [...entry.sources, ...sources] };
}
