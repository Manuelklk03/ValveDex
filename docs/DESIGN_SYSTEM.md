# Sistema de diseño multinivel — ValveDex

Estado: fase 3 del rediseño integral (arquitectura temática), empezada el 2026-12-07. La portada y el recorrido 3D quedan fuera de este rediseño: solo se optimizarán antes de la v1.0.

## Idea

Cada página resuelve su identidad visual combinando niveles, de lo general a lo particular. Cada nivel sobrescribe al anterior y lo que no define lo hereda:

```text
Global (globals.css)
└── Universo   src/data/universe-palettes.ts + universeThemes
    └── Juego      gameThemes (colores, luz y suelo de mundo, salas, cabecera)
        └── Apartado   sectionThemes (p. ej. el lore no usa cabecera de apartado)
            └── Detalle de ficha (por categoría: pendiente de mover al registro)
```

Un juego no hereda la apariencia de otro del mismo universo: solo la del universo, y puede sobrescribirla entera.

## Dónde vive cada cosa

| Qué                                                                                      | Dónde                                                          |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Tipos (`ThemeColors`, `WorldTheme`, `UniverseThemeDef`, `GameThemeDef`, `ResolvedTheme`) | `src/domain/theme.ts`                                          |
| Valores: qué universos son mundo, colores/luz/suelo/salas/cabecera por juego             | `src/data/themes.ts`                                           |
| Paleta de marca de cada saga (nivel universo)                                            | `src/data/universe-palettes.ts`                                |
| Resolución y utilidades (`resolveTheme`, `isWorldUniverse`, `worldStyle`)                | `src/features/theme/resolve-theme.ts`                          |
| Rótulos del dossier (etiqueta, sello, borde)                                             | `src/features/games/dossier-looks.ts`                          |
| Entrada animada de cada juego                                                            | `src/features/games/dossier-transitions.ts`                    |
| Texturas de fondo de cada juego (composición, no color)                                  | `src/features/games/components/game-theme.module.css`          |
| Material del dossier de cada juego                                                       | `src/features/games/components/game-dossier.module.css`        |
| Composición propia de un apartado (registro de incidentes, panel de cámaras)             | `src/data/section-presentations.ts` y `getSectionPresentation` |
| Biblia de identidad por saga (contrato, no código)                                       | [identity-bible.md](identity-bible.md)                         |

## Cómo se aplica

- `GameTheme` pone los colores del juego como variables CSS en línea (`--background`, `--foreground`, `--surface`, `--border`, `--muted`, `--accent`); sin colores propios hereda los del universo que ya puso `UniverseTheme`.
- Las páginas de mundo (hub, apartado y ficha) llaman a `resolveTheme` y ponen `--world-light` y `--world-floor` con `worldStyle`; `world-theme.module.css` solo conserva el ambiente que cambia con el scroll.
- Las decisiones de composición salen del tema resuelto: el tono de las salas (`rooms`: claras en Portal, de cartel en TF2) y el tono de la cabecera de apartado (`banner`: claro en Portal, oscuro en Half-Life, ninguna en el resto ni en el lore).

## Cómo añadir un juego o un universo

1. Universo nuevo: paleta en `universe-palettes.ts` y, si tiene mundo, entrada en `universeThemes`.
2. Juego nuevo: entrada en `gameThemes` con colores propios y, en un mundo, `world.light` (y `world.floor` si no usa el suelo de serie); rótulos en `dossier-looks.ts` y entrada en `dossier-transitions.ts`.
3. Las pruebas de `src/features/theme` y `world-hub.test.ts` exigen luz propia y contraste AA.

## Reglas que comprueban las pruebas

- Todo tema apunta a un universo o juego real y sus colores son hexadecimales.
- Cada juego oficial de un universo con mundo tiene luz propia legible sobre las salas.
- Los juegos oficiales de un mismo universo no comparten acento, salvo la deuda registrada en `knownGaps` (Team Fortress Classic y 2).

## Pendiente (siguientes pasos del rediseño)

- Imágenes propias de Counter-Strike: sus salas del hub están vacías (solo Source tiene capturas y modelos).
- Gesto interactivo propio de Counter-Strike (menú de compra) y cabecera de apartado táctica.
- Cabeceras de apartado por juego en Team Fortress, Left 4 Dead y Counter-Strike (Half-Life y Portal ya tienen la suya: `section-banner-voices.ts` y `section-banner.module.css`) y nivel de «detalle de ficha» por categoría dentro del registro.
- Extender las composiciones propias de apartado (`section-presentations.ts`) al resto de sagas, según la biblia de identidad una vez aprobada.
- Mover al registro las texturas (`game-theme.module.css`) y la tipografía por juego.
