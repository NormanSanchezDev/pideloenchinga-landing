---
title: rtk — proxy de CLI con salida compacta
aliases: [rtk, Rust Token Killer, Ahorro de tokens]
tags: [area/herramientas, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[graphify]]", "[[agentes]]", "[[rendimiento]]"]
---

# 🪚 rtk — proxy de CLI con salida compacta

> [!abstract] Qué hace
> Envuelve comandos de shell y filtra la salida antes de que llegue al contexto del agente:
> quita progreso, artefactos ASCII, bordes de tablas y repetición. El agente ve lo mismo que
> necesita, con una fracción de los tokens.

## Cómo funciona

```mermaid
flowchart LR
  A["rtk <cmd>"] --> B["Ejecuta el comando real"]
  B --> C["Salida cruda<br/>miles de líneas"]
  C --> D["Filtro por tipo<br/>grep · next · lint · pnpm"]
  D --> E["Salida compacta<br/>decenas de líneas"]
  E --> F["Contexto del agente"]

  G["rtk gain"] -.->|"mide el ahorro"| D

  style C fill:#7f1d1d,color:#fff
  style E fill:#166534,color:#fff
```

Regla única: **todo comando de shell que pueda escupir mucho, va con `rtk` delante.**

## Comandos para este proyecto

| Tarea | En vez de | Usa |
| --- | --- | --- |
| Buscar código | `rg "ScrollTrigger"` | `rtk rg "ScrollTrigger"` |
| Buscar con contexto | `grep -r "cn(" .` | `rtk grep "cn(" -A 2` |
| Leer un archivo | `cat app/page.tsx` | `rtk read app/page.tsx` |
| Ver un directorio | `ls -la` | `rtk ls` |
| Árbol de carpetas | `tree -L 3` | `rtk tree -L 3` |
| Build | `pnpm build` | `rtk pnpm build` |
| Next directamente | `next build` | `rtk next build` |
| Type check | `tsc --noEmit` | `rtk tsc` |
| Lint | `pnpm lint` | `rtk lint` |
| Dependencias | `cat package.json` | `rtk deps` |
| Diff | `git diff` | `rtk diff` |
| Estado de git | `git status` | `rtk git status` |
| JSON enorme | `cat graph.json` | `rtk json graph.json` |
| Solo errores | `pnpm build 2>&1` | `rtk err pnpm build` |
| Resumen de un archivo | leerlo entero | `rtk smart app/page.tsx` |

## Niveles de compresión

```bash
rtk read app/page.tsx                    # contenido completo (nivel none)
rtk read --level minimal app/page.tsx    # firmas y estructura
rtk read --level aggressive app/page.tsx # mínimo indispensable
rtk read --ultra-compact --line-numbers app/page.tsx
```

> [!tip] Estrategia de lectura
> 1. `rtk smart` para saber de qué va un archivo.
> 2. `rtk read --level minimal` para ver su forma.
> 3. Lectura completa **solo** del fragmento que se va a editar.

## Medir el ahorro

```bash
rtk gain            # resumen global: comandos, tokens, eficiencia
rtk gain --history  # historial reciente
```

> [!example] Orden de magnitud
> En esta máquina el ahorro histórico está en el entorno del **89 %** de los tokens de salida de
> shell. Es la diferencia entre que un `pnpm build` cueste 20 tokens o 2.000.

## Cuándo NO usar rtk

- Comandos que fallan por un motivo raro y necesitas el stack trace completo → `rtk err <cmd>` o
  el comando crudo.
- Salida que vas a parsear tú con `jq` → `rtk run <cmd>` (sin filtro, con contabilidad).
- Cuando el filtro recorta justo el dato que buscabas → repite con
  `rtk proxy <cmd>` (crudo, sin filtro, pero registrado).

## Integración con agentes

- Claude Code: hook instalado (`rtk init --show` lo confirma).
- OpenCode: plugin en `~/.config/opencode/plugins/rtk.ts`.
- Codex: `AGENTS.md` referencia `RTK.md` (`rtk init --codex`).

→ [[agentes]]

## Relacionado

- [[graphify]]
- [[agentes]]
- [[rendimiento]]
