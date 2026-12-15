---
title: Agentes de IA en este repositorio
aliases: [AGENTS.md, CLAUDE.md, CODEX.md]
tags: [area/herramientas, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[graphify]]", "[[rtk]]", "[[convenciones]]"]
---

# 🤖 Agentes de IA en este repositorio

> [!abstract] Modelo de capas
> `AGENTS.md` es la **fuente de verdad**. `CLAUDE.md` y `CODEX.md` solo añaden lo específico de cada
> herramienta y apuntan de vuelta. Así no hay tres documentos que se contradicen.

## Jerarquía

```mermaid
graph TD
  A["AGENTS.md<br/>reglas del proyecto<br/>stack · restricciones · herramientas"]
  B["CLAUDE.md<br/>delta Claude Code"]
  C["CODEX.md<br/>delta Codex CLI"]
  N["pideloenchinga-com/AGENTS.md<br/>reglas generadas por next dev"]

  A --> B
  A --> C
  N --> A

  B --> D["Claude Code"]
  C --> E["Codex CLI"]
  A --> F["OpenCode · Cursor · Gemini"]

  style A fill:#166534,color:#fff
  style N fill:#7c2d12,color:#fff
```

## Precedencia de instrucciones

```mermaid
flowchart LR
  U["1 · Instrucción humana<br/>en el chat"] --> P["2 · AGENTS.md<br/>raíz"]
  P --> S["3 · AGENTS.md<br/>de subcarpeta"]
  S --> D["4 · Delta de la herramienta<br/>CLAUDE.md / CODEX.md"]
  D --> G["5 · RTK.md"]

  style U fill:#1e3a8a,color:#fff
```

> [!warning] Instrucciones humanas primero
> Si una persona pide algo que contradice estos archivos, manda la persona — pero el agente debe
> señalar la contradicción y la consecuencia (por ejemplo: «eso rompe el export estático»).

## Qué contiene cada archivo

| Archivo | Contenido | Se edita |
| --- | --- | --- |
| `AGENTS.md` (raíz) | Stack, restricciones de hosting, flujo de trabajo, uso de graphify y rtk, convenciones de docs, definition of done | Cuando cambia una regla del proyecto |
| `CLAUDE.md` | Deltas de Claude Code: skills, subagentes, plan mode, lectura antes de editar | Cuando cambia el flujo con Claude |
| `CODEX.md` | Deltas de Codex: sandbox, aprobaciones, comandos con `rtk`, salida mínima | Cuando cambia el flujo con Codex |
| `pideloenchinga-com/AGENTS.md` | Bloques que `next dev` **reescribe** | Nunca a mano |

> [!danger] No edites los bloques generados
> `pideloenchinga-com/AGENTS.md` contiene bloques `BEGIN:nextjs-agent-rules` y
> `BEGIN:nextjs-agent-upgrade` que `next dev` regenera. Si los borras, vuelven. Si necesitas
> añadir algo, escríbelo **fuera** de esos bloques.

## Flujo esperado de un agente

```mermaid
sequenceDiagram
  participant A as Agente
  participant G as graphify
  participant R as rtk
  participant F as Archivos
  participant T as Tests/Build

  A->>F: lee AGENTS.md (y su delta)
  A->>G: graphify query / path / explain
  G-->>A: nodos + rutas relevantes
  A->>R: rtk grep / rtk read
  R-->>A: coincidencias compactas
  A->>F: edita solo lo necesario
  A->>T: rtk pnpm build + rtk lint
  T-->>A: resultado compacto
  A->>F: documenta la decisión en docs/ si cambió algo estructural
```

## Reglas de convivencia

1. **Leer antes de escribir.** Ningún agente edita un archivo que no ha leído.
2. **Cambio mínimo.** No se reformatea lo que no se está cambiando.
3. **Verificar, no suponer.** `pnpm build` antes de declarar terminado.
4. **Documentar lo estructural.** Si cambia arquitectura, stack o despliegue, se actualiza `docs/`.
5. **No inventar.** Si algo no está claro → callout `> [!question]` en la nota, o preguntar.
6. **Idioma**: prosa en español, identificadores y código en inglés.
7. **Sin secretos.** Nunca claves en archivos versionados; `.env.local` y variables de Pages.

## Relacionado

- [[graphify]]
- [[rtk]]
- [[convenciones]]
- [[index]]
