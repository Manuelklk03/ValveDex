# Changelog

Este archivo recoge cambios relevantes completados. Las tareas futuras se encuentran en el [roadmap](docs/roadmap.md).

Seguimos la organizaciÃ³n de [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), con apartados como AÃ±adido, Cambiado y Corregido cuando tengan contenido.

## Sin publicar

## [1.2.0] — 2027-01-01

### Añadido

- Animaciones «En acción» de personajes (reposo, correr, atacar y burlas), cosméticos y burlas de Team Fortress 2, efectos inusuales, pinturas de guerra y desgaste.
- Skins, llaveros y pegatinas de Counter-Strike 2, cuchillos con skins y guantes con brazos de operador.
- 40 armas desbloqueables de Team Fortress 2, Gunslinger en 3D y filtro por clase en armas y cosméticos.
- Fotos de niveles y cámaras, capturas grandes de los mapas de Team Fortress 2, armas en la mano y capturas de personajes en Half-Life 2.
- Descripción de más de 600 niveles de Half-Life, Portal, Left 4 Dead y Counter-Strike.
- Trasfondo de los personajes de Team Fortress con imágenes de los cómics, en su propio apartado.

### Cambiado

- Fichas de armas y guantes como banco de trabajo a todo el ancho; portada e interiores ajustados a móvil.

### Corregido

- Poses y carreras de Left 4 Dead y de los robots de Team Fortress 2, armas mal sujetas, cargadores flotando y cristal de la pistola de jeringas.

## [1.1.0] — 2026-12-29

### Añadido

- Inspección en primera persona de las armas de Counter-Strike y Team Fortress 2, con skins, mangas por bando y variantes australium, matabots y festivizadas.
- Apartado de guantes en Global Offensive, con siete modelos puestos y trece mangas.
- Selector de campaña y cooperativo en los mapas de Portal 2, e intro propia de Valve.
- Ayuda de controles en los visores 3D, con texto para ratón y para táctil.
- README con capturas.

### Cambiado

- Entradas a cada sala de la portada; los juegos se abren por su carátula, a 600 × 900, y la lista de universos desde los cajones del archivero.
- StatTrak, llaveros y etiquetas colocados con los huesos de cada arma; visor 3D con zoom, desplazamiento y reinicio.
- Toda la web ajustada de 320 px a 2560 px, móvil apaisado incluido.

### Corregido

- Cada ficha enseña solo capturas y escenas del juego que se está viendo.
- La manga Phoenix era la del Phoenix blindado; poses de zombis, del Médico y del Backburner.
- Página 404 propia en los dos idiomas.

## [1.0.0] — 2026-12-29

### Añadido

- Web en español e inglés, con pantalla de idioma e intro de Valve en la primera visita.
- Música por universo y por juego, y botón para silenciarla.
- Armas de CS:GO y Counter-Strike 2 en 3D con skins, StatTrak, llaveros, pegatinas y etiqueta de nombre; ficha de guantes.
- Página para colaborar y dibujos de cabecera que se turnan.

### Cambiado

- Imágenes grandes de los mapas, entrada propia a Steam y cursor animado con el símbolo de cada saga.
- Glifos propios por saga y apartado, archivero más fácil de usar y equipo «Robots» en Team Fortress.

## [0.9.0] — 2026-12-24

### Cambiado

- Los iconos de línea pesan casi la mitad.
- El color de equipo elegido en la ficha de un mercenario se aplica también a las tarjetas relacionadas.
- La ficha de persona de Valve muestra retrato, área, hitos con texto, fichas en tarjetas y paso entre personas.
- El hardware de Valve usa las imágenes oficiales de la tienda de Steam.
- Las épocas de Steam son ventanas del cliente con la lista de hechos y la ficha del elegido.
- Historia de Valve: regla de años con un nodo por hito; la ficha se abre al pasar el ratón o con las flechas.
- Portada: el mapa de universos se sustituye por un archivero con un cajón por saga; se retiran las escenas 3D y sus modelos.
- Team Fortress: el apartado «Clases» desaparece; cada equipo tiene su página con sus clases en sus colores, y la ficha de un mercenario cambia entre RED y BLU.
- Corregidos: pistola de portales al revés, ángulos de las armas de Team Fortress 2, ojos negros de sus mercenarios y alturas de las tarjetas de `/explorar`.
- Los 56 operadores de Counter-Strike 2 tienen la imagen de inventario del juego. Siguen siendo solo de Counter-Strike 2: Global Offensive conserva sus bandos y unidades de siempre.
- Los 56 operadores de Counter-Strike 2 tienen la descripción del juego (resumida y traducida) y su colección.
- Half-Life: Alyx gana notas de desarrollo y dos fichas (reparto de voces y reescritura de la historia), y la historia de Valve muestra fotos de época de sus oficinas en 2010 y 2016.

## [0.8.0] — 2026-12-22

### Cambiado

- Apartado «Modos» de Left 4 Dead y Left 4 Dead 2 con seis fichas (Campaña, Versus, Supervivencia, Scavenge, Realismo y Mutaciones) y personajes neutrales (Saxton Hale, la Administradora y Miss Pauling) en su propio grupo de Team Fortress 2.
- Apartados propios por juego (`src/data/game-section-layouts.ts`): Team Fortress con Equipos, Clases, Modos y Enemigos (solo robots y jefes; los mercenarios ya no son enemigos), Counter-Strike con Bandos, Unidades (Operadores en CS2) y Modos, y Left 4 Dead con Supervivientes, Infectados, Campañas y Modos. Los apartados nuevos «Modos» y «Equipos» aún no tienen fichas.
- Salas del hub sin imagen ni modelo (Counter-Strike y los apartados vacíos de Team Fortress 2) muestran el dibujo de línea del juego teñido con el color de la sala, y cada sala elige una pieza distinta (el Engineer en «Enemigos» en vez de repetir al Demoman).
- `/explorar` con buscador y filtros por categoría y universo, resultados con miniatura y estado en la URL (`?q=`, `?categoria=`, `?universo=`); sin filtros se ven las filas por categoría de siempre.
- Steam con filtro por función (tienda, comunidad, cliente y servicios, streaming y hardware) sobre las tres épocas; las épocas sin hechos del tipo elegido se ocultan.
- Historia de Valve con color por tipo de hito (juego, Steam, hardware, empresa; los juegos de una saga toman su acento) y filtro por tipo.
- Gente de Valve como pared de credenciales: retrato o silueta con iniciales, área y código de registro, con filtro por área (dirección, guion, diseño, sonido, programación).
- Hardware de Valve con carril cronológico y acento de color por tipo de dispositivo (controlador, transmisión, PC, realidad virtual, portátil).
- Cuatro modos de Team Fortress 2 (Puntos de control, Rey de la colina, Carga y Arena) con más detalle.
- La historia de Valve suma cinco hitos de Steam y el hardware, cuatro fotos con licencia libre.
- Las clases, edificios y 8 armas de Team Fortress Classic tienen render propio (las armas, también modelo 3D).
- Los lores de Team Fortress Classic y 2, Left 4 Dead y 2 se amplían con fuentes de Wikipedia, y Sven Co-op y Half-Life para Dreamcast reciben el suyo.
- Glifos de línea por apartado en las salas del hub (lote 2 de assets, hecho con Codex): ya no se repite la silueta del juego en Lore, Curiosidades y Easter eggs.
- Figuras de pie y emblemas en los dossiers y planos de mapa en las salas de los juegos sin captura (lote 3 de assets, hecho con Codex).
- Brief de assets del lote 3 para Codex (`docs/assets-brief-3.md`): figuras de dossier y planos de mapa sin captura.
- /explorar: las tarjetas de ficha muestran miniatura, dos datos y los juegos en los que sale.
- Historia de Valve: los hitos que son el lanzamiento de un juego muestran su portada, que enlaza a su hub.
- Hardware de Valve: las tarjetas y fichas de dispositivo pueden llevar foto con crédito y licencia (primero el Steam Deck).
- Hardware de Valve: la tarjeta entera enlaza a la ficha del dispositivo y el carril cronológico se ve más.
- El hub de cada juego ya no tiene selector de equipo: RED/BLU (T/CT en Counter-Strike) se eligen dentro de cada apartado. GRAY no se elige y sus robots y su líder salen para todos.
- Valve: cada hito de la historia enlaza con las páginas de dispositivo y de persona que nombra.
- Valve: cada dispositivo de hardware tiene su página (`/valve/hardware/<dispositivo>`) y las fichas de persona muestran los hitos de la historia que las nombran y las fichas donde figuran como diseñadoras o actores de voz.
- Universos: cada etapa (GoldSrc, Source y Source 2) muestra una nota «El motor» con su fuente, y esas fuentes salen en créditos.
- En la lista de `/universos` el logotipo de cada saga hace de título (sin repetir el nombre en texto), el de Portal pierde su fondo blanco y el de Counter-Strike se ve más grande.
- Los juegos de la lista de `/universos` muestran su portada de la tienda de Steam (acreditada en `/creditos`) en lugar de una captura de ficha, las categorías de cada saga enlazan a `/explorar` ya filtrada y la lista se queda solo en vista de franjas (sin selector ni modo tarjetas); el interior de cada universo muestra una estantería de portadas por etapa y abre el dossier del juego elegido, con las etapas numeradas como capítulos y enlaces entre ellas.
- La lista de `/universos` es un índice de archivo: título «Universos de Valve», índice de sagas, riel propio por saga y año en trazo en los juegos sin imagen (antes repetían el logotipo de la saga).
- Las salas del hub sin imagen usan un glifo de línea por apartado (brief en docs/assets-brief-2.md) en lugar de repetir la silueta del juego; cada sala lo recoge cuando existe su archivo.
- Las tarjetas de las listas de apartado enseñan hasta tres datos, más resumen y «Abrir ficha», y las fichas sin imagen llevan una placa con sus iniciales en lugar de un hueco vacío.
- La ficha de un arma, personaje, enemigo o mapa es un expediente: sin pestañas encima del visor, con un índice lateral y todas las secciones a la vista, y con barras para el daño y la salud por dificultad.
- Las composiciones propias de apartado (registro de incidentes de Half-Life 1 y panel de cámaras de Portal) se eligen en un registro (`src/data/section-presentations.ts`) en vez de comparar el juego a mano, y `docs/identity-bible.md` recoge la identidad de cada saga.
- Muestra de diseño final: los mapas de Half-Life 1 son un registro de incidentes por capítulos y los de Portal, un panel de cámaras de Aperture Science.
- Corregido: las migas de pan, «Volver al mapa» y los enlaces del texto de la cabecera de mundo (hub del juego, fichas y lore) no se podían pulsar porque la cabecera dejaba pasar el clic a una capa que no existe ahí.
- Créditos y fuentes ya no se desplaza en horizontal en móvil: las URL largas se parten dentro de su columna.
- El lore de cada juego gana una ficha al margen (año, desarrollo, motor y enlaces a sus otros apartados); en pantallas estrechas pasa debajo del texto.
- Las fichas de modos, equipos, bandos y operadores sin imagen muestran el dibujo de línea de su juego, teñido con el acento, en la tarjeta del apartado y en la ficha (antes quedaba un hueco vacío o «Sin imagen todavía»).
- El selector de equipo solo sale en las páginas de apartado con fichas ligadas a un equipo (personajes y enemigos); deja de verse en el lore, los mapas y las armas.
- Revisión de Codex del contenido de Half-Life: menos spoilers y soluciones de puzles en los resúmenes (Decay, Blast Pit, Power Up, Lambda Core, Trampas de arena), Barney fuera de Episode Two (solo sale en el comentario del desarrollador), y fuente de `skill.cfg` marcada como de la comunidad.
- Deleted Scenes se presenta como campaña de un jugador: misiones, armas y equipo, escuadra y facciones, amenazas, curiosidades y easter eggs, sin bandos ni modos de partida (Condition Zero no cambia).

