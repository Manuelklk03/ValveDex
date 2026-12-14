# Biblia de identidad — ValveDex

Estado: borrador de la fase 2 del diseño final (2026-12-14), pendiente de la aprobación de Manuel (puerta 2). Está escrita a partir de lo que ya hay en el código y de las dos muestras aprobadas (Mapas de Half-Life 1 y de Portal). Lo que aún no existe va marcado como **propuesta**; nada de eso se implementa hasta que Manuel lo apruebe.

La fuente de verdad de los valores sigue siendo el código ([DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) dice dónde vive cada cosa). Este archivo es el contrato por saga: qué debe reconocerse y cuándo se da una saga por terminada.

## Qué cuenta como identidad

Cambiar color, luz o acento no cierra la identidad de una saga. Cada universo y cada juego se define con estas diez dimensiones:

1. **Promesa fan:** qué mundo tiene que sentir quien entra.
2. **Paleta:** acento de marca, segundo color y luz de cada juego.
3. **Fondo y material:** de qué está hecho el sitio (papel, lona, chapa, cristal).
4. **Rótulos:** cómo llama el juego a sus salas y apartados.
5. **Iconografía:** el dibujo de línea de cada juego y sus emblemas.
6. **Objetos:** las piezas que protagonizan (modelo 3D, render o captura).
7. **Composición:** cómo se consulta cada apartado, que sale de la estructura de su contenido.
8. **Gesto:** la interacción propia de la saga (entrada animada, cursor, selector).
9. **Assets:** lo que existe, su procedencia y lo que falta.
10. **Aceptación:** cuándo está lista (ver la matriz al final).

## Reglas que salen de las dos muestras

Lo que Half-Life 1 (registro de incidentes) y Portal (panel de cámaras) tienen en común, y lo que se exige a las demás sagas:

1. **La composición nace del contenido.** El registro de Half-Life 1 existe porque sus mapas son 20 capítulos con varios archivos cada uno; el panel de Portal, porque sus mapas son tramos de cámaras. No se rediseña un apartado si su contenido no pide otra forma de consulta.
2. **Una presentación es un componente alimentado por fichas.** Se elige por juego y apartado en `src/data/section-presentations.ts`; lo que no aparece usa la rejilla de serie.
3. **Solo se muestra lo que se sabe.** Portal no tiene la mecánica de cada cámara en los datos, así que el panel no finge ese dato ni lo rellena con «por revisar».
4. **Enlace de fila entera y captura no interactiva.** La captura nunca intercepta el clic; el enlace cubre el elemento.
5. **Atajos para el teclado.** Un índice largo lleva un enlace «Saltar el índice», y el destino muestra foco visible.
6. **Todo funciona sin movimiento ni hover.** El movimiento acompaña y nunca condiciona el contenido.
7. **Vuelta al sitio.** La ficha vuelve al juego y al apartado de origen (`?juego=` y `?apartado=`), y Atrás recupera el punto de lectura.

## Half-Life (ocho juegos)

| Dimensión        | Estado                                                                                                                                                                                                                                                                                                                                    |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Promesa fan      | Archivo físico y señalética de las instalaciones: Black Mesa, la HECU, la Alianza.                                                                                                                                                                                                                                                        |
| Paleta           | Marca: acento HEV `#f39a2e`, segundo `#ece4d6`. Luz por juego: HL1 `#f39a2e`, Opposing Force `#9bd23c`, Blue Shift `#8a8aff`, Decay `#b79cf0`, HL2 `#f28a1b`, Episode One `#8fd0e6`, Episode Two `#6fcf7a`, Alyx `#00d4ff`.                                                                                                               |
| Fondo y material | Un material por juego en dossier, hub y apartados (papel de calibración, lona, banda azul, cartel de hormigón, directiva de la Alianza, hoja topográfica).                                                                                                                                                                                |
| Rótulos          | Voz propia por juego (`section-banner-voices.ts`): Sala/Sectores/Armero/Personal (HL1), Anexo/Intendencia/Filiación/Hostiles (Opposing Force), Puesto/Vigilancia/Taquilla/Credenciales (Blue Shift)…                                                                                                                                      |
| Iconografía      | Dibujos de línea de Manuel y del lote 1 (`public/images/icons/`, mapeados en `universe-art.ts`): lambda, Gordon, marine de la HECU, Barney, Gina y Colette, calavera C17, Ciudadela, Hunter, hormiga león, pistola de Alyx.                                                                                                               |
| Objetos          | Palanca, arma gravitatoria, zombine, Hunter y el resto de renders y `.glb` propios; parejas original/HD en Half-Life 1.                                                                                                                                                                                                                   |
| Composición      | **Hecho:** Mapas de Half-Life 1 como registro de incidentes por capítulos. **Propuesta:** el mismo patrón con el vocabulario de cada juego para sus mapas (Opposing Force: zona de operaciones por capítulo; Blue Shift: vigilancia por sector); armas, personajes y enemigos conservan la rejilla hasta que su contenido pida otra cosa. |
| Gesto            | Entrada animada propia por juego: ascensor, persiana, compuerta, monitor, tajo, destello, energía vortigaunt y rejilla.                                                                                                                                                                                                                   |
| Assets           | Capturas de capítulo (cuatro capítulos de HL1 sin captura; Alyx y Decay sin ellas), renders con procedencia en `/creditos`.                                                                                                                                                                                                               |
| Aceptación       | Se entra, se encuentra una pieza y se vuelve en los ocho juegos, con teclado, sin hover y con movimiento reducido.                                                                                                                                                                                                                        |

