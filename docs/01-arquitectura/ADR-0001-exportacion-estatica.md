---
title: ADR-0001 — Exportación estática para Cloudflare Workers
aliases: [ADR 1, Decisión de hosting]
tags: [area/arquitectura, tipo/adr, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[vision-general]]", "[[cloudflare-pages]]", "[[stack]]"]
---

# 📜 ADR-0001 — Exportación estática para Cloudflare Workers

| Campo | Valor |
| --- | --- |
| Estado | **Aceptado** |
| Fecha | 2026-12-15 |
| Decisor | Product Owner (norman) |
| Consecuencia | Restricción dura sobre todo el resto del proyecto |

## Contexto

La landing de PideloEnChinga es contenido de marketing de una sola página, sin autenticación ni
datos por usuario. Se quiere hosting barato, rápido a nivel global y sin operación de servidor.
Cloudflare Workers Static Assets ofrece CDN y HTTPS para la landing en el plan gratuito. GitHub Actions automatiza el deploy después de fusionar un pull request en `release`.

Next.js, por defecto, asume un runtime Node (o edge) para SSR, ISR, Server Actions e
Image Optimization. Nada de eso está disponible en un sitio estático.

## Decisión

Compilar el sitio con `output: "export"` y publicar el directorio `out/` con Wrangler en Cloudflare Workers Static Assets. Esta opción reemplaza el destino Pages previsto para la primera versión y conserva el contrato del export estático.

```ts
// next.config.ts
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
}
```

Y **desactivar** las features incompatibles que el scaffold traía activas:

```diff
- cacheComponents: true,
- partialPrefetching: true,
```

> [!danger] Incompatibilidad oficial
> La documentación de Next.js (v16.5.1, `node_modules/next/dist/docs/app/guides/static-exports.md`)
> dice literalmente: *«Cache Components and Partial Prefetching are not yet supported with static
> exports. Disable `cacheComponents` and `partialPrefetching` when using `output: 'export'`.»*
> No los vuelvas a activar en este proyecto.

## Alternativas consideradas

```mermaid
graph TD
  Q["¿Cómo servimos la landing?"] --> A["Cloudflare Workers Static Assets<br/>export estático"]
  Q --> B["Cloudflare Pages<br/>next-on-pages (edge SSR)"]
  Q --> C["Vercel"]
  Q --> D["VPS propio"]

  A --> A1["✅ gratis · CDN global · cero runtime"]
  A --> A2["❌ sin SSR, sin API routes"]

  B --> B1["✅ SSR disponible"]
  B --> B2["❌ runtime edge · límites de bundle · complejidad"]

  C --> C1["✅ cero fricción Next"]
  C --> C2["❌ coste y lock-in"]

  D --> D1["✅ control total"]
  D --> D2["❌ operación, TLS, escalado"]
```

| Opción | Coste | Complejidad | Encaje con landing |
| --- | --- | --- | --- |
| **Cloudflare Workers Static Assets** | 0 € | Baja | ✅ Elegida |
| `next-on-pages` (edge SSR) | 0 € | Alta | ❌ SSR que no necesitamos |
| Vercel | € | Muy baja | ❌ coste innecesario |
| VPS | € + tiempo | Alta | ❌ operación innecesaria |

## Consecuencias

### Positivas

- Deploy inmutable: el artifact es el sitio. Rollback = redeploy de un commit anterior.
- Sin superficie de ataque de servidor: no hay Node en producción.
- Caché de CDN para todo el HTML; TTFB mínimo.
- Coste cero a la escala actual.

### Negativas / límites aceptados

- **Sin SSR ni ISR.** El contenido se actualiza solo al reconstruir.
- **Sin Server Actions ni API routes.** Cualquier formulario necesita un endpoint externo
  (Cloudflare Worker, Formspree, Resend vía Worker…).
- **Sin `next/image` optimizado.** `images.unoptimized: true` es obligatorio; el peso de las
  imágenes es responsabilidad nuestra → [[rendimiento]].
- **Sin middleware, redirects ni headers** gestionados por Next. Se hacen en `_headers` /
  `_redirects` de Static Assets.
- **Sin `cookies()`, `headers()` ni `searchParams`** en servidor.

### Obligaciones que genera

1. `next build` debe producir `out/` sin warnings de features dinámicas.
2. `pnpm start` **no aplica**: no hay servidor. Para revisar el artifact se sirve `out/` con un
   servidor local de Wrangler (`pnpm preview`).
3. Variables `NEXT_PUBLIC_*` se incrustan en build time; cambiarlas exige redeploy.
4. Toda animación y todo dato en vivo se resuelve en el navegador → [[flujo-de-render]].

## Verificación

```bash
cd pideloenchinga-com
pnpm build          # debe crear out/
ls out/index.html   # existe
```

Si el build falla por una feature dinámica, la decisión no se cambia: se cambia el código.

## Relacionado

- [[cloudflare-pages]]
- [[flujo-de-render]]
- [[checklist-pre-despliegue]]