## [0.7.0] — 2026-12-11

### AÃ±adido

- Modos y equipos de Team Fortress Classic: Capturar la bandera, Control territorial, Escolta, RED y BLU (fuente: Wikipedia).
- Operadores de Counter-Strike 2: 56 fichas de agente (nombre, facción y bando leídos de los archivos del juego), con el selector de bando y sin imágenes todavía.
- Comprobación «Tamaño de la PR» en el CI (.github/workflows/pr-size.yml): una PR no puede pasar de 2.000 líneas de código, sin contar pruebas, STATUS.md, CHANGELOG.md, package-lock.json ni binarios; la etiqueta pr-grande la salta.
- Cabeceras de apartado propias en Team Fortress (Classic y 2), Left 4 Dead (1 y 2) y Counter-Strike (los seis juegos): voz, rótulos y material por juego.
- Las fichas de los juegos de Half-Life heredan la voz de su apartado: una placa con el rótulo de la sala («Credenciales», «Alijo»…) sobre el visor y un marco con el filo propio de cada juego.
- Cabeceras de apartado propias por juego en Half-Life y Portal: cada juego llama a sus salas a su manera (Anexo, Puesto, Sector, Galería…), pone su franja de suelo y su material (terminal, lona, cámara de seguridad, papel de cálculo, hormigón, topografía, interfaz de realidad virtual, ruinas). Portal 2 pasa a cabecera oscura.
- Los continentes del mapa de universos tienen detalle propio (grietas en Half-Life, losas en Portal, estratos en Team Fortress, arbolado en Left 4 Dead y dunas en Counter-Strike) y curvas de nivel de carta topogrÃ¡fica.
- Wheatley tiene ojo (el modelo del juego no lo trae): se apaga mientras duerme y, al notar a Chell, la pupila la sigue mientras le habla; el ojo queda de frente a Chell (antes se veía de lado).
- Las migas del hub, los apartados y las fichas suman «← Volver al mapa» (`Breadcrumb` con `mapHref`), que lleva la cámara a la zona de esa saga.
- Dossieres de Half-Life en escritorio: las siete puertas son más altas, la que se señala se abre a lo ancho (con la descripción y las primeras fichas sobre su foto) y las demás se apartan; la foto se oscurece solo donde va el rótulo.
- Dossieres de Half-Life en escritorio: sin marco de carpeta. Cada uno es una franja a todo el ancho de la etapa (sin esquinas, sombra ni pestaña) con el contenido y el protagonista en la misma columna de siempre.
- Modelos de Counter-Strike 2 y Global Offensive para las escenas del mapa: `scripts/cs2-vmdl-to-glb.mjs` convierte los `.vmdl_c` de Source 2 con `@gmvjs/source2` (dependencia de desarrollo) y el mod `csgo` de `source-mdl-to-glb.mjs` lee la carpeta `csgo legacy`. `bake-scene-models.mjs cs2|csgo` hornea 4 agentes y 5-6 armas de cada juego en `public/models/scenes/`. Los agentes de CS2 llevan además los clips del juego (apuntar, correr, disparar y tres muertes) con el arma pegada al hueso `wpn`, y `valve-scene-cs2.ts` añade a la zona de Counter-Strike las dos escenas de «los CT frenan la entrada» y «los T se imponen» para Counter-Strike 2 (la lógica común sale de `valve-scene-csg.ts`). Los agentes de Global Offensive también se animan: `source-mdl-to-glb.mjs` toma los clips de `animset_ct` y `animset_t` (apuntar, correr con la base de `move`, disparar) y gana la sintaxis `Desde>Hasta` para cruzar de una pose a otra, porque el juego no anima la muerte (usa muñecos de trapo). `valve-scene-csgo.ts` añade sus dos escenas a la zona de Counter-Strike.
- El botón «Ver el mapa de universos» de `/universos` abre el mapa entero (`/?universo=mapa`) y no centra Half-Life.
- Counter-Strike 1.6, Condition Zero y Deleted Scenes tienen sus propias escenas en la mesa: dos rondas por juego (los CT frenan la entrada y los T se imponen) con los modelos y animaciones originales de GoldSrc, cada una sobre el mapa de su juego. Condition Zero usa sus modelos mÃ¡s detallados; Deleted Scenes reutiliza los de 1.6.
- Half-Life tiene cuatro escenas mÃ¡s de la Ã©poca de los episodios: Alyx y Dog resisten a tres soldados del Combine en la Ciudadela, Dog arrasa a cuatro lanzÃ¡ndoles escombros, y en White Forest las hormigas leÃ³n frenan a dos Hunters (y los Hunters acaban con tres hormigas leÃ³n). Tres modelos nuevos horneados con sus animaciones: Dog, Hunter y hormiga leÃ³n.
- La mesa del mapa de universos es una carta nÃ¡utica con marco de latÃ³n, escala de coordenadas, rosa de los vientos y rÃ³tulo; las rutas entre continentes salen de la costa con un puerto en cada extremo, y los escenarios de cada universo se funden con su continente en lugar de verse como una placa rectangular.

- La parada de Universos es una mesa rectangular alejada del pasillo, con un mapa 3D en relieve, una zona separada por universo (terreno, decorado y escena propios), caminos entre ellas y parcelas libres para universos futuros. Un selector lleva la cÃ¡mara en zoom a cada zona y su botÃ³n entra al universo.
- Escenas guionizadas en cada zona con modelos 3D reales. Left 4 Dead ya la tiene: los cuatro supervivientes de la primera y de la segunda parte, espalda con espalda, disparan con su animaciÃ³n, recargan y se enfrentan a una horda con sus infectados especiales.
- Decodificador de animaciones de modelos de Source (`scripts/lib/mdl-anim.mjs`) y script de horneado (`scripts/bake-scene-models.mjs`): los clips (correr, caer, apuntar, disparar y recargar) se guardan como objetivos de morfado y el arma sigue a la mano.
- Counter-Strike tiene escenas en la mesa-mapa: rondas en Dust con CT y T de Counter-Strike: Source, bomba plantada que se desactiva o explota con el rÃ³tulo del bando ganador, y muertes como muÃ±ecos. Las escenas de cada universo salen ahora en orden aleatorio.
- Portal tiene dos escenas: la cÃ¡mara de pruebas, con portales naranja y azul, una torreta y Chell huyendo por ellos, y las ruinas de Aperture, donde Chell se encuentra con Wheatley. El motor de escenas dibuja portales, globos de diÃ¡logo y proyectiles de color.
- Team Fortress tiene seis escenas: cuatro de Team Fortress Classic con los modelos originales de GoldSrc (defensa de 2Fort, asalto en Dustbowl y dos de la torreta del ingeniero) y dos de Team Fortress 2. Nuevo convertidor de modelos animados de GoldSrc (`scripts/goldsrc-anim-to-glb.mjs`) y mÃ³dulo comÃºn de combatientes (`valve-skirmish.ts`).
- Half-Life tiene cuatro escenas: la HECU contra vortigaunts y alien grunts (Half-Life) y la Resistencia contra el Combine (Half-Life 2), con modelos y animaciones originales. Los NPC de Source caen como muÃ±ecos.
- Los apartados de Half-Life 2 con fichas (mapas, armas, personajes, enemigos, curiosidades y easter eggs) tienen cada uno su cabecera: planos con fotos clavadas, armero con las armas colgadas de un raíl, expedientes con credenciales y especímenes con retículas de captura. Usan las imágenes reales de las fichas (SectionBanner) y ya no repiten el arte del hub.
- En el hub de Half-Life 2, cada sala de apartado muestra su pieza en 3D (la primera ficha con modelo) y la hace girar al pasar el ratón o enfocarla con el teclado, en lugar del render plano (RoomModel). Un solo lienzo WebGL por sala y solo al activarla.
- La lista de /universos pasa a franjas detalladas: cada saga con su captura de fondo, cifras reales (juegos, fichas y años), la composición de su catálogo (mapas, armas, personajes y enemigos) y una línea de tiempo con cada juego, su imagen y su número de fichas. Un conmutador cambia a la vista de tarjetas, con las mismas cifras y los juegos como lista compacta. Cada saga muestra su logotipo oficial (el del mapa) en lugar del emblema dibujado, también como relleno de los juegos sin imagen.
- Las cabeceras propias por apartado (planos, armero, expedientes y especímenes) pasan de Half-Life 2 a los ocho juegos del universo Half-Life. En Portal y Portal 2 la cabecera es clara, con paneles blancos de Aperture, el naranja o el azul del juego y rótulos propios (Cámaras, Equipo, Sujetos, Seguridad).
- Counter-Strike pasa a ser un mundo: hub, apartados y fichas con cabecera de dossier, salas y piezas, y una identidad propia en cada uno de sus seis juegos (acento, suelo y luz distintos: tablones de Dust en 1.6, camuflaje en Condition Zero, cinta de archivo en Deleted Scenes, acero en Source, CT contra T en Global Offensive y cristal frío en CS2). Cada juego entra con su propia animación (arena, camuflaje, monitor, placa de acero, puertas CT/T y mirilla).
- Registro de temas multinivel (src/data/themes.ts y
  esolveTheme): universo, juego y apartado resuelven su identidad en un solo sitio. Los colores de cada juego, la luz y el suelo de los mundos, el tono de las salas y de la cabecera de apartado salen de él en lugar de repartirse entre CSS y condiciones en las páginas. Sin cambios visibles; documentado en docs/DESIGN_SYSTEM.md.
