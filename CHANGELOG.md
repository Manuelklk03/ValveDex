# Changelog

Este archivo recoge cambios relevantes completados. Las tareas futuras se encuentran en el [roadmap](docs/roadmap.md).

Seguimos la organización de [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), con apartados como Añadido, Cambiado y Corregido cuando tengan contenido.

## Sin publicar

### Añadido

- Los continentes del mapa de universos tienen detalle propio (grietas en Half-Life, losas en Portal, estratos en Team Fortress, arbolado en Left 4 Dead y dunas en Counter-Strike) y curvas de nivel de carta topográfica.
- Wheatley tiene ojo (el modelo del juego no lo trae): se apaga mientras duerme y, al notar a Chell, la pupila la sigue mientras le habla.
- Counter-Strike 1.6, Condition Zero y Deleted Scenes tienen sus propias escenas en la mesa: dos rondas por juego (los CT frenan la entrada y los T se imponen) con los modelos y animaciones originales de GoldSrc, cada una sobre el mapa de su juego. Condition Zero usa sus modelos más detallados; Deleted Scenes reutiliza los de 1.6.
- Half-Life tiene cuatro escenas más de la época de los episodios: Alyx y Dog resisten a tres soldados del Combine en la Ciudadela, Dog arrasa a cuatro lanzándoles escombros, y en White Forest las hormigas león frenan a dos Hunters (y los Hunters acaban con tres hormigas león). Tres modelos nuevos horneados con sus animaciones: Dog, Hunter y hormiga león.
- La mesa del mapa de universos es una carta náutica con marco de latón, escala de coordenadas, rosa de los vientos y rótulo; las rutas entre continentes salen de la costa con un puerto en cada extremo, y los escenarios de cada universo se funden con su continente en lugar de verse como una placa rectangular.

- La parada de Universos es una mesa rectangular alejada del pasillo, con un mapa 3D en relieve, una zona separada por universo (terreno, decorado y escena propios), caminos entre ellas y parcelas libres para universos futuros. Un selector lleva la cámara en zoom a cada zona y su botón entra al universo.
- Escenas guionizadas en cada zona con modelos 3D reales. Left 4 Dead ya la tiene: los cuatro supervivientes de la primera y de la segunda parte, espalda con espalda, disparan con su animación, recargan y se enfrentan a una horda con sus infectados especiales.
- Decodificador de animaciones de modelos de Source (`scripts/lib/mdl-anim.mjs`) y script de horneado (`scripts/bake-scene-models.mjs`): los clips (correr, caer, apuntar, disparar y recargar) se guardan como objetivos de morfado y el arma sigue a la mano.
- Counter-Strike tiene escenas en la mesa-mapa: rondas en Dust con CT y T de Counter-Strike: Source, bomba plantada que se desactiva o explota con el rótulo del bando ganador, y muertes como muñecos. Las escenas de cada universo salen ahora en orden aleatorio.
- Portal tiene dos escenas: la cámara de pruebas, con portales naranja y azul, una torreta y Chell huyendo por ellos, y las ruinas de Aperture, donde Chell se encuentra con Wheatley. El motor de escenas dibuja portales, globos de diálogo y proyectiles de color.
- Team Fortress tiene seis escenas: cuatro de Team Fortress Classic con los modelos originales de GoldSrc (defensa de 2Fort, asalto en Dustbowl y dos de la torreta del ingeniero) y dos de Team Fortress 2. Nuevo convertidor de modelos animados de GoldSrc (`scripts/goldsrc-anim-to-glb.mjs`) y módulo común de combatientes (`valve-skirmish.ts`).
- Half-Life tiene cuatro escenas: la HECU contra vortigaunts y alien grunts (Half-Life) y la Resistencia contra el Combine (Half-Life 2), con modelos y animaciones originales. Los NPC de Source caen como muñecos.

### Cambiado

- La mesa de universos ya no monta escenas ni descarga modelos 3D hasta que se selecciona una zona: con el mapa quieto se piden 1 modelo y 0 MB en vez de 82 modelos y 95 MB, y la memoria de JavaScript baja de unos 300 MB a unos 90 MB. Cada zona carga solo sus modelos al entrar, y la escena empieza a contar cuando sus modelos ya están cargados.
- Los modelos de las escenas se comprimen con meshopt (`scripts/lib/meshopt-glb.mjs`, nueva dependencia de desarrollo `meshoptimizer`): de 105 a 57 MB. El horneador los comprime al terminar y `scripts/compress-scene-models.mjs` comprime los ya horneados.
- El mapa de universos es un atlas: cada universo es un continente con costa irregular, playa y mar, y los universos futuros son islas pequeñas. Con un universo elegido, las flechas izquierda y derecha saltan al vecino, Escape vuelve al mapa entero y la URL recuerda el universo (`?universo=`). Mientras bajan los modelos de una escena, la zona muestra «Cargando…».
- La parada del mapa se titula «Universos de Valve».
- El scroll de la portada pesa mucho menos: el mapa solo se dibuja cuando la cámara llega a él (la parada de Steam pasa de 202 mil a 6 mil triángulos por fotograma), el terreno y las maquetas en relieve tienen menos triángulos, la textura del mapa se pinta en trozos sin bloquear la página y la resolución baja sola si los fotogramas caen.
- La pared de la portada tiene chapas con juntas, soldaduras, remaches con chorreones de óxido y rayones; las tuberías, fibra de metal, soldaduras y óxido; y las roturas son chapa desgarrada con la boca hueca, brillo de calor y hollín en la pared. La válvula principal tiene cinco radios y pintura roja desgastada.
- Las transiciones entre las secciones 3D no se detienen a recompilar: un grupo fijo de luces sustituye a las luces de cada parada y las paradas se montan con tiempo, ocultas y con sus shaders compilados en segundo plano (enlaces de shaders durante un recorrido: de 61 a 15). El vapor es una sola malla instanciada en lugar de ~50 sprites.

## [0.6.0] — 2026-11-23

### Añadido

- La portada es un recorrido 3D del mundo de Valve: pared con tuberías y válvula, esquina y pasillo con cinco paradas (Historia, Personal, Hardware, Steam y Universos), intro opcional y cabecera y pie que se mezclan con la paleta de cada página.
- Historia: pergamino que se escribe solo, menciones enlazadas a sagas, personas y hardware, engranajes que encajan y dispositivos modelados (disquete, CRT, Steam Deck, Steam Machine y cascos VR).
- Personal: tablero de corcho con expedientes enlazados a cada persona, polaroids, notas y retablo en relieve.
- Steam por épocas con maqueta del cliente de cada una, año y cápsulas orbitando.
- Universos: mesa-mapa con un territorio por saga, maquetas en relieve de mapas que rotan, combates en miniatura con modelos 3D reales, fichas de juego con su icono de línea y cámara que se acerca al territorio bajo el cursor.

