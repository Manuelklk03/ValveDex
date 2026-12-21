# Brief de assets, lote 3 — protagonistas de dossier y mapas sin captura

Para pasar a Codex. Lo prepara Claude (2026-12-21); Manuel lo lanza y Claude integra lo que llegue. Complementa el [lote 2](assets-brief-2.md) (glifos por apartado, aún sin entregar). Origen: Manuel pide menos silueta repetida en los dossiers y salas de «Mapas» que no repitan la misma foto.

## Qué hay hoy (medido el 2026-12-21)

Fichas con imagen o modelo propio por juego y categoría (`con imagen / total`):

| Juego                           | Mapas       | Armas       | Enemigos    | Personajes  |
| ------------------------------- | ----------- | ----------- | ----------- | ----------- |
| Half-Life 1                     | 14/20       | 12/14       | 5/22        | 3/7         |
| Opposing Force                  | 13/14       | 9/17        | 8/24        | 6/13        |
| Blue Shift                      | 9/9         | 0/9         | 0/11        | 3/10        |
| Decay                           | 0/10        | 0/10        | 0/13        | 3/9         |
| Half-Life 2                     | 13/14       | 11/11       | 20/21       | 10/12       |
| Episode One / Two               | 5/5 y 7/7   | 0/8 y 1/9   | 1/20 y 2/19 | 0/10 y 1/10 |
| Alyx                            | 0/11        | 2/6         | 1/9         | 1/4         |
| Team Fortress Classic           | 0/13        | 0/12        | -           | 0/10        |
| Team Fortress 2                 | 0/28        | 3/35        | 0/8         | 9/15        |
| Left 4 Dead / 2                 | 0/6 y 0/14  | 2/10 y 1/36 | 5/7 y 1/17  | 4/5 y 4/11  |
| Portal / Portal 2               | 0/4 y 0/14  | 3/3 y 2/11  | 1/1 y 2/3   | 1/4 y 3/11  |
| Counter-Strike 1.6              | 0/14        | 0/20        | -           | 0/8         |
| Condition Zero / Deleted Scenes | 0/18 y 0/13 | 0/6 (DS)    | 0/2 y 0/1   | 0/10 y 0/12 |
| Counter-Strike: Source          | 0/13        | 20/20       | -           | 7/7         |
| Global Offensive / CS2          | 0/17 y 0/12 | 0/40 y 0/40 | -           | 0/7 y 0/61  |

Las armas, enemigos y personajes con modelo de juego instalado los resuelve Claude con sus conversores y capturas propias (no se pide a Codex). Este lote cubre lo que no se puede fotografiar: lo que no tiene modelo y las portadas de sala.

## Lote 3A — figura protagonista de dossier (7 piezas)

Figura de cuerpo entero, **de pie**, vista frontal o de tres cuartos suave, en el mismo dibujo de línea que los iconos de `public/images/icons/` (`gordon-hev.webp`, `hunter.webp`, `barney.webp`). Sustituye a la silueta que hoy se repite en el dossier y en las salas del hub.

| Archivo (destino `public/images/icons/`) | Juego               | Figura                                                                                              | Evitar                                     |
| ---------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `gordon-standing.webp`                   | Half-Life 1         | Gordon Freeman con el traje HEV, palanca apoyada en la mano derecha                                 | Misma pose que `gordon-hev.webp`           |
| `shephard-standing.webp`                 | Opposing Force      | Adrian Shephard con uniforme de la HECU y el subfusil colgado, sin casco                            | Mismos rasgos que el marine genérico       |
| `alyx-standing.webp`                     | Alyx                | Alyx Vance con los guantes de gravedad levantados                                                   | La pistola del icono actual                |
| `dog-standing.webp`                      | Episode One         | Dog, el robot, de pie sobre las patas traseras                                                      | Pose de ataque                             |
| `kleiner-standing.webp`                  | Half-Life 2         | Isaac Kleiner con bata, gafas y su headcrab con collar a los pies                                   | Calavera de la Ciudad 17                   |
| `sven-coop-emblem.webp`                  | Sven Co-op          | Emblema: dos siluetas de científico y guardia espalda con espalda, círculo                          | Logotipo del mod                           |
| `dreamcast-emblem.webp`                  | Half-Life Dreamcast | Emblema: un mando de Dreamcast visto de frente con su cable enrollado formando un círculo alrededor | Logotipo de Sega, lambda y cualquier letra |

## Lote 3B — plano de mapa por juego sin captura (9 piezas)

Para la sala «Mapas» de los juegos sin capturas propias (no instalados o sin forma de arrancarlos). Un **plano de línea** del lugar más reconocible del juego, no una captura ni un renderizado: vista cenital o en corte, como una lámina técnica.

