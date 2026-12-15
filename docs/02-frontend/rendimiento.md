---
title: Rendimiento
aliases: [Performance, Presupuesto de JS]
tags: [area/frontend, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[animaciones]]", "[[sistema-de-diseno]]", "[[cloudflare-pages]]"]
---

# ⚡ Rendimiento

> [!abstract] Por qué importa el doble aquí
> Sin servidor que optimice imágenes ni HTML por visita, todo el trabajo pesado ocurre en el
> navegador del visitante con archivos que nosotros generamos. El rendimiento se diseña, no se mide
> al final.

## Presupuesto

| Recurso | Objetivo | Límite duro |
| --- | --- | --- |
| JS de la home | ≤ 120 KB gzip | 180 KB |
| Imagen individual | ≤ 200 KB | 400 KB |
| Fuentes | 2 familias (Slackey, Sofia Sans Condensed) | 2 |
| CSS | 1 hoja, tokens en `@theme` | 60 KB |
| Animaciones simultáneas | ≤ 3 por viewport | 6 |
| LCP (4G simulada) | ≤ 2.0 s | 2.5 s |

## Las tres palancas

```mermaid
graph LR
  A["1 · Menos JS"] --> R["Core Web Vitals"]
  B["2 · Menos bytes de imagen"] --> R
  C["3 · Sin bloqueo de render"] --> R

  A1["Server Components por defecto"] --> A
  A2["Client components hoja"] --> A
  A3["Animación CSS antes que JS"] --> A

  B1["images.unoptimized<br/>→ optimizar a mano"] --> B
  B2["SVG en vez de PNG"] --> B

  C1["next/font con display swap"] --> C
  C2["Sin <script> de terceros"] --> C

  style R fill:#166534,color:#fff
```

## 1. JavaScript

- `'use client'` solo en hojas interactivas, nunca en `app/layout.tsx` ni `app/page.tsx`.
- shadcn/ui ya separa primitivos: importa solo el que se usa (`@/components/ui/button`).
- Lucide hace tree-shaking: `import { ArrowRight } from "lucide-react"` (nunca `import * as`).
- GSAP se importa por submódulo (`gsap/ScrollTrigger`), no como bundle completo.
- Revisa el bundle tras un cambio grande:

```bash
rtk pnpm build      # salida compacta de next build
```

## 2. Imágenes

> [!danger] `next/image` no optimiza
> Con `images.unoptimized: true` el archivo se sirve tal cual. No hay WebP/AVIF automático ni
> `srcset` generado.

Reglas:

- Preferir SVG (logo, iconos, ilustraciones planas). Los SVG escalan sin pérdida y pesan KB.
- Si hace falta raster, exporta WebP ya comprimido y declara `width`/`height` para evitar CLS.
- Nunca uses un PNG de 2000 px mostrado a 400 px.
- `priority` solo en la imagen del hero (el resto, lazy por defecto del navegador).

## 3. Fuentes

La landing aloja Slackey y Sofia Sans Condensed con `next/font/local` y `font-display: swap`. Los
archivos y sus licencias están en `app/fonts/`.

## 4. Animación y scroll

- Nunca animes `top`, `left`, `width`, `height`. Usa `transform` y `opacity`.
- `will-change` puntual y retirado después; permanente degrada la composición.
- ScrollTrigger con `scrub` sobre 1-2 elementos; cada trigger es trabajo en cada frame.
- Respeta `prefers-reduced-motion` (también es rendimiento en gama baja).

→ [[animaciones]]

## Presupuesto del export estático

- Todo el HTML se sirve desde CDN: el TTFB no es el problema. El problema es **cuánto JS hay que
  descargar y ejecutar** antes de que la página responda.
- Cada sección que se vuelve client component suma. Si una sección solo necesita un botón
  interactivo, aísla ese botón en su propio componente cliente.

## Cómo verificar

```bash
pnpm build                # export estático
npx serve out             # sirve el artifact
# Lighthouse en el navegador sobre http://localhost:3000 (o el puerto de serve)
```

| Métrica | Dónde mirar | Acción si falla |
| --- | --- | --- |
| LCP | Lighthouse | Preload del hero, menos JS inicial |
| CLS | Lighthouse | `width`/`height` en imágenes, fuentes con swap |
| INP | DevTools Performance | Menos trabajo en handlers, animaciones más cortas |
| Peso JS | `out/_next/static/chunks` | Sacar `'use client'` de un ancestro |

## Relacionado

- [[animaciones]]
- [[sistema-de-diseno]]
- [[cloudflare-pages]]