### Corregido

- Las migas de pan ya no se parten en las cabeceras con columna estrecha (la barra quedaba al final de línea): miden lo que miden sus pasos y solo saltan de línea en pantallas pequeñas.
- Las migas de pan ya no empiezan una línea con la barra separadora, las de Hardware y Steam cuelgan de Valve y la pistola de portales del dossier y de la tarjeta de Portal ya no sale al revés.

### Seguridad

- Next.js sube de 16.4.2 a 16.4.6, que corrige los avisos de seguridad publicados para 16.0.0–16.4.4 (cachés de `use cache`, optimización de imágenes y respuestas reenviadas en despliegues propios).

### Añadido

- Parada Personal del mundo de Valve: un retablo dorado con «el rey de Steam» (Gabe Newell) que flota en 3D, se mece y se inclina hacia el cursor, ante una pared industrial con vapor; a su alrededor, los expedientes del personal (cabecera con número de registro, retrato o silueta, nombre, cargo, código de barras, firma y sello «CONFIDENCIAL», con la foto libre de quien la tiene) unidos al retablo con hilo rojo. El retablo es el recorte (sin cielo ni marco, con transparencia) de la imagen aportada, public/images/people/lord-gaben-body.webp, flotando sobre la pared; si falta se prueba lord-gaben.(webp, jpg o png); sin ella se usa un dibujo propio de respaldo con halo, corona, gafas, barba, capa y el logotipo de Steam en el pecho. Pulsar el retablo entra a la sala.
- Parada Historia: unas gafas VR (estilo Valve Index) flotan arriba a la derecha del pergamino, para que no quede vacío junto a las tarjetas de saga.
- La parada Personal cuelga los expedientes de un tablero con marco, y Gabe tiene relieve suave, respiración y una luz que le da vueltas.
- Parada Universos: cada saga es un mundo sobre un suelo negro con cuadrícula: su emblema flota con un elemento de su temática (anillos de portal, equipos RED y BLU, garras de infectado, mira o anillo de seguridad), sus juegos giran alrededor como placas con el año y todo reacciona al cursor; pulsar una saga abre su universo con su entrada animada.
- Parada Steam: tres iconos, uno por época (placa oliva de 2003, disco azul noche de 2010 y disco azul vivo de 2022), que se turnan al frente solos o al pulsarlos; el panel del fondo, las luces y una tarjeta con la tipografía de cada época cambian con ellos.
- Los dispositivos de la parada Hardware se rehacen según las fotos oficiales: Steam Machine (cubo con tira de puertos y franja cian), Steam Deck con empuñaduras y paneles táctiles, el Steam Controller nuevo y las gafas VR con sus dos mandos.
- Parada Hardware: el logo de Valve gira en el centro bajo una lluvia de billetes y a su alrededor flotan en 3D unas gafas VR, una Steam Machine, una Steam Deck y un mando; se acercan y se encienden con el cursor.
- El tablero de Personal suma polaroids, notas, un recorte de prensa y un mapa de la sede; todo cae al entrar, se levanta al acercar el cursor y los contratos y polaroids abren la ficha. Los engranajes de Historia engranan diente con hueco.
- Parada Historia del mundo de Valve: un pergamino 3D que se escribe solo con los hitos de la empresa (año en rojo, cursor y desplazamiento al llenarse) y, flotando a su alrededor, lo que la construyó con modelos propios basados en referencias reales: el logotipo de Steam (trazado vectorial del icono), la lambda de Half-Life, un disquete de 3,5 pulgadas de 90 × 94 mm con obturador, etiqueta y esquina cortada, un monitor de tubo con cristal abombado y terminal verde, dos engranajes dentados que engranan, la válvula de Valve y la palanca real de Half-Life. Al escribirse, cada nombre que se menciona (sagas, personas, hardware y Steam) saca una tarjeta flotante que enlaza a su página. Con movimiento reducido el pergamino ya sale escrito.
- Cabecera y pie integrados con cada página: heredan la paleta de la saga o del juego (con transición suave al navegar y ya en el primer pintado de los universos) y se funden hacia el contenido con un degradado en lugar de un borde duro. La cabecera es fija: se vuelve cristal al bajar, se esconde al bajar y vuelve al subir (no se esconde con un menú abierto, con el foco dentro ni con movimiento reducido), tiene una línea de progreso del color de la saga y la válvula del logo gira con lo recorrido. El pie gana un botón «Volver arriba» y una línea de acento. Las anclas dejan sitio a la cabecera.
- La portada sigue el plan del viaje por el mundo de Valve (docs/world-journey-plan.md): empieza en una pared industrial con tuberías atornilladas, una rotura que suelta vapor, un reloj medidor y la válvula roja saliendo de él; la pared gira en una esquina a la izquierda y la cámara dobla la esquina para entrar a un pasillo con tuberías, lámparas, franjas de peligro y vapor por el que avanza el mundo. «Entrar al mundo» (o pulsar la válvula) reproduce la intro de Valve a pantalla completa, con salto y sonido, solo la primera vez de cada sesión; si el vídeo no existe, se entra directamente. Las salas pasan al orden Historia, Gente, Hardware y Steam.
- La portada es solo el mundo: se recorre con el scroll y la página termina con él (sin contenido debajo ni pie de página); las secciones antiguas de la portada (cifras, juegos, historia y Steam) se retiran porque pasarán a ser paradas del viaje.
- Pared y pasillo de Valve: el reloj medidor es ahora un manómetro independiente, montado en un ramal junto a la válvula; el vapor sale en nubes con volumen y en chorros a presión por tuberías partidas y bocas reventadas con el borde desgarrado, en la pared y a lo largo del pasillo.
- Skeletons: componente Skeleton, esqueleto global de página mientras carga (pp/loading.tsx) y esqueleto del escenario 3D mientras llega Three.js.
- La portada es la entrada del espacio de ValveDex: una estación de Valve en 3D a pantalla completa que se recorre con el scroll. Una rueda de acero rojo delante de Black Mesa abre el viaje; siguen las cuatro salas (Historia como tubería con un anillo por hito, Steam como núcleo azul con anillos, Hardware como plano de laboratorio y Gente como pared de credenciales que flotan) y, al fondo, las cinco sagas. Cada sala se puede pulsar o abrir con su botón y entra con su propia animación; las sagas llevan a su universo. Sin WebGL o con «reducir movimiento» el recorrido sigue funcionando sin vuelo.
- `/universos` es un viaje por el espacio en 3D a pantalla completa: un campo de estrellas profundo y un mundo por saga (esfera con su captura, atmósfera, nebulosa, anillo con una luna por juego y su modelo 3D o emblema) por el que la cámara avanza al hacer scroll, con suavizado y paralaje del cursor. El mundo activo se presenta con su nombre, sus juegos y un botón «Entrar al universo»: la cámara se lanza hacia el mundo mientras se cierra la entrada animada de su saga (puertas, portal, respawn, refugio o destello), que se abre ya en el destino. Se navega también con puntos y con las flechas izquierda y derecha; con «reducir movimiento» la cámara salta de mundo en mundo sin viaje.
- El hub de cada juego de Half-Life continúa el mundo del dossier: la cabecera es la misma escena a todo el ancho, con el material del juego, el cartel de techo, el suelo, los detalles y el protagonista, y sus apartados dejan de ser tarjetas para ser salas: franjas a todo el ancho con la foto real de sus fichas, un número gigante, los nombres de las primeras fichas y una entrada que usa la animación del juego. Las salas alternan de lado, se encienden al acercarse y aparecen al hacer scroll, y al bajar por la página la luz del juego se apaga y el fondo se oscurece, del exterior al interior.
- Las páginas de apartado de Half-Life (armas, mapas, personajes, enemigos…) son un pasillo de piezas: la cabecera es el mundo del juego con el título del apartado y cada ficha deja de ser una tarjeta; el objeto flota sobre la luz del juego con su sombra en el suelo, los mapas se asoman por un arco como las puertas, y al acercarse la luz se intensifica, la pieza se levanta y el objeto gira en 3D.
- La ficha de un objeto, personaje o mapa de Half-Life es un mundo: la cabecera usa el material del juego desde el que llegas, con el visor 3D grande y arrastrable como protagonista y, debajo, capas que se abren sobre el visor (Datos, Desarrollo, Apariciones, Relacionado y Fuentes, esta con los créditos de las imágenes). Fuera de Half-Life la ficha no cambia.
- La página de un universo es un recorrido por etapas: una espina de línea de tiempo con el año de cada etapa que se queda a la vista al bajar, un fundido entre una etapa y la siguiente y partículas propias de cada época (polvo cálido en GoldSrc, ceniza fría en Source y líneas de escaneo en Source 2). Las etapas sin juegos siguen mostrándose como «En preparación».
- La lore de los juegos de Half-Life es un expediente: párrafos numerados como un informe, con la luz del juego, que se desvelan al bajar, y el resto de la historia tras un sello de material clasificado que se abre al pulsarlo.
- Valve tiene portada propia en /valve: cuatro salas (Historia, Steam, Hardware y Gente) con su material y su color, y un índice de personas en /valve/personas. El menú Valve y el buscador las incluyen.
- La historia de Valve es una línea de producción vertical: hitos agrupados por década, una tubería central que se llena al bajar y estaciones que alternan de lado, sobre fondo industrial.
- `/universos` es un mapa de mundos a pantalla completa, sin tarjetas: cada saga es un universo con su captura en movimiento, su luz y su anillo de órbita; al acercarse crece, gira su modelo 3D, el fondo toma su color y sus juegos aparecen como lunas, y al entrar se abre un círculo de su color.
- El dossier de Portal abre dos portales enlazados con el cursor (el naranja donde lo pones, el azul en el punto opuesto) y Portal y Portal 2 se entran atravesando un portal que se abre desde el centro.
- El hub, los apartados y las fichas de Portal son un mundo: cabecera con el material de Aperture, salas claras de panel blanco con cuadrícula fina y suelo naranja y azul, piezas y fichas con el visor 3D y las capas. Portal 2 conserva salas oscuras, como su dossier.
- El dossier de Team Fortress 2 es una pantalla de selección de clase: las nueve clases en fila con un interruptor RED y BLU que se recuerda, y la clase elegida se adelanta con el brillo de su equipo. Team Fortress Classic y 2 se entran por las puertas de la sala de reaparición, RED a un lado y BLU al otro.
- El hub, los apartados y las fichas de Team Fortress son un mundo: Team Fortress 2 es un cartel de Mann Co. con salas de papel crema, medios tonos y suelo RED contra BLU; Classic conserva sus salas oscuras.
- El dossier de Left 4 Dead es una linterna: un haz de luz verdosa sigue al cursor por el refugio y se apaga al salir, y Left 4 Dead y 2 se entran por la puerta de seguridad del refugio, dos hojas de acero con luz de alarma roja.
- El hub, los apartados y las fichas de Left 4 Dead son un mundo de refugio oscuro: cabecera con cinta de cuarentena en el suelo, salas oscuras con la luz verde del infectado y piezas con visor y capas. La imagen alta de una ficha ya no se sale de la cabecera.

