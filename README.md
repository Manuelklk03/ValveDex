<h1 align="center">λ ValveDex</h1>

<p align="center">
  <strong>Una enciclopedia interactiva de Valve y sus juegos, en español e inglés.</strong><br />
  <a href="https://valvedex.vercel.app">valvedex.vercel.app</a>
</p>

<p align="center">
  <a href="https://github.com/Manuelklk03/ValveDex/actions/workflows/ci.yml"><img src="https://github.com/Manuelklk03/ValveDex/actions/workflows/ci.yml/badge.svg?branch=main" alt="Estado de CI" /></a>
  <a href="https://sonarcloud.io/dashboard?id=Manuelklk03_ValveDex"><img src="https://sonarcloud.io/api/project_badges/measure?project=Manuelklk03_ValveDex&amp;metric=alert_status" alt="Quality Gate de SonarCloud" /></a>
  <img src="https://img.shields.io/badge/versi%C3%B3n-1.0.0-F7AA61" alt="Versión 1.0.0" />
</p>

![Portada de ValveDex: el recorrido 3D por una fábrica de Valve](docs/assets/readme/portada.webp)

## Qué es

ValveDex reúne la historia de Valve y el contenido de sus juegos: lore, mapas, armas, personajes, enemigos, curiosidades y easter eggs, con las fuentes de cada dato. Muchas fichas se pueden tocar: modelos 3D sacados de los juegos, comparador original/HD, inspección de armas en primera persona y skins.

| Cinco sagas | 22 juegos | 1.200 fichas |
| :---: | :---: | :---: |
| Half-Life, Portal, Team Fortress, Counter-Strike y Left 4 Dead | con expansiones, mods y un proyecto cancelado | 475 mapas, 208 armas, 161 personajes, 98 enemigos |

Es un proyecto personal de fans, sin ánimo de lucro y sin relación oficial con Valve.

## Capturas

| La historia y la gente de Valve | El archivero de sagas |
| :---: | :---: |
| ![Historia de Valve como línea de años](docs/assets/readme/historia.webp) | ![Lista de universos con las portadas de cada juego](docs/assets/readme/universos.webp) |

| Un mundo por juego | Fichas con modelos del juego |
| :---: | :---: |
| ![Hub de Half-Life con sus salas](docs/assets/readme/hub.webp) | ![Ficha de un arma con su visor](docs/assets/readme/ficha.webp) |

| Inventario de guantes | Buscador con filtros |
| :---: | :---: |
| ![Guantes de Global Offensive inspeccionándose en primera persona](docs/assets/readme/guantes.webp) | ![Explorar fichas por categoría y universo](docs/assets/readme/explorar.webp) |

En el móvil:

<p align="center">
  <img src="docs/assets/readme/movil-universos.webp" alt="Universos en un móvil" width="30%" />
  <img src="docs/assets/readme/movil-hub.webp" alt="Hub de un juego en un móvil" width="30%" />
  <img src="docs/assets/readme/movil-ficha.webp" alt="Ficha en un móvil" width="30%" />
</p>

## Cómo se recorre

```text
Portada (Valve)  →  Universos  →  Universo  →  Juego  →  Apartado  →  Ficha
/                   /universos    /half-life   /half-life  /armas     /fichas/palanca
```

- **Portada:** un recorrido con scroll por una fábrica en 3D, con salas de Historia, Gente, Hardware y Steam y un archivero con un cajón por saga.
- **Universo y juego:** cada saga y cada juego tienen su paleta, materiales, entrada animada y apartados propios (equipos y modos en los multijugador).
- **Fichas:** expediente con datos, apariciones, relaciones y fuentes, y visor según el caso.
- **En todo momento:** buscador con `Ctrl + K`, página `/explorar` con filtros, cambio de idioma, música por saga (se puede silenciar) y `/creditos`.

## Tecnologías

| Área | Qué se usa |
| --- | --- |
| Aplicación | Next.js 16 (App Router), React 19, TypeScript estricto |
| Estilos | CSS Modules con BEM, variables por tema y Tailwind CSS |
| 3D y movimiento | Three.js con React Three Fiber y drei, GSAP, Lenis |
| Calidad | Vitest, ESLint, Prettier, SonarCloud y GitHub Actions |
| Entrega | Vercel y una imagen de Docker |

Los modelos, texturas y animaciones se convierten desde los juegos instalados con los conversores de [`scripts/`](scripts/) (GoldSrc, Source y Source 2 a glTF).

## Ejecutar en local

Hace falta Node.js 24 y npm.

```bash
git clone https://github.com/Manuelklk03/ValveDex.git
cd ValveDex
npm ci
npm run dev
```

Abre <http://localhost:3000>. Con Docker: `docker compose up --build`.

| Comando | Para qué |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` y `npm run start` | Compilar y servir producción |
| `npm run check` | Lint, tipos, formato y pruebas |

## Cómo está organizado

```text
src/app        rutas (app/[lang]: español sin prefijo, inglés en /en)
src/features   una carpeta por funcionalidad (catálogo, juegos, universos, Valve…)
src/data       los datos de juegos y fichas
src/domain     tipos
scripts        conversores de modelos y utilidades
docs           estado, arquitectura, roadmap y decisiones de diseño
```

Se trabaja con GitHub Flow: una rama por cambio y Pull Request a `main`, que está protegida. Más en [Estado](docs/STATUS.md), [Arquitectura](docs/architecture.md), [Roadmap](docs/roadmap.md) y [CHANGELOG](CHANGELOG.md).

## En marcha y pendiente

- Guantes y brazos propios de Counter-Strike 2, y pinturas de guantes.
- Cosméticos, burlas y pinturas de guerra de Team Fortress 2.
- Animaciones de correr y atacar en las fichas de personajes y enemigos.
- Más capturas dentro del juego y contenido con fuentes.

La web publicada puede ir por detrás de `main`: se despliega a mano.

## Fuentes y derechos

Cada hito, juego y ficha enlaza a sus fuentes (Wikipedia, Combine OverWiki, las wikis oficiales y los archivos de los juegos), y [`/creditos`](https://valvedex.vercel.app/creditos) las reúne junto a las imágenes, modelos y música.

Los juegos, marcas, modelos, texturas, imágenes y bandas sonoras pertenecen a Valve Corporation y a sus respectivos titulares. El código propio todavía no tiene licencia elegida; cualquiera que se añada no se aplicará a esos materiales.

¿Has visto un error? [Propón una corrección](https://valvedex.vercel.app/colaborar).

## Autor

**Manuel Casinos Pérez** · [GitHub](https://github.com/Manuelklk03) · [LinkedIn](https://www.linkedin.com/in/manuel-casinos-perez/)