| Archivo (destino `public/images/maps/`)                  | Juego                 | Plano                                                                                 |
| -------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------- |
| `plan-half-life-decay.webp`                              | Decay                 | Planta del laboratorio de Materiales Anómalos con las dos salas de Gina y Colette     |
| `plan-half-life-alyx.webp`                               | Alyx                  | Corte del edificio de la Ciudad 17 con la azotea, un balcón y el sótano               |
| `plan-team-fortress-classic.webp`                        | Team Fortress Classic | Planta de una base de captura de bandera con dos fortalezas enfrentadas               |
| `plan-left-4-dead.webp`                                  | Left 4 Dead           | Planta de un refugio con puerta, ventanas tapiadas y una ruta de evacuación           |
| `plan-counter-strike.webp`                               | Counter-Strike 1.6    | Planta cenital de un mapa de desactivación con dos zonas de bomba                     |
| `plan-counter-strike-condition-zero.webp`                | Condition Zero        | Planta de una misión de entrenamiento con el recorrido de los bots                    |
| `plan-counter-strike-condition-zero-deleted-scenes.webp` | Deleted Scenes        | Planta de una misión de campaña con tres objetivos marcados con círculos, sin números |
| `plan-counter-strike-global-offensive.webp`              | Global Offensive      | Planta cenital de un mapa de dos zonas con puntos de aparición T y CT                 |
| `plan-counter-strike-2.webp`                             | Counter-Strike 2      | Misma idea con un mapa de tres pasillos, más limpio y con menos detalle               |

Los planos son **originales de ValveDex**: no copian un mapa oficial al detalle, solo su idea (dos zonas, tres pasillos). Evitar texto, cifras y logotipos.

## Especificaciones comunes

- Dibujo de línea de un solo trazo negro, sin rellenos grandes, sombras ni degradados, sobre **fondo transparente** (alfa). Se permiten rellenos negros pequeños y sólidos solo en pelo, pupilas y juntas; nunca superficies grandes. La web lo tiñe con el color del juego (`mask-image`).
- **WebP con alfa sin pérdida.** Figuras (3A): 1016 px de alto, ancho proporcional, hasta 200 KB. Planos (3B): 1200 × 800 px, hasta 120 KB.
- Grosor de trazo constante dentro de cada familia: unos 14 px en las figuras (1016 px de alto) y unos 11 px en los planos (800 px de alto), el mismo grosor relativo. Mismo nivel de detalle que los iconos de `public/images/icons/`.
- Sin texto, números ni letras. Sin logotipos ni marcas de ningún juego ni de Sega.
- Silueta reconocible a 8 rem de alto (figuras) y a 12 rem de ancho (planos).
- Alt: vacío. Son decorativos.

## Procedencia

Generados por Codex para ValveDex, sin copiar material de Valve. Cada archivo se anota en `docs/STATUS.md` con la fecha y el nombre del lote.

## Criterio de rechazo

Se rechaza y se vuelve a pedir cualquier pieza que (el lote 3 ya se entregó en parte el 2026-12-21; los marcadores de los planos usan círculos y banderines, nunca las letras T y CT):

- repita el dibujo de otra o de un icono existente;
- lleve texto, números, letras o logotipos;
- tenga rellenos, degradados o grosores distintos al resto;
- no se lea a 8 rem (figuras) o 12 rem (planos), o pase del peso máximo;
- sea de otro tamaño.

## Entrega

Una carpeta `lote-3/` con las 16 piezas y un `README` de una línea por archivo. Si alguna no sale con la calidad de los iconos actuales, que lo diga en lugar de entregarla. Al integrarlas, Claude copia las figuras a `public/images/icons/` y los planos a `public/images/maps/`, con el id del juego en el nombre, y las conecta: la figura sustituye al icono del dossier (`dossier-art.ts`) y el plano a la silueta de la sala de «Mapas» (`get-section-glyphs.ts`). Las pruebas fijan que cada plano pertenece a un juego y mide 1200 × 800.

## Estado (2026-12-21)

Entregado e integrado: las 7 figuras y los 9 planos (Codex, tarea `task-mxxgb5ss` y repaso `task-mxxh63uf` de gordon, alyx y dreamcast). Los planos viven en `public/images/maps/plan-<id del juego>.webp` (los de Alyx y Deleted Scenes se renombraron al id real del juego). Las figuras sustituyen la silueta del dossier en Half-Life 1, Opposing Force, Episode One, Half-Life 2 y Alyx; los emblemas de Sven Co-op y Dreamcast ocupan el hueco de su cabecera, que no tenía arte.