## Portal (dos juegos)

| Dimensión        | Estado                                                                                                                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Promesa fan      | Aperture Science: cámaras de prueba, paneles blancos, naranja y azul.                                                                                                                                              |
| Paleta           | Marca: acento azul `#3fa9f5`, segundo naranja `#ff9d1f`. Luz: Portal `#ff9a1f`, Portal 2 `#56c8ff`.                                                                                                                |
| Fondo y material | Portal: papel claro con cuadrícula fina y paneles. Portal 2: ruinas oscuras con vegetación y geles.                                                                                                                |
| Rótulos          | Voz propia en `section-banner-voices.ts` para Portal y Portal 2.                                                                                                                                                   |
| Iconografía      | Pistola de portales, cubo, Wheatley y GLaDOS.                                                                                                                                                                      |
| Objetos          | Dispositivo de portales, torreta, Chell, Atlas y P-body, cubo.                                                                                                                                                     |
| Composición      | **Hecho:** Mapas de Portal como panel de cámaras por tramos. **Propuesta:** Portal 2 con un panel por capítulo y los cursos cooperativos aparte; la mecánica de cada cámara solo cuando haya una fuente que la dé. |
| Gesto            | Dos portales que se abren con el cursor (`PortalField`) y entrada atravesando un portal.                                                                                                                           |
| Assets           | Sin capturas de capítulo; la mecánica por cámara está pendiente (Portal Wiki devolvió 429).                                                                                                                        |
| Aceptación       | Igual que Half-Life, más: ningún dato de cámara sin fuente.                                                                                                                                                        |

## Team Fortress (dos juegos)

| Dimensión        | Estado                                                                                                                                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Promesa fan      | Cartel retro de Mann Co.: RED contra BLU y, en Mann vs. Machine, GRAY.                                                                                                                                                               |
| Paleta           | Marca: acento rojo `#e8665f`, segundo azul `#5b8fcb`. Team Fortress 2 `#e8665f`; Classic `#f68f87` (comparten acento: deuda registrada en `knownGaps`).                                                                              |
| Fondo y material | Team Fortress 2: papel crema con medios tonos y franja RED/BLU. Classic: lona oliva.                                                                                                                                                 |
| Rótulos          | Voz propia en `section-banner-voices.ts` para Classic y 2; apartados Equipos, Clases, Armas, Mapas, Modos y Enemigos (solo robots y jefes).                                                                                          |
| Iconografía      | Mercenarios de Team Fortress 2 y dibujo propio de Classic; los círculos de Classic siguen siendo dibujos, no su logotipo.                                                                                                            |
| Objetos          | Los nueve mercenarios (RED y BLU), minigun, lanzacohetes y llave inglesa.                                                                                                                                                            |
| Composición      | **Propuesta:** Clases como una cartelera donde cada clase es un cartel de reclutamiento, en lugar de rejilla. Los datos de rol (ataque, defensa, apoyo) no están en el repositorio: antes de usarlos hay que traerlos de una fuente. |
| Gesto            | Selector de clase en el dossier (`ClassPicker`), selector de equipo y entrada por las puertas de reaparición.                                                                                                                        |
| Assets           | Renders de los nueve mercenarios; sin imágenes de modos ni equipos; GRAY sin imágenes de mercenarios.                                                                                                                                |
| Aceptación       | Se elige equipo y clase, se encuentra una pieza y se vuelve, con teclado y sin hover.                                                                                                                                                |