- La cabecera de la ficha es más baja y no tapa el texto: el título se contiene en su columna y se reduce, las migas largas se parten en lugar de pasar bajo el visor y los datos clave (registro, ranura, afiliación, voz) salen desde el principio.
- El visor de cada ficha de un mundo de Half-Life lleva un marco según su categoría: vitrina con regla graduada para las armas, credencial con cinta para los personajes, retícula de captura para los enemigos, papel milimetrado para los mapas y cinta adhesiva para curiosidades y easter eggs. Una ficha sin imagen que no es un personaje muestra «Sin imagen todavía» en lugar del icono de Gordon.

### Cambiado

- /universos pasa de ser un viaje 3D a una lista de sagas con enlace al mapa de la portada.
- La mesa de universos ya no monta escenas ni descarga modelos 3D hasta que se selecciona una zona: con el mapa quieto se piden 1 modelo y 0 MB en vez de 82 modelos y 95 MB, y la memoria de JavaScript baja de unos 300 MB a unos 90 MB. Cada zona carga solo sus modelos al entrar, y la escena empieza a contar cuando sus modelos ya estÃ¡n cargados.
- Los modelos de las escenas se comprimen con meshopt (`scripts/lib/meshopt-glb.mjs`, nueva dependencia de desarrollo `meshoptimizer`): de 105 a 57 MB. El horneador los comprime al terminar y `scripts/compress-scene-models.mjs` comprime los ya horneados.
- El mapa de universos es un atlas: cada universo es un continente con costa irregular, playa y mar, y los universos futuros son islas pequeÃ±as. Con un universo elegido, las flechas izquierda y derecha saltan al vecino, Escape vuelve al mapa entero y la URL recuerda el universo (`?universo=`). Mientras bajan los modelos de una escena, la zona muestra Â«Cargandoâ€¦Â».
- La parada del mapa se titula Â«Universos de ValveÂ».
- El scroll de la portada pesa mucho menos: el mapa solo se dibuja cuando la cÃ¡mara llega a Ã©l (la parada de Steam pasa de 202 mil a 6 mil triÃ¡ngulos por fotograma), el terreno y las maquetas en relieve tienen menos triÃ¡ngulos, la textura del mapa se pinta en trozos sin bloquear la pÃ¡gina y la resoluciÃ³n baja sola si los fotogramas caen.
- La pared de la portada tiene chapas con juntas, soldaduras, remaches con chorreones de Ã³xido y rayones; las tuberÃ­as, fibra de metal, soldaduras y Ã³xido; y las roturas son chapa desgarrada con la boca hueca, brillo de calor y hollÃ­n en la pared. La vÃ¡lvula principal tiene cinco radios y pintura roja desgastada.
- Las transiciones entre las secciones 3D no se detienen a recompilar: un grupo fijo de luces sustituye a las luces de cada parada y las paradas se montan con tiempo, ocultas y con sus shaders compilados en segundo plano (enlaces de shaders durante un recorrido: de 61 a 15). El vapor es una sola malla instanciada en lugar de ~50 sprites.

## [0.6.0] â€” 2026-11-23

### AÃ±adido

- La portada es un recorrido 3D del mundo de Valve: pared con tuberÃ­as y vÃ¡lvula, esquina y pasillo con cinco paradas (Historia, Personal, Hardware, Steam y Universos), intro opcional y cabecera y pie que se mezclan con la paleta de cada pÃ¡gina.
- Historia: pergamino que se escribe solo, menciones enlazadas a sagas, personas y hardware, engranajes que encajan y dispositivos modelados (disquete, CRT, Steam Deck, Steam Machine y cascos VR).
- Personal: tablero de corcho con expedientes enlazados a cada persona, polaroids, notas y retablo en relieve.
- Steam por Ã©pocas con maqueta del cliente de cada una, aÃ±o y cÃ¡psulas orbitando.
- Universos: mesa-mapa con un territorio por saga, maquetas en relieve de mapas que rotan, combates en miniatura con modelos 3D reales, fichas de juego con su icono de lÃ­nea y cÃ¡mara que se acerca al territorio bajo el cursor.

### Corregido

- Las migas de pan ya no se parten en las cabeceras con columna estrecha (la barra quedaba al final de lÃ­nea): miden lo que miden sus pasos y solo saltan de lÃ­nea en pantallas pequeÃ±as.
- Las migas de pan ya no empiezan una lÃ­nea con la barra separadora, las de Hardware y Steam cuelgan de Valve y la pistola de portales del dossier y de la tarjeta de Portal ya no sale al revÃ©s.

### Seguridad

- Next.js sube de 16.4.2 a 16.4.6, que corrige los avisos de seguridad publicados para 16.0.0â€“16.4.4 (cachÃ©s de `use cache`, optimizaciÃ³n de imÃ¡genes y respuestas reenviadas en despliegues propios).

### AÃ±adido

