<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Reglas del proyecto (escritas a mano — no borrar)

Las secciones anteriores son generadas automáticamente por `next dev`. Esta no.

La fuente de verdad de este repositorio es `../AGENTS.md` (raíz de `landing/`): stack, restricciones
de export estático, uso de `graphify` y `rtk`, y convenciones de documentación.

- Documentación técnica: `Boards/Web/00-inicio/index-web.md` dentro del vault indicado en `../AGENTS.md`.
- Hosting: Cloudflare Pages con `output: "export"` → `out/`. Sin servidor en runtime.
- Ahorro de tokens: prefija comandos pesados con `rtk` (`rtk pnpm build`, `rtk rg`, `rtk read`).
- Arquitectura e impacto de cambios: `graphify query|path|explain|affected` antes de leer archivos.

## Pruebas de la landing

- Las pruebas unitarias de la aplicación deben mantener al menos 80 % de cobertura en líneas, ramas, funciones y sentencias.
- Cada flujo de usuario activo debe figurar en el inventario de Maestro y pasar su flujo web.
- Al terminar una feature, pregunta si se agrega o amplía una prueba de Maestro. Indica si una prueba existente ya cubre el cambio.

## Arquitectura Fluid Responsive

- Mobile first e Intrinsic Web Design: deja que el contenido y el ancho del componente definan el layout.
- Usa tokens Utopia-inspired con `clamp()` para tipografía, espacios, gutters, contenedores y umbrales estructurales; documenta por qué si agregas escala.
- Prioriza Grid/Flexbox, `min()`, `max()`, `minmax(0, 1fr)` y `aspect-ratio`; reserva media queries para cambios de estructura global y preferencias.
- Adapta componentes reutilizables con Container Queries. Mantén el contenido estático legible como mejora progresiva.
- Ancla escenas absolutas a un contenedor propio. `HeroScene` usa coordenadas relativas a su escena; no uses medidas del viewport para posicionar productos u órbitas.
- No ocultes overflow para encubrir layout roto. Revisa dimensiones angostas, panorámicas y el ancho máximo de 3840 px.
- Ejecuta `pnpm test:responsive` tras cambios de layout. Prueba 20 tamaños, es-MX/en-US, teclado, `prefers-reduced-motion` y órbita activa; capturas quedan en `output/playwright/responsive/`.