## [0.5.0] — 2026-11-16

### Añadido

- Buscador global: Ctrl+K (⌘K en Mac) o el botón «Buscar» de la cabecera abren una paleta que encuentra sagas, juegos, fichas, personas y páginas, sin importar tildes ni mayúsculas, y se maneja con flechas e Intro.
- Menús grandes en la cabecera: «Universos», con una columna por saga y sus juegos, y «Valve», con la empresa y sus figuras clave.

- La portada tiene una escena de cine: captura de Black Mesa de fondo que se acerca al hacer scroll, la válvula con su resplandor y una fila «Entrar por una saga» con el emblema de cada universo en su color.

### Cambiado

- La sección «Juegos» de la portada usa los colores de marca de cada saga, también Portal y Counter-Strike.

- Los dossieres de Team Fortress, Left 4 Dead, Portal y Counter-Strike dejan de ser cartulinas pálidas iguales y toman el material de su juego (lona con franjas de equipo, cartel de Mann Co., pared de refugio, panel de Aperture, camuflaje, acero y cristal con marcos de HUD).
- Cada universo tiene un paisaje fijo detrás del contenido (Black Mesa, Badlands, ruinas de Left 4 Dead, paneles de Portal y arcos de Dust), dibujado en código.
- El arte de los dossieres se ve mejor: los iconos de línea son más opacos, el modelo 3D se precarga al acercarse el dossier (solo con ratón) y se descarta al alejarse, y los iconos ya no se apagan antes de que el modelo esté cargado.
- La cabecera del dossier reserva una columna al arte, así que los títulos largos (Opposing Force, Episode Two, Global Offensive) ya no lo pisan.
- Los apartados de Team Fortress, Left 4 Dead, Portal y Counter-Strike usan el color de su saga en vez de los pasillos de Black Mesa; desaparecen el emblema duplicado de Team Fortress y Left 4 Dead y las franjas laterales de Episode Two y Alyx.
- Los dossieres de Half-Life son un pasillo de Black Mesa: cada apartado es una puerta oscura con la foto real de sus fichas (captura o render), en una sola fila en escritorio y en dos columnas en móvil, con un velo con los nombres de las primeras fichas al pasar el ratón o enfocar. La escena de fondo se ve más.
- Los dossieres de Half-Life dejan de ser una carpeta de papel y pasan a ser un lugar: la escena del juego llena el dossier, el título es la placa de un cartel de techo con el color de cada juego (naranja HEV, verde militar, azul, lila, cian…), un suelo de franjas de peligro separa la cabecera de las puertas y el modelo 3D o el dibujo del juego es el protagonista, siempre visible y a gran escala. Con el puntero cada capa se mueve a distinta velocidad y, al hacer scroll, la cámara avanza (la escena se acerca y el protagonista sube más deprisa).
- Al abrir el hub de un juego de Half-Life, dos puertas de ascensor de Black Mesa se cierran sobre la pantalla y se abren ya dentro (no ocurre con «reducir movimiento»).
- Cada dossier de Half-Life recupera el material y los detalles de su juego (papel claro con la escena estampada en Half-Life 1, Decay y Episode Two; banda azul en Blue Shift; lona y marcos de la HECU en Opposing Force; cinta de la Resistencia en Half-Life 2; balizas en Episode Two; precinto en Alyx) y sus siete apartados dejan de ser tarjetas: son puertas en arco que se inclinan hacia el fondo del pasillo, se enderezan y avanzan al acercarse y, en móvil, forman un carrusel con imanes.
- Cada juego de Half-Life tiene su propia entrada animada al pulsar el dossier o una puerta, con una placa con su nombre: ascensor de Black Mesa, persiana de la HECU, compuerta de seguridad, monitor de laboratorio, tajo de la Resistencia, destello del núcleo de la Ciudadela, energía vortigaunt y barrido de rejilla de realidad virtual.
- El modelo 3D de un dossier se desvanece al quitar el ratón y el clic en una puerta lleva a su apartado.