- Parada Personal del mundo de Valve: un retablo dorado con Â«el rey de SteamÂ» (Gabe Newell) que flota en 3D, se mece y se inclina hacia el cursor, ante una pared industrial con vapor; a su alrededor, los expedientes del personal (cabecera con nÃºmero de registro, retrato o silueta, nombre, cargo, cÃ³digo de barras, firma y sello Â«CONFIDENCIALÂ», con la foto libre de quien la tiene) unidos al retablo con hilo rojo. El retablo es el recorte (sin cielo ni marco, con transparencia) de la imagen aportada, public/images/people/lord-gaben-body.webp, flotando sobre la pared; si falta se prueba lord-gaben.(webp, jpg o png); sin ella se usa un dibujo propio de respaldo con halo, corona, gafas, barba, capa y el logotipo de Steam en el pecho. Pulsar el retablo entra a la sala.
- Parada Historia: unas gafas VR (estilo Valve Index) flotan arriba a la derecha del pergamino, para que no quede vacÃ­o junto a las tarjetas de saga.
- La parada Personal cuelga los expedientes de un tablero con marco, y Gabe tiene relieve suave, respiraciÃ³n y una luz que le da vueltas.
- Parada Universos: cada saga es un mundo sobre un suelo negro con cuadrÃ­cula: su emblema flota con un elemento de su temÃ¡tica (anillos de portal, equipos RED y BLU, garras de infectado, mira o anillo de seguridad), sus juegos giran alrededor como placas con el aÃ±o y todo reacciona al cursor; pulsar una saga abre su universo con su entrada animada.
- Parada Steam: tres iconos, uno por Ã©poca (placa oliva de 2003, disco azul noche de 2010 y disco azul vivo de 2022), que se turnan al frente solos o al pulsarlos; el panel del fondo, las luces y una tarjeta con la tipografÃ­a de cada Ã©poca cambian con ellos.
- Los dispositivos de la parada Hardware se rehacen segÃºn las fotos oficiales: Steam Machine (cubo con tira de puertos y franja cian), Steam Deck con empuÃ±aduras y paneles tÃ¡ctiles, el Steam Controller nuevo y las gafas VR con sus dos mandos.
- Parada Hardware: el logo de Valve gira en el centro bajo una lluvia de billetes y a su alrededor flotan en 3D unas gafas VR, una Steam Machine, una Steam Deck y un mando; se acercan y se encienden con el cursor.
- El tablero de Personal suma polaroids, notas, un recorte de prensa y un mapa de la sede; todo cae al entrar, se levanta al acercar el cursor y los contratos y polaroids abren la ficha. Los engranajes de Historia engranan diente con hueco.
- Parada Historia del mundo de Valve: un pergamino 3D que se escribe solo con los hitos de la empresa (aÃ±o en rojo, cursor y desplazamiento al llenarse) y, flotando a su alrededor, lo que la construyÃ³ con modelos propios basados en referencias reales: el logotipo de Steam (trazado vectorial del icono), la lambda de Half-Life, un disquete de 3,5 pulgadas de 90 Ã— 94 mm con obturador, etiqueta y esquina cortada, un monitor de tubo con cristal abombado y terminal verde, dos engranajes dentados que engranan, la vÃ¡lvula de Valve y la palanca real de Half-Life. Al escribirse, cada nombre que se menciona (sagas, personas, hardware y Steam) saca una tarjeta flotante que enlaza a su pÃ¡gina. Con movimiento reducido el pergamino ya sale escrito.
- Cabecera y pie integrados con cada pÃ¡gina: heredan la paleta de la saga o del juego (con transiciÃ³n suave al navegar y ya en el primer pintado de los universos) y se funden hacia el contenido con un degradado en lugar de un borde duro. La cabecera es fija: se vuelve cristal al bajar, se esconde al bajar y vuelve al subir (no se esconde con un menÃº abierto, con el foco dentro ni con movimiento reducido), tiene una lÃ­nea de progreso del color de la saga y la vÃ¡lvula del logo gira con lo recorrido. El pie gana un botÃ³n Â«Volver arribaÂ» y una lÃ­nea de acento. Las anclas dejan sitio a la cabecera.
- La portada sigue el plan del viaje por el mundo de Valve (docs/world-journey-plan.md): empieza en una pared industrial con tuberÃ­as atornilladas, una rotura que suelta vapor, un reloj medidor y la vÃ¡lvula roja saliendo de Ã©l; la pared gira en una esquina a la izquierda y la cÃ¡mara dobla la esquina para entrar a un pasillo con tuberÃ­as, lÃ¡mparas, franjas de peligro y vapor por el que avanza el mundo. Â«Entrar al mundoÂ» (o pulsar la vÃ¡lvula) reproduce la intro de Valve a pantalla completa, con salto y sonido, solo la primera vez de cada sesiÃ³n; si el vÃ­deo no existe, se entra directamente. Las salas pasan al orden Historia, Gente, Hardware y Steam.
- La portada es solo el mundo: se recorre con el scroll y la pÃ¡gina termina con Ã©l (sin contenido debajo ni pie de pÃ¡gina); las secciones antiguas de la portada (cifras, juegos, historia y Steam) se retiran porque pasarÃ¡n a ser paradas del viaje.
- Pared y pasillo de Valve: el reloj medidor es ahora un manÃ³metro independiente, montado en un ramal junto a la vÃ¡lvula; el vapor sale en nubes con volumen y en chorros a presiÃ³n por tuberÃ­as partidas y bocas reventadas con el borde desgarrado, en la pared y a lo largo del pasillo.
- Skeletons: componente Skeleton, esqueleto global de pÃ¡gina mientras carga (pp/loading.tsx) y esqueleto del escenario 3D mientras llega Three.js.
- La portada es la entrada del espacio de ValveDex: una estaciÃ³n de Valve en 3D a pantalla completa que se recorre con el scroll. Una rueda de acero rojo delante de Black Mesa abre el viaje; siguen las cuatro salas (Historia como tuberÃ­a con un anillo por hito, Steam como nÃºcleo azul con anillos, Hardware como plano de laboratorio y Gente como pared de credenciales que flotan) y, al fondo, las cinco sagas. Cada sala se puede pulsar o abrir con su botÃ³n y entra con su propia animaciÃ³n; las sagas llevan a su universo. Sin WebGL o con Â«reducir movimientoÂ» el recorrido sigue funcionando sin vuelo.
- `/universos` es un viaje por el espacio en 3D a pantalla completa: un campo de estrellas profundo y un mundo por saga (esfera con su captura, atmÃ³sfera, nebulosa, anillo con una luna por juego y su modelo 3D o emblema) por el que la cÃ¡mara avanza al hacer scroll, con suavizado y paralaje del cursor. El mundo activo se presenta con su nombre, sus juegos y un botÃ³n Â«Entrar al universoÂ»: la cÃ¡mara se lanza hacia el mundo mientras se cierra la entrada animada de su saga (puertas, portal, respawn, refugio o destello), que se abre ya en el destino. Se navega tambiÃ©n con puntos y con las flechas izquierda y derecha; con Â«reducir movimientoÂ» la cÃ¡mara salta de mundo en mundo sin viaje.
- El hub de cada juego de Half-Life continÃºa el mundo del dossier: la cabecera es la misma escena a todo el ancho, con el material del juego, el cartel de techo, el suelo, los detalles y el protagonista, y sus apartados dejan de ser tarjetas para ser salas: franjas a todo el ancho con la foto real de sus fichas, un nÃºmero gigante, los nombres de las primeras fichas y una entrada que usa la animaciÃ³n del juego. Las salas alternan de lado, se encienden al acercarse y aparecen al hacer scroll, y al bajar por la pÃ¡gina la luz del juego se apaga y el fondo se oscurece, del exterior al interior.
- Las pÃ¡ginas de apartado de Half-Life (armas, mapas, personajes, enemigosâ€¦) son un pasillo de piezas: la cabecera es el mundo del juego con el tÃ­tulo del apartado y cada ficha deja de ser una tarjeta; el objeto flota sobre la luz del juego con su sombra en el suelo, los mapas se asoman por un arco como las puertas, y al acercarse la luz se intensifica, la pieza se levanta y el objeto gira en 3D.
- La ficha de un objeto, personaje o mapa de Half-Life es un mundo: la cabecera usa el material del juego desde el que llegas, con el visor 3D grande y arrastrable como protagonista y, debajo, capas que se abren sobre el visor (Datos, Desarrollo, Apariciones, Relacionado y Fuentes, esta con los crÃ©ditos de las imÃ¡genes). Fuera de Half-Life la ficha no cambia.
- La pÃ¡gina de un universo es un recorrido por etapas: una espina de lÃ­nea de tiempo con el aÃ±o de cada etapa que se queda a la vista al bajar, un fundido entre una etapa y la siguiente y partÃ­culas propias de cada Ã©poca (polvo cÃ¡lido en GoldSrc, ceniza frÃ­a en Source y lÃ­neas de escaneo en Source 2). Las etapas sin juegos siguen mostrÃ¡ndose como Â«En preparaciÃ³nÂ».
- La lore de los juegos de Half-Life es un expediente: pÃ¡rrafos numerados como un informe, con la luz del juego, que se desvelan al bajar, y el resto de la historia tras un sello de material clasificado que se abre al pulsarlo.
- Valve tiene portada propia en /valve: cuatro salas (Historia, Steam, Hardware y Gente) con su material y su color, y un Ã­ndice de personas en /valve/personas. El menÃº Valve y el buscador las incluyen.
- La historia de Valve es una lÃ­nea de producciÃ³n vertical: hitos agrupados por dÃ©cada, una tuberÃ­a central que se llena al bajar y estaciones que alternan de lado, sobre fondo industrial.
- `/universos` es un mapa de mundos a pantalla completa, sin tarjetas: cada saga es un universo con su captura en movimiento, su luz y su anillo de Ã³rbita; al acercarse crece, gira su modelo 3D, el fondo toma su color y sus juegos aparecen como lunas, y al entrar se abre un cÃ­rculo de su color.
- El dossier de Portal abre dos portales enlazados con el cursor (el naranja donde lo pones, el azul en el punto opuesto) y Portal y Portal 2 se entran atravesando un portal que se abre desde el centro.
- El hub, los apartados y las fichas de Portal son un mundo: cabecera con el material de Aperture, salas claras de panel blanco con cuadrÃ­cula fina y suelo naranja y azul, piezas y fichas con el visor 3D y las capas. Portal 2 conserva salas oscuras, como su dossier.
- El dossier de Team Fortress 2 es una pantalla de selecciÃ³n de clase: las nueve clases en fila con un interruptor RED y BLU que se recuerda, y la clase elegida se adelanta con el brillo de su equipo. Team Fortress Classic y 2 se entran por las puertas de la sala de reapariciÃ³n, RED a un lado y BLU al otro.
- El hub, los apartados y las fichas de Team Fortress son un mundo: Team Fortress 2 es un cartel de Mann Co. con salas de papel crema, medios tonos y suelo RED contra BLU; Classic conserva sus salas oscuras.
- El dossier de Left 4 Dead es una linterna: un haz de luz verdosa sigue al cursor por el refugio y se apaga al salir, y Left 4 Dead y 2 se entran por la puerta de seguridad del refugio, dos hojas de acero con luz de alarma roja.
- El hub, los apartados y las fichas de Left 4 Dead son un mundo de refugio oscuro: cabecera con cinta de cuarentena en el suelo, salas oscuras con la luz verde del infectado y piezas con visor y capas. La imagen alta de una ficha ya no se sale de la cabecera.

## [0.5.0] â€” 2026-11-16

### AÃ±adido

- Buscador global: Ctrl+K (âŒ˜K en Mac) o el botÃ³n Â«BuscarÂ» de la cabecera abren una paleta que encuentra sagas, juegos, fichas, personas y pÃ¡ginas, sin importar tildes ni mayÃºsculas, y se maneja con flechas e Intro.
- MenÃºs grandes en la cabecera: Â«UniversosÂ», con una columna por saga y sus juegos, y Â«ValveÂ», con la empresa y sus figuras clave.

- La portada tiene una escena de cine: captura de Black Mesa de fondo que se acerca al hacer scroll, la vÃ¡lvula con su resplandor y una fila Â«Entrar por una sagaÂ» con el emblema de cada universo en su color.

### Cambiado

