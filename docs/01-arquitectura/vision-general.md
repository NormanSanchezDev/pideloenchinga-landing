---
title: Visión general
aliases: [Arquitectura, Cómo encaja todo]
tags: [area/arquitectura, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[index]]", "[[estructura-del-repositorio]]", "[[flujo-de-render]]", "[[cloudflare-pages]]"]
---

# 🏗️ Visión general

> [!abstract] Resumen
> Una landing de una sola página construida con Next.js (App Router) y exportada como sitio
> estático. No hay backend propio, ni base de datos, ni API routes: el contenido se compila y
> Cloudflare Workers Static Assets sirve archivos. La única interactividad es de navegador.

## Contexto del sistema

```mermaid
graph LR
  DEV["Desarrollador / agente"] -->|"pnpm dev"| LOCAL["localhost:3000<br/>Next dev server"]
  DEV -->|"pnpm build"| OUT["out/<br/>HTML + CSS + JS"]

  OUT -->|"git push"| REPO["Repositorio Git"]
  REPO -->|"CI build"| CF["Cloudflare Workers Static Assets"]
  CF -->|"CDN global"| USER["Visitante"]

  USER -->|"hidrata"| UI["UI estática + islas<br/>interactivas"]
  UI -->|"Motion · GSAP"| UI

  style OUT fill:#166534,color:#fff
  style CF fill:#7c2d12,color:#fff
```

## Las tres capas

| Capa | Qué hace | Dónde vive |
| --- | --- | --- |
| **Build** | Compila TS/TSX, resuelve Tailwind y genera HTML por ruta | `next build` → `out/` |
| **Entrega** | CDN de Cloudflare sirve los archivos y cachea | Cloudflare Workers Static Assets |
| **Runtime** | Hidratación de client components + animaciones | Navegador del visitante |

> [!warning] Lo que no existe
> No hay capa de servidor en runtime. Cualquier idea que la necesite (formularios con POST propio,
> feed dinámico, sesión, A/B test en servidor) requiere un servicio externo como Worker o Functions
> de Cloudflare, y entonces **deja de ser export estático puro**. → [[ADR-0001-exportacion-estatica]]

## Principios de diseño

1. **El build es el producto.** Si `out/` no se genera limpio, no hay deploy. Los errores se
   atrapan en CI, no en producción.
2. **JS es deuda.** Cada `'use client'` añade bundle. Solo lo usa lo que necesita interactuar.
3. **Animación al servicio del mensaje.** Si una animación no guía la lectura ni refuerza la
   jerarquía, no entra. → [[animaciones]]
4. **Componentes propios, no cajas negras.** shadcn/ui y React Bits se copian al repo y se editan;
   no se parchea `node_modules`.
5. **Una fuente de verdad por tema.** Stack en [[stack]], despliegue en [[cloudflare-pages]],
   convenciones en [[convenciones]].

## Ciclo de una iteración

```mermaid
sequenceDiagram
  participant Dev as Desarrollador
  participant GF as graphify
  participant RTK as rtk
  participant Next as Next dev
  participant CF as Cloudflare Workers Static Assets

  Dev->>GF: graphify query "¿quién usa X?"
  GF-->>Dev: nodos + ruta de llamadas
  Dev->>RTK: rtk grep "patrón"
  RTK-->>Dev: coincidencias comprimidas
  Dev->>Next: edita + pnpm dev
  Next-->>Dev: HMR
  Dev->>Next: pnpm build (verifica out/)
  Dev->>CF: push → CI build → deploy
```

## Relacionado

- [[estructura-del-repositorio]]
- [[flujo-de-render]]
- [[ADR-0001-exportacion-estatica]]
- [[stack]]