## Left 4 Dead (dos juegos)

| Dimensión        | Estado                                                                                                                                                               |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Promesa fan      | Refugio oscuro: hormigón, cinta de cuarentena y supervivientes frente a infectados.                                                                                  |
| Paleta           | Marca: acento verde `#8db03c`, segundo rojo sangre `#c43d2e` (solo detalles). Luz: Left 4 Dead `#9cc24a`, Left 4 Dead 2 `#b6d44f` (ocre).                            |
| Fondo y material | Pared de refugio oscura con cinta de cuarentena; el segundo juego, atardecer del Sur profundo con cinta ocre.                                                        |
| Rótulos          | Voz propia en `section-banner-voices.ts`; apartados Supervivientes, Infectados, Armas, Campañas y Modos.                                                             |
| Iconografía      | Supervivientes de cada juego.                                                                                                                                        |
| Objetos          | Witch (Left 4 Dead) y Jockey (Left 4 Dead 2) en el dossier; infectados, escopeta automática, bomba de tubo y sartén.                                                 |
| Composición      | **Propuesta:** Campañas como una ruta de evacuación, con sus capítulos en orden. Depende de que cada campaña tenga sus capítulos en los datos (hay que comprobarlo). |
| Gesto            | Linterna que sigue al cursor en el dossier y entrada por la puerta de seguridad del refugio.                                                                         |
| Assets           | Los modos no tienen imagen; los nombres de cinco mapas no se pudieron comprobar contra los archivos del juego.                                                       |
| Aceptación       | Igual que las demás sagas; la linterna no debe restar contraste al texto.                                                                                            |

## Counter-Strike (seis juegos)

| Dimensión        | Estado                                                                                                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Promesa fan      | Seis épocas de un mismo conflicto: cada juego tiene su ambiente (Dust, camuflaje, archivo, acero, CT contra T, mirilla).                                                                                      |
| Paleta           | Marca: acento acero `#8fa1b2`, segundo caqui `#c2b280`. Luz: 1.6 `#dcb65a`, Condition Zero `#9fc24e`, Deleted Scenes `#7fdca0`, Source `#9db2c6`, Global Offensive `#f0a23a`, Counter-Strike 2 `#6ab6ff`.     |
| Fondo y material | Arena de Dust, camuflaje, monitor de archivo, acero y cristal frío, azul y naranja de CT y T.                                                                                                                 |
| Rótulos          | Voz propia por juego en `section-banner-voices.ts`; apartados Bandos, Unidades u Operadores, Armas, Mapas y Modos. Deleted Scenes es una campaña: Misiones y Escuadra.                                        |
| Iconografía      | Un dibujo de línea por juego, repetido en todas las salas del hub.                                                                                                                                            |
| Objetos          | AK-47 y el resto de armas de Counter-Strike: Source; 56 operadores de Counter-Strike 2 (sin imagen).                                                                                                          |
| Composición      | **Propuesta:** Armas como menú de compra, agrupadas por categoría de compra. El precio y la categoría de compra no están en los datos: hay que traerlos del juego instalado o de una fuente antes de usarlos. |
| Gesto            | Entrada propia por juego (`dust`, `camo`, `archive`, `steel`, `versus`, `scope`); el menú de compra está previsto, no hecho.                                                                                  |
| Assets           | Salas del hub sin captura propia (solo Counter-Strike: Source tiene capturas); operadores sin imagen.                                                                                                         |
| Aceptación       | Igual que las demás; cada juego se distingue por material y entrada, no solo por color.                                                                                                                       |

## Orden de extensión propuesto (fase 4)

1. Resto de Half-Life: Opposing Force, Blue Shift, Decay, Half-Life 2, los episodios y Alyx.
2. Portal completo (Portal 2).
3. Team Fortress.
4. Left 4 Dead.
5. Counter-Strike.

Una saga por PR, sin dejar ninguna rota en `main`, y con los assets que falten pedidos a Codex con un brief cerrado.

## Decisiones que necesito de Manuel (puerta 2)

1. ¿La biblia describe bien lo que quieres reconocer en cada saga?
2. ¿Aprobada la regla «la composición nace del contenido» y el registro `section-presentations`?
3. ¿El orden de extensión es el que quieres, o prefieres empezar por otra saga?
4. Las propuestas de composición de Team Fortress (cartelera de clases), Left 4 Dead (ruta de evacuación) y Counter-Strike (menú de compra) necesitan datos que hoy no están: ¿las investigo con fuente antes de diseñar, o prefieres otra forma de consulta?
