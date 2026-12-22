// Descripción de cada operador de Counter-Strike 2 y colección a la que pertenece. Los textos están
// resumidos y traducidos de las descripciones que trae el propio juego (`resource/csgo_english.txt`, clave
// `CSGO_Customplayer_<agente>_Desc`) y la colección sale de `scripts/items/items_game.txt`; solo se pueden
// comprobar con el juego instalado. Son descripciones oficiales del juego, de tono desenfadado.

export type OperatorLore = { collection: Collection; text: string };

type Collection = "shattered-web" | "broken-fang" | "riptide";

export const operatorCollections: Record<Collection, string> = {
  "shattered-web": "Shattered Web Agents",
  "broken-fang": "Broken Fang Agents",
  riptide: "Operation Riptide Agents",
};

const sw = (text: string): OperatorLore => ({
  collection: "shattered-web",
  text,
});
const bf = (text: string): OperatorLore => ({
  collection: "broken-fang",
  text,
});
const rt = (text: string): OperatorLore => ({ collection: "riptide", text });

const professionals =
  "Líder de Los Profesionales: arrogante, bromista y desconcertantemente indiferente al sufrimiento ajeno. Se define como un tipo normal al que le gusta divertirse los fines de semana con los «recaudadores armados» locales, y quita hierro a cualquier situación grave. ";

