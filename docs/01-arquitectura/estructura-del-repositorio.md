---
title: Estructura del repositorio
aliases: [Árbol de carpetas, Dónde está cada cosa]
tags: [area/arquitectura, tipo/referencia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[vision-general]]", "[[stack]]", "[[convenciones]]"]
---

# 🌳 Estructura del repositorio

> [!info] Raíz de trabajo
> El repositorio `landing/` contiene los archivos de agente en la raíz y la aplicación Next.js
> en el subdirectorio `pideloenchinga-com/`. **Todos los comandos de pnpm se ejecutan ahí.**

## Árbol

```
landing/
├── AGENTS.md                 ← fuente de verdad para agentes
├── CLAUDE.md                 ← delta para Claude Code
├── CODEX.md                  ← delta para Codex CLI
├── graphify-out/             ← grafo del código (generado, no se edita)
└── pideloenchinga-com/       ← la aplicación
    ├── app/
    │   ├── layout.tsx        RootLayout: fuentes, metadata, <html>
    │   ├── page.tsx          Home (server component)
    │   ├── globals.css       Tailwind + tokens de shadcn
    │   └── favicon.ico
    ├── components/
    │   ├── ui/               shadcn/ui copiados (button, card, sheet…)
    │   └── react-bits/       React Bits copiados (AnimatedContent…)
    ├── lib/
    │   └── utils.ts          cn() para componer clases
    ├── public/               SVG estáticos servidos tal cual
    ├── docs/                 ← este vault de Obsidian
    ├── components.json       config del CLI de shadcn y registries
    ├── next.config.ts        output: "export" + images.unoptimized
    ├── tsconfig.json         strict, alias @/* → raíz del proyecto
    ├── eslint.config.mjs
    └── package.json
```

> [!warning] Frontera crítica
> `app/`, `components/`, `lib/` y `public/` son parte del build. `docs/` y `graphify-out/` **no**:
> se excluyen del despliegue y no deben importarse desde código de aplicación.

## Dónde va cada cosa nueva

| Quiero… | Va en | Por qué |
| --- | --- | --- |
| Una sección de la landing | `app/page.tsx` o `components/sections/` | Mantiene `page.tsx` legible |
| Un primitivo de UI | `components/ui/` vía CLI de shadcn | Regenerable y consistente |
| Un componente animado de React Bits | `components/react-bits/` | Aísla código de terceros copiado |
| Un hook compartido | `hooks/` | Alias `@/hooks` ya declarado en `components.json` |
| Un helper puro | `lib/` | Sin JSX, testeable, sin `'use client'` |
| Un asset gráfico | `public/` si es estático; inline JSX SVG si necesita animarse | Ver [[sistema-de-diseno]] |
| Una nota técnica | `docs/` | Ver [[convenciones]] |

## Alias de importación

`tsconfig.json` mapea `@/*` → raíz del proyecto, no `src/`. Así que:

```ts
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import AnimatedContent from "@/components/react-bits/AnimatedContent"
```

> [!tip] Regla
> Nunca uses rutas relativas largas (`../../../components/...`). El alias existe para que mover
> archivos no rompa imports.

## Archivos de agente

Los tres archivos comparten la misma base y no deben contradecirse → [[agentes]].

## Relacionado

- [[vision-general]]
- [[flujo-de-render]]
- [[agentes]]