- /universos pasa de ser un viaje 3D a una lista de sagas con enlace al mapa de la portada.
- La secciÃ³n Â«JuegosÂ» de la portada usa los colores de marca de cada saga, tambiÃ©n Portal y Counter-Strike.

- Los dossieres de Team Fortress, Left 4 Dead, Portal y Counter-Strike dejan de ser cartulinas pÃ¡lidas iguales y toman el material de su juego (lona con franjas de equipo, cartel de Mann Co., pared de refugio, panel de Aperture, camuflaje, acero y cristal con marcos de HUD).
- Cada universo tiene un paisaje fijo detrÃ¡s del contenido (Black Mesa, Badlands, ruinas de Left 4 Dead, paneles de Portal y arcos de Dust), dibujado en cÃ³digo.
- El arte de los dossieres se ve mejor: los iconos de lÃ­nea son mÃ¡s opacos, el modelo 3D se precarga al acercarse el dossier (solo con ratÃ³n) y se descarta al alejarse, y los iconos ya no se apagan antes de que el modelo estÃ© cargado.
- La cabecera del dossier reserva una columna al arte, asÃ­ que los tÃ­tulos largos (Opposing Force, Episode Two, Global Offensive) ya no lo pisan.
- Los apartados de Team Fortress, Left 4 Dead, Portal y Counter-Strike usan el color de su saga en vez de los pasillos de Black Mesa; desaparecen el emblema duplicado de Team Fortress y Left 4 Dead y las franjas laterales de Episode Two y Alyx.
- Los dossieres de Half-Life son un pasillo de Black Mesa: cada apartado es una puerta oscura con la foto real de sus fichas (captura o render), en una sola fila en escritorio y en dos columnas en mÃ³vil, con un velo con los nombres de las primeras fichas al pasar el ratÃ³n o enfocar. La escena de fondo se ve mÃ¡s.
- Los dossieres de Half-Life dejan de ser una carpeta de papel y pasan a ser un lugar: la escena del juego llena el dossier, el tÃ­tulo es la placa de un cartel de techo con el color de cada juego (naranja HEV, verde militar, azul, lila, cianâ€¦), un suelo de franjas de peligro separa la cabecera de las puertas y el modelo 3D o el dibujo del juego es el protagonista, siempre visible y a gran escala. Con el puntero cada capa se mueve a distinta velocidad y, al hacer scroll, la cÃ¡mara avanza (la escena se acerca y el protagonista sube mÃ¡s deprisa).
- Al abrir el hub de un juego de Half-Life, dos puertas de ascensor de Black Mesa se cierran sobre la pantalla y se abren ya dentro (no ocurre con Â«reducir movimientoÂ»).
- Cada dossier de Half-Life recupera el material y los detalles de su juego (papel claro con la escena estampada en Half-Life 1, Decay y Episode Two; banda azul en Blue Shift; lona y marcos de la HECU en Opposing Force; cinta de la Resistencia en Half-Life 2; balizas en Episode Two; precinto en Alyx) y sus siete apartados dejan de ser tarjetas: son puertas en arco que se inclinan hacia el fondo del pasillo, se enderezan y avanzan al acercarse y, en mÃ³vil, forman un carrusel con imanes.
- Cada juego de Half-Life tiene su propia entrada animada al pulsar el dossier o una puerta, con una placa con su nombre: ascensor de Black Mesa, persiana de la HECU, compuerta de seguridad, monitor de laboratorio, tajo de la Resistencia, destello del nÃºcleo de la Ciudadela, energÃ­a vortigaunt y barrido de rejilla de realidad virtual.
- El modelo 3D de un dossier se desvanece al quitar el ratÃ³n y el clic en una puerta lleva a su apartado.

## [0.4.0] â€” 2026-11-15

La preparaciÃ³n del 2026-11-11 (rediseÃ±o, Portal y Counter-Strike) y el trabajo posterior (equipos, modelos de Source, ambiente vivo, paleta e iconos por saga) entran en la misma versiÃ³n.

### AÃ±adido

- Cada universo tiene su ambiente vivo: partÃ­culas con profundidad sobre todas sus pÃ¡ginas (chispas y polvo en Half-Life, motas de panel en Portal, ceniza y confeti en Team Fortress, viento con arena en Counter-Strike, ceniza y esporas en Left 4 Dead) que se apartan del puntero, reaccionan al scroll y llevan un halo de luz que sigue al ratÃ³n. En mÃ³vil o con Â«reducir movimientoÂ» se dibuja un solo fotograma quieto.
- Atlas, P-body y el zombi rÃ¡pido ya no salen con los brazos en cruz o en garra: el conversor deduce Â«arribaÂ» de la cabeza y los pies del esqueleto (el robot de Portal 2 no tiene hueso de cabeza) y baja tambiÃ©n los antebrazos que cuelgan doblados hacia delante.
- Los personajes y criaturas de Source (Half-Life 2 y sus episodios, Left 4 Dead, Team Fortress 2, Portal y Counter-Strike: Source) se fotografÃ­an con los ojos pintados con su iris y con los brazos junto al cuerpo en lugar de en T o en A: 59 renders y los modelos de dossier del Heavy, la Witch, el Jockey y el zombine rehechos. El conversor lee el globo ocular del modelo y baja los brazos de cualquier esqueleto con la opciÃ³n Â«autoÂ».
- Una ficha abierta desde un juego o un apartado concretos recuerda ese origen en las migas y en la navegaciÃ³n (`?juego=â€¦&apartado=â€¦`).
- En los juegos con equipos, Â«PersonajesÂ» muestra a tu equipo y Â«EnemigosÂ» a los rivales: en Counter-Strike, los Terroristas ven a sus unidades y tienen enfrente a las antiterroristas (y al revÃ©s); en Team Fortress 2, GRAY es el ejÃ©rcito de robots, RED y BLU tienen enfrente a los mercenarios del otro color (con su piel) y a los robots. Cada equipo de Team Fortress 2 muestra a su lÃ­der: Redmond Mann, Blutarch Mann y Gray Mann.
- El selector de equipo enseÃ±a el nombre del equipo, quÃ© es y quiÃ©n lo dirige, y los apartados agrupan las fichas (lÃ­der, mercenarios, robots, unidades y otros).
- Portal, Portal 2 y Counter-Strike: Source con renders propios de sus modelos: 39 imÃ¡genes (dispositivo de portales, cubos, torretas, Chell, Atlas, P-body y Frankenturret; 20 armas y equipo, seis unidades y el rehÃ©n de Counter-Strike: Source), 24 de ellas con visor 3D, y un modelo que gira en los dossieres de Portal, Portal 2 y Counter-Strike: Source y en las tarjetas de sus universos.
- Team Fortress y Counter-Strike se recorren por equipos: el hub y los apartados de cada juego tienen un selector (RED y BLU, mÃ¡s GRAY en Team Fortress 2 para Mann vs. Machine; Terroristas y Antiterroristas en Counter-Strike) que tiÃ±e la pÃ¡gina con el color del equipo, muestra los mercenarios con su piel (9 renders BLU propios), oculta lo que no es de ese equipo y se recuerda entre visitas.
- En esos juegos, el apartado de personajes separa a los mercenarios de los otros personajes (Administradora, Miss Pauling, Saxton Hale y los Mann), y los robots de Mann vs. Machine salen en GRAY.
- La ficha del Engineer tiene un desplegable con sus construcciones y sus niveles (Sentry Gun, Mini-Sentry, Dispenser y teletransportador en Team Fortress 2; Sentry Gun, Dispenser y teletransportador en Team Fortress Classic) con las cifras de la Official TF2 Wiki.

### Cambiado

- /universos pasa de ser un viaje 3D a una lista de sagas con enlace al mapa de la portada.
- Cada saga tiene su paleta de marca, definida en un solo archivo: Half-Life naranja, Portal azul, Team Fortress rojo y azul, Left 4 Dead verde y Counter-Strike gris acero. Antes Half-Life y Portal compartÃ­an casi el mismo naranja, y Team Fortress y Left 4 Dead casi el mismo rojo. El acento de Team Fortress se aclara para cumplir el contraste AA.
- Team Fortress Classic y cada juego de Counter-Strike (1.6, Condition Zero, Deleted Scenes, Source, Global Offensive y 2) tienen su propio dibujo de lÃ­nea en el dossier, en lugar de repetir el de Team Fortress 2 o el de Counter-Strike. Se aÃ±aden ademÃ¡s cinco emblemas de saga, todavÃ­a sin uso.

### Corregido

- Los dossieres de la pÃ¡gina de cada universo se ven siempre: antes se ocultaban con una animaciÃ³n hasta acercarse con el scroll y, en Left 4 Dead, Portal y otros, parecÃ­an no existir.

- Una ficha abierta desde Â«EnemigosÂ» o Â«PersonajesÂ» de un equipo recuerda ese apartado en las migas y en la navegaciÃ³n.
- En la ficha, Â«MÃ¡s deâ€¦Â» y los botones anterior y siguiente siguen la misma lista y el mismo orden que su apartado, tambiÃ©n en los juegos con equipos.
- Un dato largo ya no se sale de la tarjeta de una ficha.

### Primera preparaciÃ³n (2026-11-11)

#### AÃ±adido