## [0.4.0] — 2026-11-15

La preparación del 2026-11-11 (rediseño, Portal y Counter-Strike) y el trabajo posterior (equipos, modelos de Source, ambiente vivo, paleta e iconos por saga) entran en la misma versión.

### Añadido

- Cada universo tiene su ambiente vivo: partículas con profundidad sobre todas sus páginas (chispas y polvo en Half-Life, motas de panel en Portal, ceniza y confeti en Team Fortress, viento con arena en Counter-Strike, ceniza y esporas en Left 4 Dead) que se apartan del puntero, reaccionan al scroll y llevan un halo de luz que sigue al ratón. En móvil o con «reducir movimiento» se dibuja un solo fotograma quieto.
- Atlas, P-body y el zombi rápido ya no salen con los brazos en cruz o en garra: el conversor deduce «arriba» de la cabeza y los pies del esqueleto (el robot de Portal 2 no tiene hueso de cabeza) y baja también los antebrazos que cuelgan doblados hacia delante.
- Los personajes y criaturas de Source (Half-Life 2 y sus episodios, Left 4 Dead, Team Fortress 2, Portal y Counter-Strike: Source) se fotografían con los ojos pintados con su iris y con los brazos junto al cuerpo en lugar de en T o en A: 59 renders y los modelos de dossier del Heavy, la Witch, el Jockey y el zombine rehechos. El conversor lee el globo ocular del modelo y baja los brazos de cualquier esqueleto con la opción «auto».
- Una ficha abierta desde un juego o un apartado concretos recuerda ese origen en las migas y en la navegación (`?juego=…&apartado=…`).
- En los juegos con equipos, «Personajes» muestra a tu equipo y «Enemigos» a los rivales: en Counter-Strike, los Terroristas ven a sus unidades y tienen enfrente a las antiterroristas (y al revés); en Team Fortress 2, GRAY es el ejército de robots, RED y BLU tienen enfrente a los mercenarios del otro color (con su piel) y a los robots. Cada equipo de Team Fortress 2 muestra a su líder: Redmond Mann, Blutarch Mann y Gray Mann.
- El selector de equipo enseña el nombre del equipo, qué es y quién lo dirige, y los apartados agrupan las fichas (líder, mercenarios, robots, unidades y otros).
- Portal, Portal 2 y Counter-Strike: Source con renders propios de sus modelos: 39 imágenes (dispositivo de portales, cubos, torretas, Chell, Atlas, P-body y Frankenturret; 20 armas y equipo, seis unidades y el rehén de Counter-Strike: Source), 24 de ellas con visor 3D, y un modelo que gira en los dossieres de Portal, Portal 2 y Counter-Strike: Source y en las tarjetas de sus universos.
- Team Fortress y Counter-Strike se recorren por equipos: el hub y los apartados de cada juego tienen un selector (RED y BLU, más GRAY en Team Fortress 2 para Mann vs. Machine; Terroristas y Antiterroristas en Counter-Strike) que tiñe la página con el color del equipo, muestra los mercenarios con su piel (9 renders BLU propios), oculta lo que no es de ese equipo y se recuerda entre visitas.
- En esos juegos, el apartado de personajes separa a los mercenarios de los otros personajes (Administradora, Miss Pauling, Saxton Hale y los Mann), y los robots de Mann vs. Machine salen en GRAY.
- La ficha del Engineer tiene un desplegable con sus construcciones y sus niveles (Sentry Gun, Mini-Sentry, Dispenser y teletransportador en Team Fortress 2; Sentry Gun, Dispenser y teletransportador en Team Fortress Classic) con las cifras de la Official TF2 Wiki.

### Cambiado

- Cada saga tiene su paleta de marca, definida en un solo archivo: Half-Life naranja, Portal azul, Team Fortress rojo y azul, Left 4 Dead verde y Counter-Strike gris acero. Antes Half-Life y Portal compartían casi el mismo naranja, y Team Fortress y Left 4 Dead casi el mismo rojo. El acento de Team Fortress se aclara para cumplir el contraste AA.
- Team Fortress Classic y cada juego de Counter-Strike (1.6, Condition Zero, Deleted Scenes, Source, Global Offensive y 2) tienen su propio dibujo de línea en el dossier, en lugar de repetir el de Team Fortress 2 o el de Counter-Strike. Se añaden además cinco emblemas de saga, todavía sin uso.

### Corregido

