# Claude — ValveDex

@AGENTS.md
@docs/STATUS.md
@docs/workflow.md

Las reglas comunes y el estado se mantienen en los archivos importados.
Consulta `docs/architecture.md` y `docs/roadmap.md` cuando la tarea lo requiera.
Comprueba los archivos reales antes de continuar y actualiza `docs/STATUS.md` al cerrar la tarea.

En Claude web, adjunta también los archivos referenciados y el código relevante: las importaciones de Claude Code no sustituyen a los adjuntos de un chat web.

## Plugins de Claude Code en ValveDex

`.claude/settings.json` decide qué plugins están activos en el proyecto (y pone `ponytail` en `lite`). Si un plugin pide otra forma de trabajar, mandan `AGENTS.md` y el modo guiado: Manuel escribe el código y el asistente explica.

- **`grill-me`:** úsalo por iniciativa propia antes de un paso que defina datos o rutas nuevas (por ejemplo, campos por categoría, proyectos cancelados y mods, el buscador de `/explorar`). Haz las preguntas que cambien el diseño, no las de rutina, y apunta en `STATUS.md` lo que Manuel decida.
- **`antislop`:** úsalo por iniciativa propia para revisar textos visibles (portada, fichas, lore, README) y las páginas nuevas antes de cerrar un paso. Entrega los hallazgos como cambios guiados, con líneas exactas.
- **Skills de diseño (fase de diseño, desde el 2026-10-23):** `frontend-stack` es el director: decide qué skill lidera cada parte (dirección visual, tipografía, color, movimiento) y resuelve los conflictos entre ellas. Apoyan `impeccable`, `frontend-design`, `emil-design-eng`, `taste`, `ui-ux-pro-max` e `imagegen-skills` (referencias visuales y recursos). Sus propuestas se entregan como pasos guiados: Manuel escribe el código.
- **Dependencias de diseño:** permitidas GSAP, Lenis, React Bits, shadcn/ui y Three.js + React Three Fiber (+ drei), pero **cada una se instala en el paso en el que se usa por primera vez**, explicando para qué sirve. Nada se instala «por si acaso».
- **Estilos:** los componentes propios siguen con CSS Modules + BEM. Los componentes de shadcn/ui usan sus utilidades de Tailwind tal cual; sus colores salen de las mismas variables CSS de los temas. Detalle en `docs/architecture.md`.
- **`andrej-karpathy-skills` y `ponytail` (lite):** cambios mínimos y sin adornos, pero nunca a costa de las explicaciones.
- **`claude-code-setup`:** solo para revisar la configuración de Claude Code.
- **Skills de 3D, animación, rendimiento, accesibilidad, navegador e investigación (2026-12-10):** hay una tabla de qué skill usar en cada caso en [docs/workflow.md](docs/workflow.md#skills-disponibles-y-cuándo-usarlas-actualizado-el-2026-12-10). Úsalas por iniciativa propia cuando la tarea las pida (por ejemplo `threejs` y `chrome-devtools-mcp:memory-leak-debugging` al tocar el mapa 3D, `gsap-performance` al animar, `anthropic-skills:deep-research` para contenido con fuentes, `interrupt-ui` y `choreograph` en las entradas animadas, `accessibility-compliance:wcag-audit-patterns` al revisar teclado y lectores de pantalla, `modern-web-guidance` antes de escribir HTML o CSS a medida) y, como siempre, mandan `AGENTS.md` y el modo guiado. Las revisiones de Codex tienen su propia tabla de skills (`review-agent`, `handoff`, `imagegen`…).
- **`web-layers` (2026-12-15):** biblioteca global de referencias de diseño. Aquí **solo se usa si Manuel lo pide expresamente**; entonces vale para referencias de composición, interacción y tipografía de la identidad por saga (máximo cinco por bloque, con el principio que se toma de cada una). Nunca lidera el diseño ni sustituye la identidad de una saga. No añade dependencias, cuentas ni servicios de pago, y todo lo que se incorpore se anota en [docs/recursos-externos.md](docs/recursos-externos.md). Manuel escribe el código.
- **`premium-frontend-orchestrator` (2026-12-15):** no se usa. Es un segundo router que duplica a `frontend-stack` y sus perfiles (landing, SaaS, comercio) no encajan con la identidad por saga.
- **`taste`, `ui-ux-pro-max` y los estilos prefabricados (`minimalist-ui`, `high-end-visual-design`, `industrial-brutalist-ui`):** solo de consulta, nunca como líder: uniformarían las cinco sagas. Las skills de WebGL y shaders (`shaders-cursor-ripples`, `webgl-3d-object`, `webgl-landing-steering`) quedan descartadas: la intro, el scroll y el mapa están cerrados y el interior no necesita 3D.

Siguen desactivados en el proyecto `caveman`, `superpowers` y `claude-mem`, porque recortan las explicaciones o imponen otro flujo. Fase actual: **diseño** (ver [docs/roadmap.md](docs/roadmap.md#fase-de-diseño-después-del-esqueleto)).
