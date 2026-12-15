---
title: Convenciones de documentación
aliases: [Estilo del vault, Reglas de escritura]
tags: [area/inicio, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[index]]", "[[agentes]]"]
---

# 📐 Convenciones de documentación

> [!info] Objetivo
> Que cualquier persona (o agente) pueda abrir una nota y saber en 10 segundos qué documenta,
> cuándo se actualizó y con qué se relaciona. La estructura importa más que la prosa.

## 1. Estructura de carpetas

```
docs/
├── 00-inicio/          Mapa, convenciones, glosario
├── 01-arquitectura/    Cómo está construido y por qué
├── 02-frontend/        Stack, diseño, animación, rendimiento
├── 03-contenido/       Copy y secciones de la landing
├── 04-herramientas/    graphify, rtk, agentes
└── 05-despliegue/      Publicación y verificación
```

Reglas:

- El prefijo numérico fija el orden de lectura; no lo reordenes sin renombrar.
- Un archivo = un concepto. Si una nota necesita dos títulos de nivel 1, son dos notas.
- Nombres en `kebab-case`, sin acentos ni `ñ` (evita problemas de codificación en URLs y links).
- Los ADR van en `01-arquitectura/` con el patrón `ADR-000N-titulo.md`.

## 2. Frontmatter obligatorio

```yaml
---
title: Título legible de la nota
aliases: [Otro nombre, Otro más]
tags: [area/frontend, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[stack]]", "[[animaciones]]"]
---
```

| Propiedad | Tipo | Valores |
| --- | --- | --- |
| `tags` | lista | `area/{inicio,arquitectura,frontend,contenido,herramientas,despliegue}`, `tipo/{moc,guia,adr,referencia,checklist}`, `estado/{borrador,activo,obsoleto}` |
| `updated` | fecha | ISO `YYYY-MM-DD` de la última edición real |
| `related` | lista | Wikilinks a notas hermanas |
| `aliases` | lista | Sinónimos para el buscador |

> [!tip] Por qué así
> Los `tags` jerárquicos (`area/frontend`) permiten filtrar por prefijo en Obsidian y alimentan
> Dataview sin configuración extra. `estado/obsoleto` es la alternativa a borrar historia.

## 3. Enlaces

- Enlace interno siempre `[[wikilink]]`, nunca ruta relativa en Markdown.
- Con texto distinto: `[[animaciones|cuándo usar GSAP]]`.
- A una sección concreta: `[[cloudflare-pages#Variables de entorno]]`.
- Enlaces externos en Markdown normal con texto descriptivo, no "aquí".

## 4. Callouts en uso

> [!info] Contexto
> `> [!info]` — dato de contexto que ayuda a entender la nota.

> [!tip] Buena práctica
> `> [!tip]` — recomendación accionable.

> [!warning] Cuidado
> `> [!warning]` — algo que rompe el build o cuesta dinero.

> [!danger] Prohibido
> `> [!danger]` — restricción dura del hosting o de la plataforma.

> [!example] Ejemplo
> `> [!example]` — código o caso concreto.

> [!todo] Pendiente
> `> [!todo]` — trabajo reconocido y no hecho todavía.

> [!question] Abierto
> `> [!question]` — decisión sin cerrar; no la inventes, pregúntala.

> [!quote] Fuente
> `> [!quote]` — cita de docs oficiales o de la persona responsable.

Máximo dos callouts por sección. Si hay más, la sección necesita dividirse.

## 5. Diagramas

- Mermaid dentro de ```` ```mermaid ````. Nada de imágenes de diagramas: no se pueden revisar en un diff.
- `flowchart`/`graph` para arquitectura y decisiones, `sequenceDiagram` para flujos temporales,
  `stateDiagram-v2` para estados, `mindmap` para inventarios.
- Etiquetas en español, identificadores técnicos en inglés (`RootLayout`, `ScrollTrigger`).
- Un diagrama por nota como mínimo si la nota describe un flujo o una jerarquía.

## 6. Código

- Bloques con lenguaje (`ts`, `tsx`, `bash`, `css`, `yaml`) y archivo cuando aplique.
- Rutas desde la raíz del proyecto Next: `app/page.tsx`, `components/ui/button.tsx`.
- Nunca pegues un archivo completo; cita el fragmento que ilustra la idea.
- Los comandos deben ser copiables tal cual: `pnpm dev`, no `corre el servidor`.

## 7. Idioma

- Prosa en español.
- Identificadores, nombres de archivos, comandos y APIs en inglés.
- Los términos del dominio (`landing`, `build`, `deploy`, `artifact`) se dejan como están: traducirlos
  hace el texto más largo y menos preciso.

## 8. Cierre de nota

Toda nota termina con una sección `## Relacionado` con 2-4 wikilinks. Si no hay a dónde enlazar,
la nota probablemente no debería existir todavía.

## Relacionado

- [[index]]
- [[agentes]]
- [[glosario]]
