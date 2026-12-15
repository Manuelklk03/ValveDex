# Brief de assets, lote 2 — glifos de apartado

Para pasar a Codex. Lo prepara Claude (2026-12-15); Manuel lo lanza y Claude integra lo que llegue. Origen: el interior de cada juego repite la silueta del juego (por ejemplo Gordon Freeman cuatro o cinco veces en el hub de Half-Life 1) en las salas que no tienen una imagen propia: Lore, Curiosidades, Easter eggs, Modos y Equipos. Decisión de Manuel (2026-12-15): **un glifo por apartado, teñido por juego**.

## Qué se pide

Nueve glifos de línea, uno por tipo de apartado. La web los tiñe con el color de cada juego (`mask-image`), así que el color no importa, solo la forma. El mismo glifo vale para todos los juegos; lo que cambia entre juegos es el color y el material de la sala.

| Archivo (destino `public/images/glyphs/`) | Apartado     | Idea                                                                                | Evitar                               |
| ----------------------------------------- | ------------ | ----------------------------------------------------------------------------------- | ------------------------------------ |
| `section-lore.webp`                       | Lore         | Expediente abierto con una hoja suelta y un sello circular                          | Personajes, calaveras, letras        |
| `section-maps.webp`                       | Mapas        | Plano plegado con una cuadrícula, una ruta discontinua y una chincheta              | Brújulas náuticas, globos terráqueos |
| `section-weapons.webp`                    | Armas        | Una pistola, un cargador y una caja de munición dispuestos como bodegón de armero   | Armas reconocibles de un solo juego  |
| `section-characters.webp`                 | Personajes   | Credencial con foto en blanco (silueta genérica de cabeza y hombros) y cordón       | Rasgos de un personaje concreto      |
| `section-enemies.webp`                    | Enemigos     | Retícula sobre una silueta de criatura genérica, con una anotación de ficha técnica | Criaturas de un juego concreto       |
| `section-trivia.webp`                     | Curiosidades | Lupa sobre un engranaje y una nota adhesiva                                         | Signos de interrogación              |
| `section-easter-eggs.webp`                | Easter eggs  | Un huevo con una grieta y una llave dentro                                          | Huevos de Pascua con lazo o colores  |
| `section-modes.webp`                      | Modos        | Un tablero con tres fichas y una flecha de ronda, como esquema de partida           | Marcadores con texto                 |
| `section-teams.webp`                      | Equipos      | Dos banderines enfrentados sobre un mismo mástil y una línea de reparto             | Colores de un equipo concreto        |

## Especificaciones

- **Dibujo de línea** de un solo trazo negro, sin relleno ni sombras ni degradados, sobre **fondo transparente** (alfa).
- **WebP con alfa, 1000 × 1000 px exactos** (cuadrado, glifo centrado con unos 60 px de margen). Peso máximo **60 KB** cada uno.
- Mismo grosor de trazo en los nueve (unos 14 px a 1000 px), mismas esquinas y mismo nivel de detalle: tienen que parecer un solo juego de iconos. Referencia de estilo: los iconos que ya existen en `public/images/icons/` (`gordon-hev.webp`, `hunter.webp`, `glados.webp`).
- Sin texto, números ni letras dentro del dibujo. Sin logotipos ni marcas de ningún juego.
- Silueta reconocible a tamaño pequeño (se usan desde 6 rem hasta unos 26 rem de alto).
- Alt: vacío. Son decorativos y el nombre del apartado ya va al lado.

## Zona segura

La sala pinta el glifo a la derecha de la franja, a unos 26 rem de alto como máximo, y el texto queda a la izquierda. El dibujo debe quedar dentro del cuadrado y sin pegar a los bordes.

## Procedencia

Generados por Codex para ValveDex, sin referencias a material de Valve. Cada archivo se anota en `docs/STATUS.md` con la fecha y el nombre del lote.

## Criterio de rechazo

Se rechaza y se vuelve a pedir cualquier glifo que:

- repita el dibujo de otro apartado o se parezca a un icono de juego existente;
- lleve texto, números o letras;
- tenga rellenos, degradados o grosores distintos al resto del juego de iconos;
- no se lea a 6 rem, o pase de 60 KB;
- sea de otro tamaño distinto de 1000 × 1000.

## Entrega

Una carpeta `lote-2/` con los nueve archivos y un `README` de una línea por archivo. Si algún dibujo no sale con la calidad de los actuales, que lo diga en lugar de entregarlo. Al integrarlos, Claude los copia a `public/images/glyphs/` sin renombrarlos; el código ya los recoge y, hasta que lleguen, cada sala usa el dibujo del juego como hasta ahora.