- Los dossieres de la página de cada universo se ven siempre: antes se ocultaban con una animación hasta acercarse con el scroll y, en Left 4 Dead, Portal y otros, parecían no existir.

- Una ficha abierta desde «Enemigos» o «Personajes» de un equipo recuerda ese apartado en las migas y en la navegación.
- En la ficha, «Más de…» y los botones anterior y siguiente siguen la misma lista y el mismo orden que su apartado, también en los juegos con equipos.
- Un dato largo ya no se sale de la tarjeta de una ficha.

### Primera preparación (2026-11-11)

#### Añadido

- Counter-Strike gana Counter-Strike: Condition Zero y Condition Zero: Deleted Scenes en la etapa GoldSrc (con CS 1.6), con 48 fichas (21 mapas, de ellos 13 misiones de Deleted Scenes; armas de misión, bandos, bots, curiosidades y easter eggs) y su lore; las fichas de bandos, rehenes, VIP y mapas clásicos también salen en esos juegos. Counter-Strike pasa a llamarse Counter-Strike 1.6.
- Universos Portal y Counter-Strike abiertos: seis juegos (Portal, Portal 2, Counter-Strike, Counter-Strike: Source, Global Offensive y Counter-Strike 2), sus etapas por motor, un tema de universo y de juego, un dossier por juego y 151 fichas nuevas con fuentes (Portal: 56, con mapas comprobados contra los archivos del juego; Counter-Strike: 95) y el lore de cada juego.
- Contenido ampliado con fuentes comprobadas: Team Fortress (122 fichas: mapas, armas, clases de TFC, personajes, enemigos y curiosidades), Left 4 Dead y Left 4 Dead 2 (86: todas las campañas, infectados, armas y curiosidades), Sven Co-op y Half-Life para Dreamcast (56 con las curiosidades de HL2, los episodios y Alyx) y la sección de Valve (22 hitos, 10 personas, 5 dispositivos y 17 hechos de Steam, hasta septiembre de 2026).
- Cada ficha muestra más fichas de su apartado y juego, con navegación a la anterior y la siguiente.
- Team Fortress 2: 12 renders propios de sus modelos (los nueve mercenarios, la minigun, el lanzacohetes y la llave inglesa; las tres armas con visor 3D) y el Heavy girando en 3D en su dossier.
- El manómetro del fondo industrial es ahora el reloj de la portada y de las páginas de Valve, con la hora real y una manecilla roja que avanza a saltos; el vapor de las tuberías es humo con textura de nube.
- Foto de Gabe Newell de frente (GDC Awards 2010, CC BY 2.0).
- Left 4 Dead y Left 4 Dead 2: 17 renders propios de sus modelos (los 8 supervivientes, Hunter, Smoker, Boomer, Tank, Witch, Charger y tres armas, estas con visor 3D) y modelos 3D de la Witch y el Jockey que giran al activar sus dossieres. Los dossieres de Team Fortress pintan a los mercenarios mitad RED y mitad BLU.
- Valve y Steam rediseñados: fotos con licencia libre (Commons, CC BY) de Gabe Newell, Marc Laidlaw, Robin Walker, Kim Swift y Chet Faliszek con su crédito en `/creditos`, reloj animado junto a la válvula de la portada, vapor que sale de las tuberías del fondo industrial y cabecera a sangre en la historia, el hardware y la página de cada persona.
- Páginas de apartado con cabecera compacta y fichas con imagen grande, datos y modelo 3D al pasar el ratón; la ficha de cada entrada tiene cabecera a sangre con su visor 3D o su imagen y un fondo teñido por ella.
- Icono de la pistola de Portal disparando un portal en la tarjeta de su universo.
- Hub de cada juego rehecho: cabecera cinematográfica con captura, iconos de línea y modelo 3D bajo demanda, cifras reales, apartados con miniatura de sus propias fichas y una tira con las capturas de los capítulos.
- Página de cada universo con la misma cabecera y tarjetas de etapa con sus años y número de juegos.
- Rediseño de `/universos`: tarjetas de acceso con la captura del juego, iconos de línea, inclinación y profundidad con el ratón, modelo 3D que gira al activarlas y un fondo de página que cambia con cada saga.
- Dossieres de Half-Life con arte propio: captura de fondo con parallax, iconos de línea que se dibujan y modelo 3D en los de Half-Life 2, Episode One y Episode Two.
- Niveles: cada capítulo muestra la lista de sus mapas y cada nivel tiene su página (`/fichas/<capítulo>/<mapa>`) con descripción, hueco para fotos, personajes, enemigos y armas, navegación entre niveles y fuentes. Los personajes, enemigos y armas de cada nivel se leen de la lista de entidades de los `.bsp` del juego instalado (`scripts/extract-level-entities.mjs`) para Half-Life 1, Opposing Force, Blue Shift, Half-Life 2 y sus episodios.
- Contenido con fuentes de Half-Life 2: Episode One, Episode Two y Half-Life: Alyx, y 34 fichas nuevas de Half-Life 2 (armas, 15 enemigos, personajes, curiosidades y easter eggs) con seis imágenes con licencia indicada.
- Renders propios de Half-Life 2 y sus episodios: 47 fichas (12 armas con visor 3D, enemigos, vehículos y personajes) con imágenes WebP y modelos `.glb`, generados con el nuevo conversor `scripts/source-mdl-to-glb.mjs`, que lee los modelos Source de los VPK del juego instalado (con los brazos bajados en los personajes humanos y los zombis con su headcrab). Sustituyen a cinco capturas de wiki.
- Capturas de Combine OverWiki (licencia Gamescreenshot) de los tres personajes de Half-Life: Decay.
- Cuatro capturas promocionales de Half-Life: Alyx (guantes de gravedad, soldado Combine, Russell y pistola), de su página en Steam.
- Capturas propias de 61 capítulos de Half-Life 1, Opposing Force, Blue Shift, Half-Life 2 y sus episodios, hechas con el juego instalado desde el punto de aparición del jugador.
- Despliegue en Render: staging al llegar a `main` y producción al crear un tag, con aprobación manual y comprobación posterior (`docs/deploy.md`).

#### Cambiado

- Gordon Freeman, el G-Man, Barney Calhoun, Eli Vance e Isaac Kleiner tienen una ficha propia en Half-Life 2 (otros modelos) enlazada con la de Half-Life 1 mediante «Otra versión del personaje».

#### Corregido