- Counter-Strike gana Counter-Strike: Condition Zero y Condition Zero: Deleted Scenes en la etapa GoldSrc (con CS 1.6), con 48 fichas (21 mapas, de ellos 13 misiones de Deleted Scenes; armas de misiÃ³n, bandos, bots, curiosidades y easter eggs) y su lore; las fichas de bandos, rehenes, VIP y mapas clÃ¡sicos tambiÃ©n salen en esos juegos. Counter-Strike pasa a llamarse Counter-Strike 1.6.
- Universos Portal y Counter-Strike abiertos: seis juegos (Portal, Portal 2, Counter-Strike, Counter-Strike: Source, Global Offensive y Counter-Strike 2), sus etapas por motor, un tema de universo y de juego, un dossier por juego y 151 fichas nuevas con fuentes (Portal: 56, con mapas comprobados contra los archivos del juego; Counter-Strike: 95) y el lore de cada juego.
- Contenido ampliado con fuentes comprobadas: Team Fortress (122 fichas: mapas, armas, clases de TFC, personajes, enemigos y curiosidades), Left 4 Dead y Left 4 Dead 2 (86: todas las campaÃ±as, infectados, armas y curiosidades), Sven Co-op y Half-Life para Dreamcast (56 con las curiosidades de HL2, los episodios y Alyx) y la secciÃ³n de Valve (22 hitos, 10 personas, 5 dispositivos y 17 hechos de Steam, hasta septiembre de 2026).
- Cada ficha muestra mÃ¡s fichas de su apartado y juego, con navegaciÃ³n a la anterior y la siguiente.
- Team Fortress 2: 12 renders propios de sus modelos (los nueve mercenarios, la minigun, el lanzacohetes y la llave inglesa; las tres armas con visor 3D) y el Heavy girando en 3D en su dossier.
- El manÃ³metro del fondo industrial es ahora el reloj de la portada y de las pÃ¡ginas de Valve, con la hora real y una manecilla roja que avanza a saltos; el vapor de las tuberÃ­as es humo con textura de nube.
- Foto de Gabe Newell de frente (GDC Awards 2010, CC BY 2.0).
- Left 4 Dead y Left 4 Dead 2: 17 renders propios de sus modelos (los 8 supervivientes, Hunter, Smoker, Boomer, Tank, Witch, Charger y tres armas, estas con visor 3D) y modelos 3D de la Witch y el Jockey que giran al activar sus dossieres. Los dossieres de Team Fortress pintan a los mercenarios mitad RED y mitad BLU.
- Valve y Steam rediseÃ±ados: fotos con licencia libre (Commons, CC BY) de Gabe Newell, Marc Laidlaw, Robin Walker, Kim Swift y Chet Faliszek con su crÃ©dito en `/creditos`, reloj animado junto a la vÃ¡lvula de la portada, vapor que sale de las tuberÃ­as del fondo industrial y cabecera a sangre en la historia, el hardware y la pÃ¡gina de cada persona.
- PÃ¡ginas de apartado con cabecera compacta y fichas con imagen grande, datos y modelo 3D al pasar el ratÃ³n; la ficha de cada entrada tiene cabecera a sangre con su visor 3D o su imagen y un fondo teÃ±ido por ella.
- Icono de la pistola de Portal disparando un portal en la tarjeta de su universo.
- Hub de cada juego rehecho: cabecera cinematogrÃ¡fica con captura, iconos de lÃ­nea y modelo 3D bajo demanda, cifras reales, apartados con miniatura de sus propias fichas y una tira con las capturas de los capÃ­tulos.
- PÃ¡gina de cada universo con la misma cabecera y tarjetas de etapa con sus aÃ±os y nÃºmero de juegos.
- RediseÃ±o de `/universos`: tarjetas de acceso con la captura del juego, iconos de lÃ­nea, inclinaciÃ³n y profundidad con el ratÃ³n, modelo 3D que gira al activarlas y un fondo de pÃ¡gina que cambia con cada saga.
- Dossieres de Half-Life con arte propio: captura de fondo con parallax, iconos de lÃ­nea que se dibujan y modelo 3D en los de Half-Life 2, Episode One y Episode Two.
- Niveles: cada capÃ­tulo muestra la lista de sus mapas y cada nivel tiene su pÃ¡gina (`/fichas/<capÃ­tulo>/<mapa>`) con descripciÃ³n, hueco para fotos, personajes, enemigos y armas, navegaciÃ³n entre niveles y fuentes. Los personajes, enemigos y armas de cada nivel se leen de la lista de entidades de los `.bsp` del juego instalado (`scripts/extract-level-entities.mjs`) para Half-Life 1, Opposing Force, Blue Shift, Half-Life 2 y sus episodios.
- Contenido con fuentes de Half-Life 2: Episode One, Episode Two y Half-Life: Alyx, y 34 fichas nuevas de Half-Life 2 (armas, 15 enemigos, personajes, curiosidades y easter eggs) con seis imÃ¡genes con licencia indicada.
- Renders propios de Half-Life 2 y sus episodios: 47 fichas (12 armas con visor 3D, enemigos, vehÃ­culos y personajes) con imÃ¡genes WebP y modelos `.glb`, generados con el nuevo conversor `scripts/source-mdl-to-glb.mjs`, que lee los modelos Source de los VPK del juego instalado (con los brazos bajados en los personajes humanos y los zombis con su headcrab). Sustituyen a cinco capturas de wiki.
- Capturas de Combine OverWiki (licencia Gamescreenshot) de los tres personajes de Half-Life: Decay.
- Cuatro capturas promocionales de Half-Life: Alyx (guantes de gravedad, soldado Combine, Russell y pistola), de su pÃ¡gina en Steam.
- Capturas propias de 61 capÃ­tulos de Half-Life 1, Opposing Force, Blue Shift, Half-Life 2 y sus episodios, hechas con el juego instalado desde el punto de apariciÃ³n del jugador.
- Despliegue en Render: staging al llegar a `main` y producciÃ³n al crear un tag, con aprobaciÃ³n manual y comprobaciÃ³n posterior (`docs/deploy.md`).

#### Cambiado

- /universos pasa de ser un viaje 3D a una lista de sagas con enlace al mapa de la portada.
- Gordon Freeman, el G-Man, Barney Calhoun, Eli Vance e Isaac Kleiner tienen una ficha propia en Half-Life 2 (otros modelos) enlazada con la de Half-Life 1 mediante Â«Otra versiÃ³n del personajeÂ».

#### Corregido

- RevisiÃ³n de Codex del contenido ampliado: fichas de Dead Center, Jimmy Gibbs Junior y Episode One sin spoilers visibles y sin la cifra de ventas del Steam Controller (sin fuente).
- Pulsar la tarjeta de una saga en `/universos` entra al universo (el enlace era solo el tÃ­tulo y su capa invisible no cubrÃ­a la tarjeta).
- Mapas de los capÃ­tulos de Half-Life 2, Opposing Force y las expansiones contrastados con los archivos del juego (mapas inexistentes quitados, los que faltaban aÃ±adidos).
- Spoilers en resÃºmenes de Half-Life 2; personajes y armas de Team Fortress 2 ya no se atribuyen a Team Fortress Classic; No Mercy de Left 4 Dead y de Left 4 Dead 2 separados; fuentes de Left 4 Dead sobre su propia wiki.

## [0.3.0] â€” 2026-11-05

Tercera versiÃ³n: el **bloque Valve, Steam y apertura de la etapa Source**. Incluye la secciÃ³n de hardware de Valve, figuras clave de la compaÃ±Ã­a, rediseÃ±o histÃ³rico de Steam, contenido verificado de Half-Life 2, Team Fortress y Left 4 Dead, suite de 100 pruebas unitarias con cobertura del 100% en selectores y dominio, e integraciÃ³n continua de calidad con SonarCloud y Docker Hub.

### AÃ±adido

- Suite ampliada a 100 pruebas unitarias con Vitest cubriendo al 100% la lÃ³gica de selectores de catÃ¡logo, universos, juegos, dominio y Valve.
- SecciÃ³n de hardware de Valve en `/valve/hardware` con 7 dispositivos histÃ³ricos documentados con especificaciones tÃ©cnicas y fuentes oficiales (Steam Controller, Steam Link, Steam Machines, HTC Vive, Valve Index, Steam Deck y Steam Deck OLED).
- AmpliaciÃ³n de figuras clave de Valve en `/valve/personas` con Marc Laidlaw, Robin Walker, Kim Swift, Erik Johnson y Chet Faliszek con fuentes verificadas.
- Contenido verificado de Half-Life 2 con fuentes de Combine OverWiki: 14 capÃ­tulos con sus archivos de mapa, 9 armas icÃ³nicas con ranura y municiÃ³n, personajes, enemigos y curiosidades.
- Lore con control de spoilers completado para todos los juegos del catÃ¡logo (Half-Life 2 y episodios, Alyx, Team Fortress Classic y 2, Left 4 Dead 1 y 2).
- Fichas iniciales de Team Fortress (las 9 clases de mercenarios, armas reglamentarias y mapas clÃ¡sicos) y Left 4 Dead (los 8 supervivientes, infectados especiales y campaÃ±a No Mercy).
- PÃ¡gina de Steam rediseÃ±ada por Ã©pocas (orÃ­genes, plataforma y cliente unificado), cada una con su aspecto, con los hechos y sus fuentes; la historia de Valve muestra la fecha de cada hito.
- Movimiento de la portada con GSAP y Lenis: entrada, cifras que cuentan, vÃ¡lvula que gira con el scroll y la historia de Valve fijada mientras avanza su lÃ­nea de producciÃ³n (con movimiento reducido y en mÃ³vil, sin animaciÃ³n fija).
- Portada rediseÃ±ada: fondo industrial, cifras con el nÃºmero de juegos, catÃ¡logo de juegos por saga, historia de Valve como lÃ­nea de producciÃ³n y avance de las Ã©pocas de Steam.
- Historia de Valve ampliada a 11 hitos con fecha y fuente (1996â€“2023) y datos de las tres Ã©pocas de Steam (`src/data/steam-eras.ts`), tambiÃ©n en `/creditos`.
- Half-Life: Decay como cuarto juego del universo Half-Life: hub, dossier y tema visual propio (PlayStation 2, 2001) en `/universos/half-life`.
- Contenido de Half-Life: Decay: 10 fichas de mapa, 4 personajes, lore en 8 pÃ¡rrafos con los 6 Ãºltimos tras el botÃ³n de spoilers, 5 easter eggs, 11 curiosidades y 29 apariciones compartidas.
- Informe de cobertura LCOV de Vitest integrado en el anÃ¡lisis de SonarCloud.
- AnÃ¡lisis de calidad y seguridad con SonarCloud en cada PR y en cada push a `main`.
- La imagen de Docker se publica en Docker Hub al fusionar en `main` y al crear un tag de versiÃ³n.
- ValveDex se puede construir y ejecutar con Docker (`docker compose up --build`); el CI comprueba que la imagen se construye.
- IntegraciÃ³n continua con GitHub Actions: lint, tipos, formato, pruebas y build en cada PR.
- Opposing Force: los marines aliados pasan a personajes en cuatro clases con su modelo y versiÃ³n HD; Blue Shift: imÃ¡genes de Rosenberg, Simmons y Walter Bennet.
- ImÃ¡genes de Opposing Force: 9 armas (tambiÃ©n en 3D), 6 criaturas, Otis, el instructor Barnes y las parejas original/HD del asesino y del apoyo de la HECU.
- Las armas de Half-Life 1 se pueden girar en 3D desde su ficha (Â«Ver en 3DÂ»), comparando el modelo original y el del HD Pack con el mismo deslizador.
- Primeras imÃ¡genes propias (fase R): modelos capturados del juego con fondo transparente y visor comparador original/HD.