export const operatorLore: Record<string, OperatorLore> = {
  // Shattered Web
  ctm_fbi_variantb: sw(
    "Al principio subestimada, la agente especial Ava se convirtió en el arma secreta de su equipo. Pese a tener tres de las cinco medallas honoríficas posibles del FBI, le resulta indiferente: crecer con cuatro hermanos mayores en Nueva Jersey le parece mucho más duro. Disfruta de las cosas sencillas: victorias limpias y cerveza fría.",
  ),
  ctm_fbi_variantf: sw(
    "Los miembros del equipo SWAT del FBI se despliegan en situaciones de alto riesgo: antiterrorismo, rescate de rehenes y desactivación de bombas, entre otras especialidades. Su lema: fidelidad, valentía, integridad.",
  ),
  ctm_fbi_variantg: sw(
    "A Markus Delrow no se le escapa ningún detalle: equipo, planes de batalla, tácticas del rival; todo lo ha pensado dos veces. Ir siempre dos pasos por delante es lo que mejor hace y presume de ser el cerebro de la operación.",
  ),
  ctm_fbi_varianth: sw(
    "Antiguo atleta universitario de primera división, Syfers entró en el FBI cuando una lesión grave de rodilla acabó con su carrera deportiva. Incluso en la adversidad se mantuvo positivo: es raro encontrar a alguien cuyo afán de triunfar iguale a su afán de hacer el bien.",
  ),
  ctm_sas_variantf: sw(
    "Los oficiales del SAS, muy reservados y letales, pasan años perfeccionando la infiltración, el rescate de rehenes y misiones «censuradas» que no son aptas para el público. Su lema es «Quien se atreve, gana».",
  ),
  ctm_st6_variante: sw(
    "Los soldados del SEAL Team 6 están listos para el combate y ávidos de victorias: saben cómo hacer el trabajo.",
  ),
  ctm_st6_variantg: sw(
    "Conocido como el «sumiller de armas» del SEAL Team, Buckshot ha probado y reseñado en profundidad casi todas las armas militares disponibles. El equipo se apoya en su conocimiento de las menos conocidas para ganar ventaja en operaciones terrestres, aunque evitan hablar del tema por falta de tiempo.",
  ),
  ctm_st6_variantm: sw(
    "«Two Times» McCoy se ganó el apodo por completar dos veces el entrenamiento de campo de la TACP. Los registros lo atribuyen a un error de calendario, pero sus compañeros cuentan que tuvieron que impedirle hacerlo una tercera. Con una resistencia física y mental inhumana, suele ser el último en pie de cualquier conflicto, físico o verbal.",
  ),
  tm_balkan_variantf: sw(
    "Hombre de pocas palabras y de una paciencia inquietante, Dragomir puede mantener una posición durante días. Unos dicen que es uno de los mejores tiradores de Sabre; otros, que está echando una siesta. Nadie vivo lo sabe.",
  ),
  tm_balkan_variantg: sw(
    "Experto en granadas y autor, en su día célebre, de «La alegría de estar preparado», Rezan el Preparado se ha nombrado a sí mismo jefe de operaciones de Sabre. Su genio vivo cuando las cosas se descontrolan le ha valido el apodo de Rezan el Rojo, aunque nunca a la cara.",
  ),
  tm_balkan_varianth: sw(
    "Tras más de 30 años contrabandeando medicamentos por fronteras en disputa, el «doctor» dirige las operaciones de interrupción de servicios de Sabre. Se le atribuye la destrucción sincronizada de varias centrales eléctricas de la ONU y sus enemigos lo describen como calculador, deliberado y aterradoramente preciso.",
  ),
  tm_balkan_varianti: sw(
    "Movido por una rabia constante y una obsesión de por vida por vengar agravios grandes, pequeños y aparentemente insignificantes, Maximus es la primera opción de Sabre para apoyar misiones a corta distancia. Ningún rencor es demasiado pequeño para saldarlo con sangre.",
  ),
  tm_balkan_variantj: sw(
    "Blackwolf acecha a los enemigos de Sabre con una determinación y una concentración sobrenaturales. Criado en los bosques del este de Europa, percibe la presencia humana con una precisión excepcional y sabe qué hacer cuando la detecta.",
  ),
  tm_leet_variantf: sw(
    "Apareció como «consultor de adquisiciones» de magnates de la industria armamentística y pronto entró en varias listas de los más buscados. Informes sin confirmar lo señalan como el último heredero de una monarquía de Oriente Medio recién depuesta y se sospecha que maniobra para recuperar el poder sobre las tierras de su familia.",
  ),
  tm_leet_varianth: sw(
    "Osiris se ganó el apodo por emitir juicios, a menudo demasiado rápidos, sobre sus objetivos. Su razonamiento es simple: cuando tu tiempo es tan valioso como el suyo, ¿para qué charlar? Seguro de sí mismo y rápido, disfruta liquidando objetivos con una eficacia sin igual.",
  ),
  tm_leet_varianti: sw(
    "Tras licenciarse con la máxima distinción, el profesor Shahmat empezó a enseñar para transmitir conocimiento, pero vio que sus alumnos no compartían sus deseos revolucionarios. Al notar que su mente se embotaba, buscó un nuevo reto: dominar el arte de la guerra.",
  ),
  tm_phoenix_variantf: sw(
    "Sicario por encargo de la Conexión Fénix. Los Enforcers no aceptan todos los trabajos, solo los que les parecen interesantes.",
  ),
  tm_phoenix_variantg: sw(
    "Slingshot es una pieza clave del dominio de la Conexión Fénix en el combate a corta distancia. Tenso y capaz de resultados devastadores con pocos recursos, se ganó el apodo al recuperar el recinto de Fénix solo con una bayoneta M9 y armas recuperadas.",
  ),
  tm_phoenix_varianth: sw(
    "Tirador competente reclutado por Fénix para sus campañas de recuperación de territorio. Los soldados son letales en solitario y aún más en grupo.",
  ),
  // Broken Fang
  ctm_swat_variante: bf(
    "La comandante «Dead Cold» Jamison lo ha visto casi todo. Escéptica e irónica en pleno combate, hay quien la toma por indiferente al caos, y se equivoca: no se le escapa nada, ni los malos con AK-47, ni los oficiales jóvenes que la llaman «señora», ni la ocasión de hacer sonreír a oficiales de élite bajo presión.",
  ),
  ctm_swat_variantf: bf(
    "Lista como pocas y siempre educada, la teniente primera Farlow es una de las oficiales más queridas y respetadas del SWAT. Maestra táctica en situaciones con rehenes y atrincheramientos, ascendió deprisa. No hay que fiarse de su carácter alegre: puede abatir a los malos en un parpadeo.",
  ),
  ctm_swat_variantg: bf(
    "John «Van Healen» Kask es una de las mejores unidades tácticas de defensa y paramédicos militares sobre el terreno del SWAT. También toca muy bien la guitarra, a veces en plena operación: dice que anima a sus compañeros tanto como un desfibrilador, que lleva siempre listo.",
  ),
  ctm_swat_varianth: bf(
    "Los especialistas en riesgo biológico del SWAT están entrenados para los peores casos de guerra biológica. Los terroristas que planean un ataque de ese tipo contra civiles no quieren vérselas con ellos.",
  ),
  ctm_swat_varianti: bf(
    "Tyler Bobson se ganó el apodo siendo el agente de referencia del SWAT en eliminación de artefactos explosivos. Localiza hasta los explosivos mejor escondidos y su oído solo lo supera el de la polilla de la cera mayor.",
  ),
  ctm_swat_variantj: bf(
    "Los especialistas en riesgo químico del SWAT pueden sobrevivir y cumplir su misión durante horas en entornos tóxicos. Donde otros huyen, ellos entran.",
  ),
  tm_balkan_variantk: bf(
    "Experto en granadas y antiguo autor célebre de «La alegría de estar preparado», Rezan el Camisa Roja es el jefe de operaciones autoproclamado de Sabre. Con el tiempo ha aprendido a controlar su genio, y ahora lleva su rabia explosiva en la manga.",
  ),
  tm_balkan_variantl: bf(
    "En Sabre han notado que los enemigos mueren con frecuencia cerca de Dragomir, aunque nunca lo han visto disparar. Por ahora se alegran de tenerlo cerca.",
  ),
  tm_phoenix_varianti: bf(
    "Banda terrestre de Fénix experta en entornos urbanos densos. Su conocimiento de callejones y calles secundarias solo lo superan los taxistas locales, que según se rumorea forman buena parte de sus filas.",
  ),
  tm_professional_varf: bf(
    professionals +
      "Esta variante lleva una máscara blanca de hockey y una camisa floral, muy usadas en su etapa «Vice».",
  ),
  tm_professional_varf1: bf(
    professionals +
      "Esta máscara de «voto de silencio» fue la respuesta de Darryl a las quejas de la organización por su verborrea.",
  ),
  tm_professional_varf2: bf(
    professionals +
      "Esta máscara negra lleva pintada una calavera blanca, una forma útil de intimidar cuando Los Profesionales empezaban.",
  ),
  tm_professional_varf3: bf(
    professionals +
      "Esta máscara dorada con una corona estarcida conmemora la primera visita de Los Profesionales a Mónaco.",
  ),
  tm_professional_varf4: bf(
    professionals +
      "Esta máscara está pintada con maquillaje de payaso, ideal para quitarles el caramelo a los niños ricos y mimados.",
  ),
  tm_professional_varg: bf(
    "Rara, peculiar y desquiciada: así se describe a la experta en cajas fuertes y mente técnica de Los Profesionales. Cuando no murmura sobre los supuestos erróneos de la paradoja de la maximización del beneficio, actúa como «experta en recaudación» moralmente cuestionable pero muy eficiente. Le gusta probar prototipos explosivos bajo presión.",
  ),
  tm_professional_varh: bf(
    "El Profesional que hace que las armas pesadas parezcan ligeras. Little Kev es el hermano «pequeño» y de voz suave de Sir Bloody Darryl y su guardaespaldas desde los 5 años; desarrolló el don de calmar los «problemas con la gente» antes de que surjan. Darryl lo nombró jefe de recursos humanos de toda la organización.",
  ),
  tm_professional_vari: bf(
    "En su solicitud de «especialista en adquisición de riqueza», Number K escribió la letra K en todos los campos numéricos, pero su talento con las pistolas lo hizo más que apto. Mantiene en privado los detalles de su vida: ningún colega le ha visto la cara, lo que lo convierte en uno de los jefes de atracos más temidos de Los Profesionales.",
  ),
  tm_professional_varj: bf(
    "Lo bastante pequeña para esconderse a plena vista y lo bastante ruidosa para asustar a los enemigos más grandes, Getaway Sally es la primera opción de Los Profesionales para proyectos de adquisición de riqueza en espacios reducidos. Tejedora de caos controlado, tiene la capacidad de improvisación para dar la vuelta a cualquier atraco con rehenes.",
  ),
  // Operation Riptide
  ctm_diver_varianta: rt(
    "Con un reflejo de buceo de mamífero excepcional, la comandante Fernandez puede ralentizar su ritmo cardíaco hasta niveles indetectables y moverse entre oscuridad, hielo y sistemas de defensa submarinos. Su apodo, «Goggles» (gafas), viene de una bala que habría dado en su ojo izquierdo de no ser porque «Wet Sox» le recordó llevar el equipo completo. Es una de las dos buceadoras de combate de élite de los SEAL a las que se ha concedido la Cruz de la Armada.",
  ),
  ctm_diver_variantb: rt(
    "Primero en cubierta y último en abandonarla, el comandante Frank Baroud es SEAL de tercera generación y el segundo buceador de combate en recibir la Cruz de la Armada (la primera fue «Goggles»). Es el hombre para los conflictos submarinos y terrestres más complicados, como cuando desactivó varios explosivos en una red de cuevas inundadas bajo una embajada estadounidense.",
  ),
  ctm_diver_variantc: rt(
    "El teniente Krikey es una elección ideal para operaciones de combate en la jungla y en humedales. Su pericia con reptiles salvajes, grandes y pequeños, ha salvado a su equipo en más de una ocasión.",
  ),
  ctm_gendarmerie_varianta: rt(
    "Los sanitarios de la Gendarmería Nacional tienen fama de salvar vidas con lo que haya a mano: desde desfibriladores improvisados hasta medicina de selva y fuego de cobertura preciso. Su lema es que es mejor prevenir que curar.",
  ),
  ctm_gendarmerie_variantb: rt(
    "Jefe de las operaciones de combate químico y biológico en zonas pobladas, el capitán Chem-Haz es clave en la organización. Se le celebra por dirigir el rescate de todos los civiles de un aeropuerto durante el famoso ataque con sarín de 1997 y es el ejemplo de preparación y serenidad.",
  ),
  ctm_gendarmerie_variantc: rt(
    "De una antigua familia aristocrática, Rouchard se alistó en la Gendarmería en cuanto pudo para evitar un internado suizo para señoritas. Impresionó a sus superiores en estrategia ofensiva y negociación con rehenes, pero sobre todo en combate con arma blanca; hoy se la conoce como «Le Couteau» (el cuchillo).",
  ),
  ctm_gendarmerie_variantd: rt(
    "Los aspirantes de la Gendarmería son cadetes de policía militar muy entrenados que ayudan en operaciones de combate rurales. Decir que están ansiosos de acción es quedarse corto.",
  ),
  ctm_gendarmerie_variante: rt(
    "Oficial muy condecorado de la Gendarmería, Beltram recibió la Legión de Honor por cambiarse por un rehén y frustrar actividad terrorista en más de una ocasión. Es un héroe, un padre soltero y un apasionado del pain au chocolat a cualquier hora.",
  ),
  ctm_sas_variantg: rt(
    "Los oficiales del SAS, muy reservados y letales, pasan años perfeccionando la infiltración, el rescate de rehenes y misiones «censuradas» que no son aptas para el público. Su lema es «Quien se atreve, gana».",
  ),
  ctm_swat_variantk: rt(
    "Nadie disfruta como Farlow de unas operaciones de combate que piden protector solar, repelente de mosquitos y fusiles M4A4.",
  ),
  tm_jungle_raider_varianta: rt(
    "Un caluroso día de verano en unas islas del Caribe, Solman, que descansaba en un viaje de vacaciones caro, fue secuestrado por la tristemente célebre Guerrilla Warfare (GW). Al oír cómo repartían el dinero del rescate, negoció su propia liberación a cambio de entregar a tres rehenes más en 24 horas, y lo hizo con dinero, encanto y una labia digna de los peores líderes de sectas.",
  ),
  tm_jungle_raider_variantb: rt(
    "El excapitán de los SEAL Crasswater fue capturado por la Guerrilla Warfare en Oriente Medio en los años noventa. Tras un rescate fallido del ST6 y un encubrimiento militar, la Armada lo declaró muerto. Durante su cautiverio, su patriotismo se convirtió en odio hacia todo lo estadounidense y, con un fuerte síndrome de Estocolmo, se unió a los Trappers de la GW.",
  ),
  tm_jungle_raider_variantb2: rt(
    "El excapitán de los SEAL Crasswater fue capturado por la Guerrilla Warfare en Oriente Medio en los años noventa. Tras un rescate fallido del ST6 y un encubrimiento militar, la Armada lo declaró muerto. Durante su cautiverio, su patriotismo se convirtió en odio hacia todo lo estadounidense y, con un fuerte síndrome de Estocolmo, se unió a los Trappers de la GW.",
  ),
  tm_jungle_raider_variantc: rt(
    "Campeón de boxeo de los pesos pesados caído en desgracia, Arno el Crecido fue descubierto por los Trappers de la GW viviendo en una cueva. Con los años se había vuelto un experto superviviente y cazador de caza mayor, capaz de vivir de la tierra con un pedernal y un cuchillo de caza afilado.",
  ),
  tm_jungle_raider_variantd: rt(
    "El coronel Mangos Dabisi se formó y ascendió en el ejército ugandés y terminó su carrera con una rara expulsión deshonrosa por intimidar a sus subordinados para que le pagaran «dinero para dormir bien». Su estatura imponente y su pericia militar lo hicieron una adquisición atractiva para la Guerrilla Warfare.",
  ),
  tm_jungle_raider_variante: rt(
    "Rebelde notoria e improvisadora brillante, Vypa es una de doce hermanas nacidas en la pobreza y abandonadas a su suerte a los siete años. Sus ataques en solitario contra la dictadura militar de su país fueron tan frecuentes que el ejército creyó que eran obra de un equipo. Una vez confundió un campo de entrenamiento remoto de la GW con un puesto del gobierno.",
  ),
  tm_jungle_raider_variantf: rt(
    "Los Trappers Aggressors, expertos y astutos, capturan y retienen turistas como rehenes con una eficacia despiadada. Como especialistas en tácticas de guerrilla en humedales y selva, cualquier misión de rescate contra ellos está condenada al fracaso. La promesa de aire acondicionado y té helado funciona siempre.",
  ),
  tm_jungle_raider_variantf2: rt(
    "Agudos, sigilosos y la pesadilla de las unidades militares organizadas, los Trappers rara vez se ven antes de sentirlos.",
  ),
  tm_professional_varf5: rt(
    "Antes de liderar la banda de atracos Los Profesionales, Sir Bloody Darryl se llamaba simplemente Bloody Darryl. Sigue siendo el psicópata simpático del barrio en todos los sentidos y, según los propios australianos, no es realmente australiano.",
  ),
};