- Revisión de Codex del contenido ampliado: fichas de Dead Center, Jimmy Gibbs Junior y Episode One sin spoilers visibles y sin la cifra de ventas del Steam Controller (sin fuente).
- Pulsar la tarjeta de una saga en `/universos` entra al universo (el enlace era solo el título y su capa invisible no cubría la tarjeta).
- Mapas de los capítulos de Half-Life 2, Opposing Force y las expansiones contrastados con los archivos del juego (mapas inexistentes quitados, los que faltaban añadidos).
- Spoilers en resúmenes de Half-Life 2; personajes y armas de Team Fortress 2 ya no se atribuyen a Team Fortress Classic; No Mercy de Left 4 Dead y de Left 4 Dead 2 separados; fuentes de Left 4 Dead sobre su propia wiki.

## [0.3.0] — 2026-11-05

Tercera versión: el **bloque Valve, Steam y apertura de la etapa Source**. Incluye la sección de hardware de Valve, figuras clave de la compañía, rediseño histórico de Steam, contenido verificado de Half-Life 2, Team Fortress y Left 4 Dead, suite de 100 pruebas unitarias con cobertura del 100% en selectores y dominio, e integración continua de calidad con SonarCloud y Docker Hub.

### Añadido

- Suite ampliada a 100 pruebas unitarias con Vitest cubriendo al 100% la lógica de selectores de catálogo, universos, juegos, dominio y Valve.
- Sección de hardware de Valve en `/valve/hardware` con 7 dispositivos históricos documentados con especificaciones técnicas y fuentes oficiales (Steam Controller, Steam Link, Steam Machines, HTC Vive, Valve Index, Steam Deck y Steam Deck OLED).
- Ampliación de figuras clave de Valve en `/valve/personas` con Marc Laidlaw, Robin Walker, Kim Swift, Erik Johnson y Chet Faliszek con fuentes verificadas.
- Contenido verificado de Half-Life 2 con fuentes de Combine OverWiki: 14 capítulos con sus archivos de mapa, 9 armas icónicas con ranura y munición, personajes, enemigos y curiosidades.
- Lore con control de spoilers completado para todos los juegos del catálogo (Half-Life 2 y episodios, Alyx, Team Fortress Classic y 2, Left 4 Dead 1 y 2).
- Fichas iniciales de Team Fortress (las 9 clases de mercenarios, armas reglamentarias y mapas clásicos) y Left 4 Dead (los 8 supervivientes, infectados especiales y campaña No Mercy).
- Página de Steam rediseñada por épocas (orígenes, plataforma y cliente unificado), cada una con su aspecto, con los hechos y sus fuentes; la historia de Valve muestra la fecha de cada hito.
- Movimiento de la portada con GSAP y Lenis: entrada, cifras que cuentan, válvula que gira con el scroll y la historia de Valve fijada mientras avanza su línea de producción (con movimiento reducido y en móvil, sin animación fija).
- Portada rediseñada: fondo industrial, cifras con el número de juegos, catálogo de juegos por saga, historia de Valve como línea de producción y avance de las épocas de Steam.
- Historia de Valve ampliada a 11 hitos con fecha y fuente (1996–2023) y datos de las tres épocas de Steam (`src/data/steam-eras.ts`), también en `/creditos`.
- Half-Life: Decay como cuarto juego del universo Half-Life: hub, dossier y tema visual propio (PlayStation 2, 2001) en `/universos/half-life`.
- Contenido de Half-Life: Decay: 10 fichas de mapa, 4 personajes, lore en 8 párrafos con los 6 últimos tras el botón de spoilers, 5 easter eggs, 11 curiosidades y 29 apariciones compartidas.
- Informe de cobertura LCOV de Vitest integrado en el análisis de SonarCloud.
- Análisis de calidad y seguridad con SonarCloud en cada PR y en cada push a `main`.
- La imagen de Docker se publica en Docker Hub al fusionar en `main` y al crear un tag de versión.
- ValveDex se puede construir y ejecutar con Docker (`docker compose up --build`); el CI comprueba que la imagen se construye.
- Integración continua con GitHub Actions: lint, tipos, formato, pruebas y build en cada PR.
- Opposing Force: los marines aliados pasan a personajes en cuatro clases con su modelo y versión HD; Blue Shift: imágenes de Rosenberg, Simmons y Walter Bennet.
- Imágenes de Opposing Force: 9 armas (también en 3D), 6 criaturas, Otis, el instructor Barnes y las parejas original/HD del asesino y del apoyo de la HECU.
- Las armas de Half-Life 1 se pueden girar en 3D desde su ficha («Ver en 3D»), comparando el modelo original y el del HD Pack con el mismo deslizador.
- Primeras imágenes propias (fase R): modelos capturados del juego con fondo transparente y visor comparador original/HD.

### Cambiado

- Las tarjetas y los dossiers de Team Fortress y Left 4 Dead llevan sus emblemas oficiales integrados, y la cabecera de las tarjetas de universo vuelve a tener formato.
- Las imágenes de Half-Life 1 se rehacen desde los modelos 3D, con mejor luz; el visor 3D mantiene el arma centrada al girarla.
- Nuevos dossiers de Half-Life: Decay, Half-Life 2, Episode One y Episode Two en el universo Half-Life, cada uno con su material propio, y la misma paleta en su hub, apartados y fichas.

### Corregido

- Limpieza de avisos de calidad en React: sustituidas claves de índice por identificadores estables en `Breadcrumb` y en el lector de lore; eliminado comentario duplicado en `GameDossier`.
- Exclusiones de cobertura alineadas en SonarCloud (`sonar.coverage.exclusions`) y Vitest para centrar el informe en la lógica de negocio y utilidades del proyecto.
- Navegación por teclado en la portada: enfocar la línea de producción o cualquiera de sus estaciones con Tab alinea el scroll vertical con el pin de animación.
- Textos nuevos de Valve y Steam pulidos con criterios enciclopédicos (antislop): precisión factual en acuerdos con terceros, eliminación de coloquialismos y fechas estandarizadas.
- Las páginas de juego y de apartado de Decay, Half-Life 2, Episode One y Episode Two ya no muestran la columna con un color y los laterales con otro: el tema de cada juego se define en un solo sitio.
- Retiradas las fichas y el lore de Half-Life 2 y Episode Two (y el lore de Episode One), que tenían datos sin fuente y spoilers visibles; se rehará con fuentes.
- Las imágenes del comparador se ven más nítidas: capturas más grandes, sin pérdida y servidas sin recomprimir. Al marine de la HECU original ya no le tapa la cara el arma.
- El comparador original/HD dejaba ver el original a través de las zonas transparentes de la imagen HD; ahora cada versión solo se pinta en su lado.
- En el comparador, llevar el control hacia una etiqueta muestra ahora esa versión (antes mostraba la contraria).

## [0.2.0] — 2026-10-26

