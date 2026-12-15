---
title: Flujo de render
aliases: [De JSX a HTML, RSC e hidratación]
tags: [area/arquitectura, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[vision-general]]", "[[rendimiento]]", "[[animaciones]]"]
---

# 🔄 Flujo de render

> [!abstract] Idea clave
> En export estático, los Server Components se ejecutan **una vez, durante el build**, y su salida
> es HTML plano. Los Client Components añaden JS para hidratar. No hay render en servidor por
> petición porque no hay servidor.

## De fuente a archivo

```mermaid
flowchart TD
  A["app/page.tsx<br/>Server Component"] --> B["next build"]
  B --> C{"¿Tiene 'use client'?"}
  C -->|No| D["HTML renderizado en build<br/>0 KB de JS propio"]
  C -->|Sí| E["HTML + chunk JS<br/>se hidrata en el navegador"]
  D --> F["out/index.html"]
  E --> F
  F --> G["Cloudflare Workers Static Assets CDN"]
  G --> H["Navegador: parsea → pinta → hidrata"]
  H --> I["Motion / GSAP toman el control"]

  style D fill:#166534,color:#fff
  style E fill:#7c2d12,color:#fff
```

## Qué ocurre, paso a paso

1. **Build.** Next compila TSX, resuelve los imports de Tailwind y ejecuta cada Server Component.
2. **Prerender.** Cada ruta produce su `.html` (y `.txt` de payload para navegación cliente).
3. **Export.** Los archivos se escriben en `out/`. Ahí termina la participación de Next.
4. **CDN.** Cloudflare sirve `out/` con caché en el borde.
5. **Hidratación.** El navegador descarga los chunks de los Client Components y los conecta al DOM.
6. **Animación.** Motion y GSAP arrancan después de la hidratación → [[animaciones]].

## Consecuencias prácticas

> [!danger] No funciona en el build
> - `cookies()`, `headers()`, `searchParams` leídos en servidor.
> - Server Actions, Route Handlers que dependan de `Request`.
> - `redirects`, `rewrites`, `headers` en `next.config.ts`.
> - `fetch` con `cache: 'no-store'` esperando datos frescos en cada visita.
> - Cualquier `dynamic = 'force-dynamic'`.

> [!tip] Sí funciona
> - Datos traídos en build (`fetch` cacheado, import de JSON, MDX local).
> - Estado, eventos y animación en Client Components.
> - Datos en vivo desde el navegador hacia APIs externas o Workers de Cloudflare.

## Contrato de un componente

```tsx
// Server por defecto: sin JS en el navegador. Preferido.
export default function Hero() {
  return <section>{/* markup estático */}</section>
}

// Client solo si hay interactividad real.
'use client'
export function MobileMenu() {
  return <Sheet>{/* ... */}</Sheet>
}
```

> [!warning] Regla del borde
> `'use client'` se propaga hacia abajo: todo lo que importe un client component se vuelve cliente.
> Por eso los componentes interactivos deben ser **hojas** del árbol, no envoltorios de página.

## Dónde encaja la animación

```mermaid
sequenceDiagram
  participant B as Build
  participant N as Navegador
  participant M as Motion
  participant G as GSAP

  B->>B: renderiza HTML con estado final visible
  N->>N: pinta HTML (contenido ya legible)
  N->>M: hidrata componentes con 'use client'
  M->>M: anima entrada / estado / gestos
  N->>G: useGSAP() registra ScrollTrigger
  G->>G: anima según posición de scroll
```

El HTML inicial muestra el estado final para que el contenido sea legible sin JS (y para SEO).
La animación **oculta y revela** después de hidratar; nunca al revés.

## Relacionado

- [[rendimiento]]
- [[animaciones]]
- [[ADR-0001-exportacion-estatica]]