### Cambiado

- /universos pasa de ser un viaje 3D a una lista de sagas con enlace al mapa de la portada.
- Las tarjetas y los dossiers de Team Fortress y Left 4 Dead llevan sus emblemas oficiales integrados, y la cabecera de las tarjetas de universo vuelve a tener formato.
- Las imÃ¡genes de Half-Life 1 se rehacen desde los modelos 3D, con mejor luz; el visor 3D mantiene el arma centrada al girarla.
- Nuevos dossiers de Half-Life: Decay, Half-Life 2, Episode One y Episode Two en el universo Half-Life, cada uno con su material propio, y la misma paleta en su hub, apartados y fichas.

### Corregido

- Limpieza de avisos de calidad en React: sustituidas claves de Ã­ndice por identificadores estables en `Breadcrumb` y en el lector de lore; eliminado comentario duplicado en `GameDossier`.
- Exclusiones de cobertura alineadas en SonarCloud (`sonar.coverage.exclusions`) y Vitest para centrar el informe en la lÃ³gica de negocio y utilidades del proyecto.
- NavegaciÃ³n por teclado en la portada: enfocar la lÃ­nea de producciÃ³n o cualquiera de sus estaciones con Tab alinea el scroll vertical con el pin de animaciÃ³n.
- Textos nuevos de Valve y Steam pulidos con criterios enciclopÃ©dicos (antislop): precisiÃ³n factual en acuerdos con terceros, eliminaciÃ³n de coloquialismos y fechas estandarizadas.
- Las pÃ¡ginas de juego y de apartado de Decay, Half-Life 2, Episode One y Episode Two ya no muestran la columna con un color y los laterales con otro: el tema de cada juego se define en un solo sitio.
- Retiradas las fichas y el lore de Half-Life 2 y Episode Two (y el lore de Episode One), que tenÃ­an datos sin fuente y spoilers visibles; se reharÃ¡ con fuentes.
- Las imÃ¡genes del comparador se ven mÃ¡s nÃ­tidas: capturas mÃ¡s grandes, sin pÃ©rdida y servidas sin recomprimir. Al marine de la HECU original ya no le tapa la cara el arma.
- El comparador original/HD dejaba ver el original a travÃ©s de las zonas transparentes de la imagen HD; ahora cada versiÃ³n solo se pinta en su lado.
- En el comparador, llevar el control hacia una etiqueta muestra ahora esa versiÃ³n (antes mostraba la contraria).

## [0.2.0] â€” 2026-10-26

Segunda versiÃ³n: el **bloque Half-Life 1** completo (Half-Life 1, Opposing Force y Blue Shift) con contenido real y fuentes, el primer diseÃ±o de ValveDex y la entrada al universo Half-Life por etapas. El diseÃ±o es provisional y se irÃ¡ mejorando; las imÃ¡genes llegan en la fase de recursos visuales.

### AÃ±adido

- Opposing Force: los marines aliados pasan a personajes en cuatro clases (soldados, ametralladores, mÃ©dicos e ingenieros) con su modelo y versiÃ³n HD; Blue Shift: imÃ¡genes de Rosenberg, Simmons y Walter Bennet.
- Entrada al universo Half-Life por etapas (U1â€“U3): GoldSrc (Half-Life 1, Opposing Force y Blue Shift, mÃ¡s el multijugador anunciado), Source (Half-Life 2 y sus episodios) y Source 2 (Half-Life: Alyx), estas dos en preparaciÃ³n. Cada juego tiene un dossier que abre su hub y enlaza a sus apartados con desplegables; Source lleva la Î» de la Resistencia y Source 2 el emblema de la Alianza (acreditado en `/creditos`). Entrada de los dossiers con GSAP y scroll suave con Lenis, desactivados con movimiento reducido. DiseÃ±o provisional, aprobado como primera versiÃ³n.
- Muestra visual D1b en `/muestra` (no indexada): cabecera de Valve con la vÃ¡lvula animada y tres expedientes (Half-Life, Opposing Force y Blue Shift) con sus apartados, ficha tÃ©cnica, sellos y una ficha desplegable con las primeras fichas de cada apartado. Aprobada por Manuel como primera referencia estÃ©tica.
- Paleta y fuentes de Valve en toda la web (D2a): casi negro, blanco cÃ¡lido y rojo solo en la vÃ¡lvula y la acciÃ³n principal; Archivo e IBM Plex Mono en lugar de Geist; colores de sector globales (`--sector-*`).
- Temas de Half-Life (D2b), oscuros para enlazar con la cabecera y el pie negros: Half-Life en carbÃ³n cÃ¡lido con texto de papel y el naranja del HUD; Opposing Force en lona oliva con verde Ã¡cido y tÃ­tulos en mayÃºsculas; Blue Shift en el marino del uniforme con el azul del HUD. Barlow y Barlow Condensed en todo el universo Half-Life.
- Half-Life 1, capÃ­tulos (Z3-1): las 20 fichas de capÃ­tulo con archivos de mapa, diseÃ±adores y curiosidades del desarrollo con fuentes, en el orden del juego.
- Half-Life 1, armas (Z3-2): las 14 armas con ranura, municiÃ³n mÃ¡xima, daÃ±o por dificultad y curiosidades del desarrollo y del speedrun, con fuentes del SDK de Valve, `skill.cfg`, Combine OverWiki y SourceRuns; las fuentes de comunidad se marcan en la ficha.
- Half-Life 1, enemigos (Z3-3): 22 enemigos con origen, salud por dificultad y curiosidades del desarrollo, con fuentes de `skill.cfg`, el SDK de Valve y Combine OverWiki.
- Half-Life 1, personajes (Z3-4): 7 personajes con afiliaciÃ³n, voz, diseÃ±o y curiosidades del desarrollo, sin spoilers.
- Half-Life 1, lore (Z3-5): la historia completa, con la premisa visible y el resto oculto tras el botÃ³n de spoilers.
- Half-Life 1, easter eggs y curiosidades (Z3-6): 9 easter eggs y 10 curiosidades del desarrollo, las versiones y la recepciÃ³n del juego.
- Opposing Force y Blue Shift (Z4): capÃ­tulos, armas y enemigos nuevos de Opposing Force, personajes, curiosidades y lore completo de las dos expansiones, y las apariciones en ellas de las fichas de Half-Life 1.
- Componentes compartidos (D2c): ruta de navegaciÃ³n (`Breadcrumb`) en todas las pÃ¡ginas interiores, cabecera de expediente (`DossierHeader`) en el hub, los apartados y las fichas (el ID de cada ficha se muestra como nÃºmero de registro) y seÃ±al de sector (`SectorSign`) con desplegable en el hub. El primer juego se muestra como Â«Half-Life 1Â».
- RediseÃ±o de las pÃ¡ginas de Valve: portada con la vÃ¡lvula, secciones numeradas con tuberÃ­a y ficha tÃ©cnica; lÃ­nea de tiempo como lÃ­nea de producciÃ³n; `/universos` como acreditaciones de acceso; `/explorar` con Ã­ndice de sectores y fichas con su color; pÃ¡ginas de Valve, crÃ©ditos y 404 con el mismo lenguaje.
- Dependencias de diseÃ±o: `gsap` y `@gsap/react` (giro de la vÃ¡lvula y entrada de los expedientes) y `lenis` (scroll suave), usadas en la muestra `/muestra` y en la pÃ¡gina del universo.

## [0.1.0] â€” 2026-10-23

Primera versiÃ³n: el **esqueleto** completo. Todas las rutas y piezas existen, funcionan con datos de muestra y tienen pruebas. El diseÃ±o visual y el contenido completo llegan en las fases siguientes.

### Seguridad

- 2026-10-22: Next.js actualizado de 16.4.0 a 16.4.2 y `experimental.agentUpgrade` configurado como `"security"`, conservando las demÃ¡s opciones. Verificados lint, tipos, formato, 26 pruebas, compilaciÃ³n y respuestas HTTP de producciÃ³n.

