---
title: graphify — el grafo del código
aliases: [graphify, Grafo de conocimiento, graphify-out]
tags: [area/herramientas, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[rtk]]", "[[agentes]]", "[[index]]"]
---

# 🕸️ graphify — el grafo del código

> [!abstract] Qué resuelve
> En lugar de abrir 20 archivos para entender cómo encaja algo, consultas un grafo que ya contiene
> los símbolos, sus archivos y las relaciones entre ellos. Una consulta devuelve el código exacto
> de los nodos relevantes, en vez de obligar al agente a leer el repositorio entero.

## Dónde vive

```
landing/graphify-out/
├── graph.json        ← el grafo (nodos, aristas, comunidades)
├── GRAPH_REPORT.md   ← auditoría: god nodes, conexiones sorprendentes, huecos
├── graph.html        ← visualización interactiva (abrir en navegador)
├── manifest.json     ← estado para builds incrementales
├── cost.json         ← gasto acumulado de tokens
└── cache/            ← extracción semántica cacheada
```

> [!warning] No se edita a mano
> `graphify-out/` es un producto generado. Si el código cambia y el grafo no, el grafo miente.
> Regenera con `update` después de cambios estructurales.

## Cómo se construye

```mermaid
flowchart TD
  A["Detectar archivos<br/>detect"] --> B["Extracción estructural<br/>AST de .ts/.tsx · gratis"]
  A --> C["Extracción semántica<br/>docs · papers · imágenes"]
  B --> D["Merge"]
  C --> D
  D --> E["Grafo<br/>NetworkX"]
  E --> F["Clustering<br/>comunidades"]
  F --> G["Análisis<br/>god nodes · sorpresas"]
  G --> H["Salidas<br/>graph.json · REPORT · html"]

  style B fill:#166534,color:#fff
  style C fill:#7c2d12,color:#fff
```

- **AST**: determinista, sin LLM, sin coste. Cubre imports, definiciones, JSX.
- **Semántica**: solo para documentos, papers e imágenes. Es la parte que consume tokens.

## Comandos que se usan aquí

| Necesito | Comando |
| --- | --- |
| Construir/actualizar el grafo | `graphify update .` (desde la raíz `landing/`) |
| Preguntar sobre la arquitectura | `graphify query "¿cómo se hidrata la home?"` |
| Ver la ruta entre dos conceptos | `graphify path "RootLayout" "Button"` |
| Entender un nodo y su vecindario | `graphify explain "AnimatedContent"` |
| Ver qué se rompe si cambio X | `graphify affected "lib/utils"` |
| Listar los hubs del proyecto | `graphify god-nodes` |
| Reclusterizar sin re-extraer | `graphify cluster-only .` |
| Visualizar | `graphify export html` → abrir `graphify-out/graph.html` |

En Claude Code / OpenCode también existe la skill: `/graphify query "…"`.

## Cuándo usarlo (y cuándo no)

> [!tip] Úsalo primero
> - «¿Dónde se usa este componente?»
> - «¿Qué pasa si cambio el contrato de `Button`?»
> - «¿Cómo llega un dato del layout a la sección de precios?»
> - Antes de refactorizar: `affected` te da el blast radius.

> [!warning] No lo uses para
> - Ver el contenido literal de un archivo → `rtk read <archivo>`.
> - Buscar un string exacto → `rtk grep`.
> - Cambios de una línea que ya sabes dónde están.

## Salidas extra

```bash
graphify export obsidian --dir docs   # vault de Obsidian con una nota por comunidad
graphify export wiki                  # artículos markdown navegables
graphify tree                         # árbol colapsable D3
```

> [!info] El vault de este proyecto es manual
> `pideloenchinga-com/docs` se escribe a mano para que explique decisiones, no solo estructura.
> `export obsidian` es útil como vista automática complementaria, pero no reemplaza estas notas.

## Coste

Cada build semántico gasta tokens y queda registrado en `graphify-out/cost.json`. La extracción AST
del código es gratis. En un corpus solo de código (este caso la mayor parte del tiempo), un
`update` no cuesta nada.

## Relacionado

- [[rtk]]
- [[agentes]]
- [[estructura-del-repositorio]]
