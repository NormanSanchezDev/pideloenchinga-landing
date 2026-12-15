---
title: Glosario
aliases: [Términos, Definiciones]
tags: [area/inicio, tipo/referencia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[index]]", "[[stack]]", "[[cloudflare-pages]]"]
---

# 📖 Glosario

> [!info] Uso
> Términos que en este proyecto tienen un significado concreto. Si una palabra aparece en el
> código con otro sentido, se documenta aquí.

## Plataforma

**App Router**
Enrutador de Next.js basado en carpetas dentro de `app/`. Server Components por defecto;
los componentes interactivos declaran `'use client'`. → [[flujo-de-render]]

**Build**
Ejecución de `next build` que produce `out/`. En este proyecto el build **es** el despliegue.

**Static export** (`output: "export"`)
Modo en el que Next.js genera HTML/CSS/JS sin servidor. Todo lo que necesita petición en
runtime queda fuera. → [[ADR-0001-exportacion-estatica]]

**Artifact**
El directorio `out/` una vez construido. Es lo único que Cloudflare Workers Static Assets publica.

**Server Component**
Componente que se ejecuta en tiempo de build y no envía JS al navegador. Es el estado por defecto.

**Client Component**
Componente con `'use client'` que sí envía JS y se hidrata. Necesario para Motion, GSAP, estado
y eventos. Cada uno cuesta bytes → [[rendimiento]]

## UI

**shadcn/ui**
Colección de componentes que se copian al proyecto (`components/ui/`), no una dependencia
de librería. El código es tuyo y se edita. → [[sistema-de-diseno]]

**React Bits**
Componentes animados también copiados al proyecto, instalados desde el registry
`@react-bits` (`https://reactbits.dev/r/{name}.json`). → [[animaciones]]

**Token de diseño**
Variable CSS (`--primary`, `--radius`, `--font-sans`) que define el tema. Tailwind 4 las expone
como utilidades vía `@theme inline`. → [[sistema-de-diseno]]

**Motion**
Librería de animación (`motion/react`, antes Framer Motion) para transiciones ligadas a estado,
gestos y montaje/desmontaje. → [[animaciones]]

**GSAP / ScrollTrigger**
Motor de animación imperativa para timelines complejos y animación ligada al scroll.
Se usa con `useGSAP` de `@gsap/react`. → [[animaciones]]

## Herramientas

**graphify**
Genera un grafo de conocimiento del código (`graphify-out/graph.json`) para consultar
arquitectura sin abrir archivos. → [[graphify]]

**rtk**
Proxy de CLI que filtra y comprime la salida de comandos antes de que llegue al contexto del
agente. → [[rtk]]

**Vault**
Carpeta que Obsidian abre como base de conocimiento. Este proyecto: `pideloenchinga-com/docs`.

**MOC** (Map of Content)
Nota índice que enlaza un área completa. Aquí: [[index]].

## Relacionado

- [[convenciones]]
- [[stack]]
- [[agentes]]
