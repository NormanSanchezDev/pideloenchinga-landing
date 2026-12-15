---
title: Stack técnico
aliases: [Dependencias, Versiones]
tags: [area/frontend, tipo/referencia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[index]]", "[[sistema-de-diseno]]", "[[animaciones]]", "[[cloudflare-pages]]"]
---

# 🧱 Stack técnico

> [!abstract] Resumen
> Next.js + TypeScript + Tailwind 4, componentes copiados (shadcn/ui, React Bits), animación con
> Motion y GSAP, iconos Lucide, publicados como sitio estático en Cloudflare Workers Static Assets.

## Capas

```mermaid
graph TB
  subgraph "Build time"
    NX["Next.js 16.5.1<br/>App Router · RSC"]
    TS["TypeScript 5<br/>strict"]
    TW["Tailwind CSS 4.3.3<br/>CSS-first"]
    EB["ESLint 10<br/>eslint-config-next"]
  end

  subgraph "Componentes"
    SH["shadcn/ui<br/>radix-nova · 9 primitivos"]
    RB["React Bits<br/>registry @react-bits"]
    LC["Lucide<br/>iconos"]
    SVG["SVG propios<br/>ilustraciones"]
  end

  subgraph "Movimiento"
    MO["Motion 15<br/>motion/react"]
    GS["GSAP 3.15<br/>+ ScrollTrigger"]
    RG["@gsap/react<br/>useGSAP"]
  end

  subgraph "Entrega"
    EX["output: export"]
    OUT["out/"]
    CF["Cloudflare Workers Static Assets"]
  end

  NX --> TW
  NX --> SH
  SH --> LC
  RB --> MO
  RB --> GS
  GS --> RG
  TS --> NX
  NX --> EX --> OUT --> CF

  style CF fill:#7c2d12,color:#fff
  style EX fill:#166534,color:#fff
```

## Versiones instaladas

| Tecnología | Paquete | Versión | Rol |
| --- | --- | --- | --- |
| Framework | `next` | 16.5.1 | App Router, RSC, export estático |
| Lenguaje | `typescript` | ^5 | Tipado estricto |
| Runtime UI | `react` / `react-dom` | 19.3.1 | Render e hidratación |
| Estilos | `tailwindcss` | 4.3.3 | Utilidades, config en CSS |
| Compilador CSS | `@tailwindcss/turbopack` | 4.3.3 | Loader de Tailwind en Turbopack |
| Componentes | `shadcn` (CLI) | 4.24.1 | Copia componentes a `components/ui/` |
| Primitivos | `radix-ui` | ^1.8.4 | Accesibilidad y comportamiento |
| Utilidades de clase | `cn` | ^0.5.2 | Merge de clases (reemplazo de clsx+tw-merge) |
| Animación CSS | `tw-animate-css` | ^1.4.0 | Keyframes de utilidad para shadcn |
| Animación declarativa | `motion` | 15.0.2 | Montaje, estado, gestos |
| Animación imperativa | `gsap` | 3.15.1 | Timelines, ScrollTrigger |
| Puente React para GSAP | `@gsap/react` | 2.1.2 | `useGSAP` con cleanup |
| Iconos | `lucide-react` | ^1.91.0 | Set de iconos tree-shakeable |
| Lint | `eslint` | ^10 | `eslint-config-next` |
| Gestor | `pnpm` | 12.29.0 | Instalación y scripts |

> [!warning] Versiones fijas en el lockfile
> `pnpm-lock.yaml` es la verdad. Si actualizas Next o Tailwind, lee primero
> `node_modules/next/dist/docs/` — este Next tiene cambios de breaking respecto a versiones
> anteriores, y los agentes tienden a escribir APIs obsoletas.

## Responsabilidades (y lo que NO hace cada una)

| Tecnología | Sí | No |
| --- | --- | --- |
| **Next.js** | Rutas, RSC, build, export | Servir en runtime (no hay servidor) |
| **Tailwind 4** | Utilidades, tokens vía `@theme` | `tailwind.config.ts` (ya no se usa; es CSS-first) |
| **shadcn/ui** | Base accesible de UI | Ser dependencia de `node_modules` — el código es del repo |
| **React Bits** | Efectos de texto, reveals, fondos | Ser un paquete npm versionado — también se copia |
| **Motion** | `whileInView`, `AnimatePresence`, layout animations | Animación compleja de scroll con pinning |
| **GSAP** | Timelines, ScrollTrigger, pin, scrub | Animaciones de estado simples (infla el bundle) |
| **Lucide** | Iconos de UI | Ilustraciones grandes o arte de marca |
| **SVG propio** | Ilustraciones y blobs de marca | Iconografía repetible (para eso Lucide) |

## Comandos

```bash
cd pideloenchinga-com

pnpm dev                 # servidor de desarrollo (Turbopack)
pnpm build               # export estático → out/
pnpm preview            # generar y servir el artifact con Wrangler
pnpm lint                # ESLint

# Añadir un primitivo de shadcn
pnpm dlx shadcn@latest add dialog

# Añadir un componente de React Bits
pnpm dlx shadcn@latest add @react-bits/SplitText-TS-TW
```

> [!danger] `pnpm start` no funciona
> El script `start` ejecuta `next start`, que necesita un servidor. Con `output: "export"` no hay
> servidor que arrancar. Usa un servidor estático sobre `out/`.

## Reglas de dependencias

1. **Una librería por problema.** No se instala otro motor de animación ni otra librería de UI.
2. **Nada de dependencias que requieran servidor** (ORM, auth de servidor, SDKs de Node).
3. **Antes de añadir un paquete**, comprueba que funcione en cliente y pese poco. El bundle es
   presupuesto cerrado → [[rendimiento]].
4. **Nada de `latest` a ciegas** en un stack con breaking cambios: comprueba docs de la versión.

## Relacionado

- [[sistema-de-diseno]]
- [[animaciones]]
- [[rendimiento]]
- [[cloudflare-pages]]