### AÃ±adido

- Opposing Force: los marines aliados pasan a personajes en cuatro clases (soldados, ametralladores, mÃ©dicos e ingenieros) con su modelo y versiÃ³n HD; Blue Shift: imÃ¡genes de Rosenberg, Simmons y Walter Bennet.
- 2026-10-23: proyectos cancelados como juegos con `status: "cancelled"` y su propio hub (apartados, lore y fichas como cualquier juego); el hub del juego base los lista y el del cancelado enlaza a su juego base. Primer proyecto: Half-Life para Dreamcast (PR #38).
- 2026-10-22: mods como juegos con `baseGameId` y su propio hub; `/universos` y la pÃ¡gina del universo solo muestran juegos oficiales y el hub de cada juego lista sus mods. Primer mod: Sven Co-op (PR #36).
- 2026-10-22: campos propios por categorÃ­a: `Entry` es una uniÃ³n discriminada por `category` (ranura y municiÃ³n de las armas, capÃ­tulo de los mapas, afiliaciÃ³n de los personajes, origen de los enemigos) y la ficha muestra la secciÃ³n Â«DatosÂ» con `getEntryFacts()` (PR #34).
- 2026-10-22: pÃ¡gina `/creditos` generada desde los datos, con las fuentes agrupadas por URL y dÃ³nde se usa cada una, y las imÃ¡genes con su crÃ©dito y licencia; enlazada desde el pie (PR #33).
- 2026-10-21: configuraciÃ³n de Claude Code del proyecto (`.claude/settings.json`): solo quedan activos los plugins compatibles con el aprendizaje guiado y la convenciÃ³n del proyecto; `.claude/settings.local.json` queda fuera de Git (PR #31).
- 2026-10-19: secciÃ³n Valve: `/valve/historia` con la cronologÃ­a completa, `/valve/personas/[personSlug]` con los dos fundadores y `/valve/steam`; la portada muestra los 3 Ãºltimos hitos y enlaza a las tres pÃ¡ginas; pruebas de integridad de hitos y personas (PR #29).
- 2026-10-14: pÃ¡gina `/explorar` con una fila horizontal por categorÃ­a (`EntryRow`, `EntryCard`) y pÃ¡gina `/explorar/[categorySlug]` con todas las fichas de cada categorÃ­a (Â«Ver todoÂ»); el enlace Â«ExplorarÂ» de la cabecera ya no da 404 (PR #28).
- 2026-10-14: pruebas de integridad de las relaciones (fichas existentes, sin autorrelaciones ni duplicados); etiquetas de relaciÃ³n sin gÃ©nero fijo (Â«UsuariosÂ», Â«EquipoÂ», Â«UbicacionesÂ», Â«Presentes aquÃ­Â»).
- 2026-10-14: relaciones entre fichas (`EntryRelation`, `getRelatedEntries()`) y bloque Â«RelacionadoÂ» en la ficha, en las dos direcciones; primeras relaciones: palanca â†’ Gordon Freeman y Gordon Freeman â†’ Black Mesa Inbound (PR #26).
- 2026-10-13: lore de Half-Life, Opposing Force y Blue Shift (`GameLore`, `getGameLore()`), con su pÃ¡gina de apartado, la tarjeta Â«LoreÂ» del hub como Â«DisponibleÂ» y dos pruebas de integridad (PR #24).
- 2026-10-13: fichas de muestra en todas las categorÃ­as (mapa, personaje, enemigo, curiosidad y easter egg) con apariciones en Opposing Force y Blue Shift (PR #23).
- 2026-10-12: pruebas de integridad de datos con Vitest (IDs y slugs Ãºnicos, referencias entre universos, juegos y fichas, fuentes e imÃ¡genes); `npm run check` las ejecuta (PR #21).
- 2026-10-12: comparador de imÃ¡genes original/HD (`ImageCompare`) en las fichas; las apariciones guardan `images.original` e `images.hd` (PR #20).
- 2026-10-12: imÃ¡genes por juego en las fichas (`MediaAsset`, `next/image`), con fuente, crÃ©dito y licencia; primera imagen: escopeta de Half-Life (PR #17 y #18).
- 2026-10-12: pÃ¡gina 404 propia con enlaces a Inicio y Universos (PR #15).
- 2026-10-12: fichas (`Entry`) con las cuatro primeras armas de Half-Life, pÃ¡gina de apartado `/universos/[universeSlug]/[gameSlug]/[sectionSlug]` y pÃ¡gina de ficha `/fichas/[entrySlug]` con el tema del juego, Â«Aparece enÂ» y fuentes. PR #14.
- 2026-10-12: README actualizado con el recorrido por niveles, los temas, el universo Half-Life completo, los proyectos cancelados y los mods famosos.
- 2026-10-11: tema visual propio por juego (Opposing Force y Blue Shift) mediante `GameTheme` (PR #11).
- 2026-10-11: hub de juego `/universos/[universeSlug]/[gameSlug]` con cabecera, fuentes y apartados Â«PrÃ³ximamenteÂ»; los juegos de la pÃ¡gina del universo enlazan a su hub. Incluye los tipos y datos de los apartados, `getGameBySlug()` y `getGameSections()`. PR #11.
- 2026-10-11: pÃ¡gina `/universos/[universeSlug]` con la lista de juegos, 404 para universos inexistentes o Â«PrÃ³ximamenteÂ» y tema visual de Half-Life mediante variables CSS (PR #10).
- 2026-10-10: tipos `Universe` y `Game`, datos de cinco universos y de los tres juegos de Half-Life, funciones de lectura, `UniverseCard` y pÃ¡gina `/universos` (PR #9).
- 2026-10-09: secciÃ³n Â«Historia de ValveÂ» en la portada: tipos `Source` y `Milestone`, cinco hitos con fuentes, `getValveMilestones()` y componente reutilizable `Timeline` (PR #8).
- 2026-10-08: cabecera, pie y portada v1 sobre Valve y Steam (PR #3â€“#6).
- 2026-10-07: aplicaciÃ³n inicializada con Next.js 16.4.0, React 19.3.0, TypeScript estricto, Tailwind CSS 4, ESLint, Prettier y scripts `lint`, `typecheck`, `format:check` y `check`.
- 2026-10-07: CLAUDE.md y docs/STATUS.md incorporados al repositorio para compartir reglas y estado entre Claude, ChatGPT y Codex.
- DocumentaciÃ³n inicial: README, instrucciones para agentes, arquitectura, changelog y roadmap.
- DefiniciÃ³n del alcance inicial de Half-Life, Opposing Force y Blue Shift.
- Decisiones de organizaciÃ³n por funcionalidades y criterios de aceptaciÃ³n para las primeras entregas.

### Cambiado

- /universos pasa de ser un viaje 3D a una lista de sagas con enlace al mapa de la portada.
- Las imÃ¡genes de Half-Life 1 se rehacen desde los modelos 3D, con mejor luz; el visor 3D mantiene el arma centrada al girarla.
- 2026-10-23: `Game` es una uniÃ³n discriminada por `status` (`released` con `releaseYear` o `cancelled` con `cancelledYear`); `getGameYearLabel()` muestra Â«1998Â» o Â«Cancelado en 2001Â» (PR #38).
- 2026-10-13: `vitest.config.ts` renombrado a `vitest.config.mts` para que Vite lo cargue como ESM y desaparezca su aviso.
- 2026-10-12: cada ficha guarda sus apariciones por juego (`appearances`) en lugar de `gameIds`, para tener resumen, imagen y, mÃ¡s adelante, estadÃ­sticas propias de cada juego (PR #16).
- 2026-10-07: nueva estructura del producto documentada: portada sobre Valve y Steam, secciÃ³n Universos con paleta propia por saga y hub por juego (lore, mapas, armas, personajes, curiosidades, easter eggs), mÃ¡s un hub principal `/explorar` con buscador global y carruseles por categorÃ­a. Actualizados AGENTS, arquitectura y roadmap.
- 2026-10-07: actualizado el protocolo de continuidad y el alcance global de todos los juegos de Valve, conservando la primera fase de Half-Life y sus expansiones. Documentado que el repositorio actual solo tiene el README y falta inicializar la aplicaciÃ³n.
- 2026-10-01: documentada la convenciÃ³n BEM para las clases de CSS propias, su uso en React con CSS Modules y su convivencia con Tailwind. Actualizados README, instrucciones para agentes, arquitectura y roadmap. La aplicaciÃ³n de estilos en la web sigue pendiente.

### Corregido

- 2026-10-23: `<h3>` duplicado dentro del tÃ­tulo de cada juego en la pÃ¡gina del universo (PR #38).
- 2026-10-12: imÃ¡genes de las fichas (faltaba el archivo y habÃ­a datos copiados de la escopeta en otras armas), nombre y enlace de las fichas en la pÃ¡gina de apartado y fuentes que apuntaban a una pÃ¡gina de desambiguaciÃ³n (PR #18).
- 2026-10-11: la clase del estado vacÃ­o de la pÃ¡gina de universo (`universe-page-empty` â†’ `universe-page__empty`) no existÃ­a en el CSS Module.
- 2026-10-08: `next.config.ts` aplicaba el loader de Tailwind a todos los `.css` y anulaba CSS Modules; la regla se limita a `globals.css` (PR #7).

## Publicaciones

Al publicar una versiÃ³n, los cambios de Â«Sin publicarÂ» se mueven a una secciÃ³n con su nÃºmero y su fecha (`AAAA-MM-DD`), que coincide con el tag de Git y la GitHub Release. No se copia cada commit ni se registran funciones planificadas como terminadas.

- `v0.1.0` (2026-10-23): esqueleto completo.