Segunda versión: el **bloque Half-Life 1** completo (Half-Life 1, Opposing Force y Blue Shift) con contenido real y fuentes, el primer diseño de ValveDex y la entrada al universo Half-Life por etapas. El diseño es provisional y se irá mejorando; las imágenes llegan en la fase de recursos visuales.

### Añadido

- Opposing Force: los marines aliados pasan a personajes en cuatro clases (soldados, ametralladores, médicos e ingenieros) con su modelo y versión HD; Blue Shift: imágenes de Rosenberg, Simmons y Walter Bennet.
- Entrada al universo Half-Life por etapas (U1–U3): GoldSrc (Half-Life 1, Opposing Force y Blue Shift, más el multijugador anunciado), Source (Half-Life 2 y sus episodios) y Source 2 (Half-Life: Alyx), estas dos en preparación. Cada juego tiene un dossier que abre su hub y enlaza a sus apartados con desplegables; Source lleva la λ de la Resistencia y Source 2 el emblema de la Alianza (acreditado en `/creditos`). Entrada de los dossiers con GSAP y scroll suave con Lenis, desactivados con movimiento reducido. Diseño provisional, aprobado como primera versión.
- Muestra visual D1b en `/muestra` (no indexada): cabecera de Valve con la válvula animada y tres expedientes (Half-Life, Opposing Force y Blue Shift) con sus apartados, ficha técnica, sellos y una ficha desplegable con las primeras fichas de cada apartado. Aprobada por Manuel como primera referencia estética.
- Paleta y fuentes de Valve en toda la web (D2a): casi negro, blanco cálido y rojo solo en la válvula y la acción principal; Archivo e IBM Plex Mono en lugar de Geist; colores de sector globales (`--sector-*`).
- Temas de Half-Life (D2b), oscuros para enlazar con la cabecera y el pie negros: Half-Life en carbón cálido con texto de papel y el naranja del HUD; Opposing Force en lona oliva con verde ácido y títulos en mayúsculas; Blue Shift en el marino del uniforme con el azul del HUD. Barlow y Barlow Condensed en todo el universo Half-Life.
- Half-Life 1, capítulos (Z3-1): las 20 fichas de capítulo con archivos de mapa, diseñadores y curiosidades del desarrollo con fuentes, en el orden del juego.
- Half-Life 1, armas (Z3-2): las 14 armas con ranura, munición máxima, daño por dificultad y curiosidades del desarrollo y del speedrun, con fuentes del SDK de Valve, `skill.cfg`, Combine OverWiki y SourceRuns; las fuentes de comunidad se marcan en la ficha.
- Half-Life 1, enemigos (Z3-3): 22 enemigos con origen, salud por dificultad y curiosidades del desarrollo, con fuentes de `skill.cfg`, el SDK de Valve y Combine OverWiki.
- Half-Life 1, personajes (Z3-4): 7 personajes con afiliación, voz, diseño y curiosidades del desarrollo, sin spoilers.
- Half-Life 1, lore (Z3-5): la historia completa, con la premisa visible y el resto oculto tras el botón de spoilers.
- Half-Life 1, easter eggs y curiosidades (Z3-6): 9 easter eggs y 10 curiosidades del desarrollo, las versiones y la recepción del juego.
- Opposing Force y Blue Shift (Z4): capítulos, armas y enemigos nuevos de Opposing Force, personajes, curiosidades y lore completo de las dos expansiones, y las apariciones en ellas de las fichas de Half-Life 1.
- Componentes compartidos (D2c): ruta de navegación (`Breadcrumb`) en todas las páginas interiores, cabecera de expediente (`DossierHeader`) en el hub, los apartados y las fichas (el ID de cada ficha se muestra como número de registro) y señal de sector (`SectorSign`) con desplegable en el hub. El primer juego se muestra como «Half-Life 1».
- Rediseño de las páginas de Valve: portada con la válvula, secciones numeradas con tubería y ficha técnica; línea de tiempo como línea de producción; `/universos` como acreditaciones de acceso; `/explorar` con índice de sectores y fichas con su color; páginas de Valve, créditos y 404 con el mismo lenguaje.
- Dependencias de diseño: `gsap` y `@gsap/react` (giro de la válvula y entrada de los expedientes) y `lenis` (scroll suave), usadas en la muestra `/muestra` y en la página del universo.

## [0.1.0] — 2026-10-23

Primera versión: el **esqueleto** completo. Todas las rutas y piezas existen, funcionan con datos de muestra y tienen pruebas. El diseño visual y el contenido completo llegan en las fases siguientes.

### Seguridad

- 2026-10-22: Next.js actualizado de 16.4.0 a 16.4.2 y `experimental.agentUpgrade` configurado como `"security"`, conservando las demás opciones. Verificados lint, tipos, formato, 26 pruebas, compilación y respuestas HTTP de producción.

### Añadido

