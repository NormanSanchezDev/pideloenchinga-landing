# pideloenchinga-com

Landing de una página para PideloEnChinga. Next.js (App Router) exportado como sitio estático y
publicado en **Cloudflare Pages**.

## Requisitos

- Node.js LTS (fija `NODE_VERSION` en Cloudflare Pages; local: 26.15.0)
- pnpm 12+ (`packageManager` en `package.json`)

## Comandos

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # export estático → out/
pnpm preview      # sirve out/ como lo verá Cloudflare
pnpm lint
```

> [!IMPORTANT] `pnpm start` ya no existe
> `next start` necesita un servidor y este proyecto usa `output: "export"`. Para revisar el sitio
> construido usa `pnpm preview` (sirve `out/`).

## Stack

| Área | Tecnología |
| --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript |
| Estilos | Tailwind CSS 4 (configuración en CSS) |
| Componentes | shadcn/ui + React Bits |
| Animación | Motion · GSAP + ScrollTrigger |
| Iconos / ilustración | Lucide · SVG |
| Hosting | Cloudflare Pages (export estático) |

## Documentación

El vault de documentación técnica vive en [`docs/`](./docs) y se abre como vault de Obsidian.
Empieza por [`docs/00-inicio/index.md`](./docs/00-inicio/index.md).

- Arquitectura y por qué del export estático → `docs/01-arquitectura/`
- Stack, diseño, animación, rendimiento → `docs/02-frontend/`
- Despliegue y checklist → `docs/05-despliegue/`
- Uso de graphify y rtk → `docs/04-herramientas/`

## Despliegue

```bash
pnpm build
npx wrangler pages deploy out --project-name=<proyecto>
```

En Cloudflare Pages: build command `pnpm build`, output directory `out`, root directory `/`.
Detalle y problemas típicos en `docs/05-despliegue/cloudflare-pages.md`.

## Para agentes de IA

- Raíz del proyecto: `../AGENTS.md` (fuente de verdad), más `../CLAUDE.md` o `../CODEX.md`.
- Antes de leer archivos: `graphify query "…"` (grafo en `../graphify-out/`).
- Salidas de shell compactas: prefija con `rtk`.
