---
title: Animaciones
aliases: [Motion, GSAP, Cuándo animar]
tags: [area/frontend, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[stack]]", "[[sistema-de-diseno]]", "[[rendimiento]]", "[[flujo-de-render]]"]
---

# 🎬 Animaciones

> [!abstract] Regla única
> **Motion** para lo que depende del estado de un componente. **GSAP + ScrollTrigger** para lo que
> depende de la posición del scroll o de una timeline compleja. Nunca ambos sobre la misma
> propiedad del mismo elemento.

## Árbol de decisión

```mermaid
flowchart TD
  Q1{"¿La animación depende<br/>del scroll?"}
  Q1 -->|Sí| G1["GSAP + ScrollTrigger"]
  Q1 -->|No| Q2{"¿Es una secuencia<br/>coordinada de varios elementos?"}
  Q2 -->|Sí| G2["GSAP timeline"]
  Q2 -->|No| Q3{"¿Está ligada a estado,<br/>gesto o montaje?"}
  Q3 -->|Sí| M1["Motion"]
  Q3 -->|No| Q4{"¿Es hover / foco /<br/>cambio simple?"}
  Q4 -->|Sí| C1["CSS transitions<br/>vía Tailwind"]
  Q4 -->|No| N["No animes"]

  style G1 fill:#166534,color:#fff
  style G2 fill:#166534,color:#fff
  style M1 fill:#1e3a8a,color:#fff
  style C1 fill:#7c2d12,color:#fff
```

> [!tip] Orden de preferencia
> CSS > Motion > GSAP. Cuanto menos JS, mejor. Una transición de 150 ms en CSS no necesita
> librería ni hidratación.

## Entrada y órbita del hero

CSS coordina la caída del teléfono, el fundido escalonado y la levitación de los productos.
Motion actualiza la órbita en una isla cliente mientras el mouse está cerca del teléfono y
durante el regreso a las posiciones de reposo. La escala y el orden de capas indican si cada
producto pasa por delante o por detrás. Con movimiento reducido, el hero aparece completo y fijo.

El topbar usa Motion para interpolar el ancho visual del cristal y la posición de los controles al compactarse. El estado inicial se aplica sin animación y con movimiento reducido los cambios son inmediatos.

## Motion — `motion/react`

Para entrada al montar, `AnimatePresence`, layout y gestos.

```tsx
'use client'
import { motion } from "motion/react"

export function FadeIn({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}
```

Cuándo sí:

- Aparición de secciones al entrar en viewport (`whileInView`).
- Menú que se abre/cierra (`AnimatePresence`).
- Reordenación de listas (`layout`).
- Feedback a un clic.

Cuándo no: pinning, scrub de una timeline de 10 pasos, animación de trazos SVG con sincronía fina.

## GSAP + ScrollTrigger

Para scroll-linked: parallax, pin de secciones, progreso dibujado, timelines encadenadas.

```tsx
'use client'
import { useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function PinHero() {
  const scope = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.to(".hero-layer", {
        yPercent: -20,
        ease: "none",
        scrollTrigger: {
          trigger: scope.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      })
    },
    { scope },
  )

  return (
    <div ref={scope}>
      <div className="hero-layer" />
    </div>
  )
}
```

> [!danger] Errores que rompen el build o el scroll
> - Llamar `gsap.registerPlugin` dentro del componente y en cada render.
> - Olvidar `useGSAP` y usar `useEffect`: los ScrollTrigger se acumulan y el scroll se degrada.
> - Importar `gsap/ScrollTrigger` en un Server Component (no hay `window`).
> - Animar `top/left/width` en lugar de `transform`/`opacity`.
> - No usar `{ scope }`: los selectores de texto se escapan al documento entero.

## Contrato de calidad

| Requisito | Cómo se cumple |
| --- | --- |
| El contenido se ve sin JS | Animación parte de estado final visible o usa `initial={false}` en SSR |
| Respeta `prefers-reduced-motion` | `useReducedMotion()` de Motion, `gsap.matchMedia()` en GSAP |
| No bloquea la lectura | Duraciones 300-700 ms, sin delays en cadena > 1 s |
| Se limpia | `useGSAP` revierte contextos; `whileInView` con `once: true` |
| No rompe el scroll | Sin `overflow: hidden` en `body` heredado de una animación |

```tsx
// Motion
const reduce = useReducedMotion()
const y = reduce ? 0 : 16

// GSAP
const mm = gsap.matchMedia()
mm.add("(prefers-reduced-motion: no-preference)", () => { /* animar */ })
```

## Presupuesto

- GSAP + ScrollTrigger añaden peso real: solo en las páginas/secciones que lo usan.
- Un componente animado = un `'use client'`. No conviertas `page.tsx` en cliente entero.
- React Bits ya trae GSAP o Motion según el componente; revisa qué importa antes de sumar otro.

→ [[rendimiento]]

## Relacionado

- [[rendimiento]]
- [[sistema-de-diseno]]
- [[flujo-de-render]]