- Opposing Force: los marines aliados pasan a personajes en cuatro clases (soldados, ametralladores, médicos e ingenieros) con su modelo y versión HD; Blue Shift: imágenes de Rosenberg, Simmons y Walter Bennet.
- 2026-10-23: proyectos cancelados como juegos con `status: "cancelled"` y su propio hub (apartados, lore y fichas como cualquier juego); el hub del juego base los lista y el del cancelado enlaza a su juego base. Primer proyecto: Half-Life para Dreamcast (PR #38).
- 2026-10-22: mods como juegos con `baseGameId` y su propio hub; `/universos` y la página del universo solo muestran juegos oficiales y el hub de cada juego lista sus mods. Primer mod: Sven Co-op (PR #36).
- 2026-10-22: campos propios por categoría: `Entry` es una unión discriminada por `category` (ranura y munición de las armas, capítulo de los mapas, afiliación de los personajes, origen de los enemigos) y la ficha muestra la sección «Datos» con `getEntryFacts()` (PR #34).
- 2026-10-22: página `/creditos` generada desde los datos, con las fuentes agrupadas por URL y dónde se usa cada una, y las imágenes con su crédito y licencia; enlazada desde el pie (PR #33).
- 2026-10-21: configuración de Claude Code del proyecto (`.claude/settings.json`): solo quedan activos los plugins compatibles con el aprendizaje guiado y la convención del proyecto; `.claude/settings.local.json` queda fuera de Git (PR #31).
- 2026-10-19: sección Valve: `/valve/historia` con la cronología completa, `/valve/personas/[personSlug]` con los dos fundadores y `/valve/steam`; la portada muestra los 3 últimos hitos y enlaza a las tres páginas; pruebas de integridad de hitos y personas (PR #29).
- 2026-10-14: página `/explorar` con una fila horizontal por categoría (`EntryRow`, `EntryCard`) y página `/explorar/[categorySlug]` con todas las fichas de cada categoría («Ver todo»); el enlace «Explorar» de la cabecera ya no da 404 (PR #28).
- 2026-10-14: pruebas de integridad de las relaciones (fichas existentes, sin autorrelaciones ni duplicados); etiquetas de relación sin género fijo («Usuarios», «Equipo», «Ubicaciones», «Presentes aquí»).
- 2026-10-14: relaciones entre fichas (`EntryRelation`, `getRelatedEntries()`) y bloque «Relacionado» en la ficha, en las dos direcciones; primeras relaciones: palanca → Gordon Freeman y Gordon Freeman → Black Mesa Inbound (PR #26).
- 2026-10-13: lore de Half-Life, Opposing Force y Blue Shift (`GameLore`, `getGameLore()`), con su página de apartado, la tarjeta «Lore» del hub como «Disponible» y dos pruebas de integridad (PR #24).
- 2026-10-13: fichas de muestra en todas las categorías (mapa, personaje, enemigo, curiosidad y easter egg) con apariciones en Opposing Force y Blue Shift (PR #23).
- 2026-10-12: pruebas de integridad de datos con Vitest (IDs y slugs únicos, referencias entre universos, juegos y fichas, fuentes e imágenes); `npm run check` las ejecuta (PR #21).
- 2026-10-12: comparador de imágenes original/HD (`ImageCompare`) en las fichas; las apariciones guardan `images.original` e `images.hd` (PR #20).
- 2026-10-12: imágenes por juego en las fichas (`MediaAsset`, `next/image`), con fuente, crédito y licencia; primera imagen: escopeta de Half-Life (PR #17 y #18).
- 2026-10-12: página 404 propia con enlaces a Inicio y Universos (PR #15).
- 2026-10-12: fichas (`Entry`) con las cuatro primeras armas de Half-Life, página de apartado `/universos/[universeSlug]/[gameSlug]/[sectionSlug]` y página de ficha `/fichas/[entrySlug]` con el tema del juego, «Aparece en» y fuentes. PR #14.
- 2026-10-12: README actualizado con el recorrido por niveles, los temas, el universo Half-Life completo, los proyectos cancelados y los mods famosos.
- 2026-10-11: tema visual propio por juego (Opposing Force y Blue Shift) mediante `GameTheme` (PR #11).
- 2026-10-11: hub de juego `/universos/[universeSlug]/[gameSlug]` con cabecera, fuentes y apartados «Próximamente»; los juegos de la página del universo enlazan a su hub. Incluye los tipos y datos de los apartados, `getGameBySlug()` y `getGameSections()`. PR #11.
- 2026-10-11: página `/universos/[universeSlug]` con la lista de juegos, 404 para universos inexistentes o «Próximamente» y tema visual de Half-Life mediante variables CSS (PR #10).
- 2026-10-10: tipos `Universe` y `Game`, datos de cinco universos y de los tres juegos de Half-Life, funciones de lectura, `UniverseCard` y página `/universos` (PR #9).
- 2026-10-09: sección «Historia de Valve» en la portada: tipos `Source` y `Milestone`, cinco hitos con fuentes, `getValveMilestones()` y componente reutilizable `Timeline` (PR #8).
- 2026-10-08: cabecera, pie y portada v1 sobre Valve y Steam (PR #3–#6).
- 2026-10-07: aplicación inicializada con Next.js 16.4.0, React 19.3.0, TypeScript estricto, Tailwind CSS 4, ESLint, Prettier y scripts `lint`, `typecheck`, `format:check` y `check`.
- 2026-10-07: CLAUDE.md y docs/STATUS.md incorporados al repositorio para compartir reglas y estado entre Claude, ChatGPT y Codex.
- Documentación inicial: README, instrucciones para agentes, arquitectura, changelog y roadmap.
- Definición del alcance inicial de Half-Life, Opposing Force y Blue Shift.
- Decisiones de organización por funcionalidades y criterios de aceptación para las primeras entregas.

### Cambiado

- Las imágenes de Half-Life 1 se rehacen desde los modelos 3D, con mejor luz; el visor 3D mantiene el arma centrada al girarla.
- 2026-10-23: `Game` es una unión discriminada por `status` (`released` con `releaseYear` o `cancelled` con `cancelledYear`); `getGameYearLabel()` muestra «1998» o «Cancelado en 2001» (PR #38).
- 2026-10-13: `vitest.config.ts` renombrado a `vitest.config.mts` para que Vite lo cargue como ESM y desaparezca su aviso.
- 2026-10-12: cada ficha guarda sus apariciones por juego (`appearances`) en lugar de `gameIds`, para tener resumen, imagen y, más adelante, estadísticas propias de cada juego (PR #16).
- 2026-10-07: nueva estructura del producto documentada: portada sobre Valve y Steam, sección Universos con paleta propia por saga y hub por juego (lore, mapas, armas, personajes, curiosidades, easter eggs), más un hub principal `/explorar` con buscador global y carruseles por categoría. Actualizados AGENTS, arquitectura y roadmap.
- 2026-10-07: actualizado el protocolo de continuidad y el alcance global de todos los juegos de Valve, conservando la primera fase de Half-Life y sus expansiones. Documentado que el repositorio actual solo tiene el README y falta inicializar la aplicación.
- 2026-10-01: documentada la convención BEM para las clases de CSS propias, su uso en React con CSS Modules y su convivencia con Tailwind. Actualizados README, instrucciones para agentes, arquitectura y roadmap. La aplicación de estilos en la web sigue pendiente.

### Corregido

- 2026-10-23: `<h3>` duplicado dentro del título de cada juego en la página del universo (PR #38).
- 2026-10-12: imágenes de las fichas (faltaba el archivo y había datos copiados de la escopeta en otras armas), nombre y enlace de las fichas en la página de apartado y fuentes que apuntaban a una página de desambiguación (PR #18).
- 2026-10-11: la clase del estado vacío de la página de universo (`universe-page-empty` → `universe-page__empty`) no existía en el CSS Module.
- 2026-10-08: `next.config.ts` aplicaba el loader de Tailwind a todos los `.css` y anulaba CSS Modules; la regla se limita a `globals.css` (PR #7).

## Publicaciones

Al publicar una versión, los cambios de «Sin publicar» se mueven a una sección con su número y su fecha (`AAAA-MM-DD`), que coincide con el tag de Git y la GitHub Release. No se copia cada commit ni se registran funciones planificadas como terminadas.

- `v0.1.0` (2026-10-23): esqueleto completo.
