---
title: Mapa del proyecto — pideloenchinga.com
aliases: [Home, Inicio, MOC principal]
tags: [area/inicio, tipo/moc, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[convenciones]]", "[[vision-general]]", "[[stack]]", "[[cloudflare-pages]]"]
---

# 🗺️ Mapa del proyecto — pideloenchinga.com

> [!abstract] Qué es este vault
> Documentación técnica viva de la landing de **PideloEnChinga**. Está pensada para abrirse como
> vault de Obsidian (`pideloenchinga-com/docs`) y para que también la lean agentes de IA.
> Cada nota es un concepto; los enlaces `[[así]]` son el grafo real del conocimiento.

## Estado actual

| Campo | Valor |
| --- | --- |
| Framework | Next.js 16.5.1 (App Router) |
| Lenguaje | TypeScript 5 (`strict: true`) |
| Estilos | Tailwind CSS 4.3.3 (CSS-first) |
| Hosting | Cloudflare Workers Static Assets — **exportación estática** |
| Salida del build | `out/` |
| Gestor de paquetes | pnpm 12.29 |

> [!warning] Restricción rectora
> El sitio se publica como HTML/CSS/JS estático. **No existe servidor de Next.js en producción.**
> Toda decisión técnica pasa por ese filtro → [[ADR-0001-exportacion-estatica]].

## Mapa de contenido

```mermaid
graph TD
  IDX["00 · Inicio"] --> A1["01 · Arquitectura"]
  IDX --> A2["02 · Frontend"]
  IDX --> A3["03 · Contenido"]
  IDX --> A4["04 · Herramientas"]
  IDX --> A5["05 · Despliegue"]

  A1 --> V["Visión general"]
  A1 --> E["Estructura del repositorio"]
  A1 --> F["Flujo de render"]
  A1 --> ADR["ADR-0001 export estático"]

  A2 --> S["Stack"]
  A2 --> D["Sistema de diseño"]
  A2 --> M["Animaciones"]
  A2 --> P["Rendimiento"]

  A4 --> G["graphify"]
  A4 --> R["rtk"]
  A4 --> AG["Agentes de IA"]

  A5 --> CP["Cloudflare Workers Static Assets"]
  A5 --> CK["Checklist pre-despliegue"]

  style IDX fill:#0f172a,color:#fff
  style ADR fill:#7f1d1d,color:#fff
```

## Rutas de lectura

> [!tip] Según lo que necesites
> - **Entrar por primera vez** → [[vision-general]] → [[estructura-del-repositorio]] → [[stack]]
> - **Tocar UI** → [[sistema-de-diseno]] → [[animaciones]] → [[rendimiento]]
> - **Publicar** → [[cloudflare-pages]] → [[checklist-pre-despliegue]]
> - **Ahorrar tokens / trabajar con agentes** → [[graphify]] → [[rtk]] → [[agentes]]

## Índices por área

### 01 · Arquitectura
- [[vision-general]] — qué construimos y cómo encajan las piezas.
- [[estructura-del-repositorio]] — dónde vive cada archivo y por qué.
- [[flujo-de-render]] — de JSX a HTML estático y a la hidratación.
- [[ADR-0001-exportacion-estatica]] — la decisión de la que cuelga todo.

### 02 · Frontend
- [[stack]] — versiones exactas y responsabilidad de cada dependencia.
- [[sistema-de-diseno]] — tokens, shadcn/ui, Lucide, SVG.
- [[animaciones]] — cuándo Motion, cuándo GSAP, cuándo nada.
- [[rendimiento]] — presupuesto de JS y reglas de carga.

### 03 · Contenido
- [[secciones-de-la-landing]] — anatomía de la página y jerarquía de mensaje.

### 04 · Herramientas
- [[graphify]] — el grafo del código (`graphify-out/`).
- [[rtk]] — proxy de CLI que recorta la salida de comandos.
- [[pruebas-y-auditoria]] — Vitest, Maestro y validación del export.
- [[agentes]] — cómo se relacionan AGENTS.md, CLAUDE.md y CODEX.md.

### 05 · Despliegue
- [[cloudflare-pages]] — build, artifact y configuración del proyecto.
- [[checklist-pre-despliegue]] — verificación antes de publicar.

## Notas huérfanas

> [!todo] Mantenimiento
> Si añades una nota, enlázala desde aquí. Una nota sin backlinks es una nota muerta.
> Revisa el grafo en Obsidian (`Ctrl/Cmd + G`) para detectar huérfanas.
