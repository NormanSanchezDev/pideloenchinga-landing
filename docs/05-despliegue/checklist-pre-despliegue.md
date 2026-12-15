---
title: Checklist pre-despliegue
aliases: [Antes de publicar, Verificación]
tags: [area/despliegue, tipo/checklist, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[cloudflare-pages]]", "[[rendimiento]]", "[[ADR-0001-exportacion-estatica]]"]
---

# ✅ Checklist pre-despliegue

> [!abstract] Cómo se usa
> Se recorre de arriba abajo antes de cada push a la rama de producción. Si algo falla, no se
> publica: se arregla.

## 1. Build

- [ ] `pnpm build` termina sin errores.
- [ ] Se generó `out/index.html` y `out/404.html`.
- [ ] El log no menciona features dinámicas ni `cacheComponents`.
- [ ] `npx serve out` sirve el sitio y la home renderiza igual que en `pnpm dev`.

```bash
cd pideloenchinga-com
rtk pnpm build && ls out/index.html && npx serve out
```

## 2. Código

- [ ] `rtk lint` sin errores nuevos.
- [ ] TypeScript compila (el build ya lo hace: `strict: true`).
- [ ] No quedan `console.log` de depuración.
- [ ] No hay rutas relativas `../../../` (usar `@/`).
- [ ] No se añadieron dependencias sin justificar en [[stack]].

## 3. Restricciones del hosting

- [ ] Sin `cookies()`, `headers()` ni `searchParams` en servidor.
- [ ] Sin Server Actions ni Route Handlers con `Request`.
- [ ] Sin `redirects` / `rewrites` / `headers` en `next.config.ts`.
- [ ] Imágenes servidas ya optimizadas (`images.unoptimized: true`).
- [ ] Rutas dinámicas, si existen, con `generateStaticParams()`.

> [!danger] Cualquier ítem marcado aquí es un bloqueo
> No se publica con una feature de servidor. La decisión está cerrada en
> [[ADR-0001-exportacion-estatica]]: se cambia el código, no el hosting.

## 4. UI y contenido

- [ ] Se revisó en móvil (375 px) y desktop (1440 px).
- [ ] Sin scroll horizontal en ningún breakpoint.
- [ ] Un solo CTA primario visible por viewport.
- [ ] Textos sin faltas; no hay `lorem ipsum`.
- [ ] `title` y `description` reales en `app/layout.tsx` (no "Create Next App").
- [ ] Foco visible en todos los interactivos; navegable con teclado.

## 5. Animación y rendimiento

- [ ] Las animaciones respetan `prefers-reduced-motion`.
- [ ] El contenido es legible antes de que cargue el JS.
- [ ] No hay ScrollTrigger duplicado (provoca scroll errático).
- [ ] Peso de JS de la home dentro del presupuesto → [[rendimiento]].
- [ ] Ninguna imagen supera 400 KB.

## 6. Metadatos y legal

- [ ] Favicon presente.
- [ ] Open Graph (`og:title`, `og:description`, `og:image`) configurado.
- [ ] Enlaces externos con `rel="noopener noreferrer"` si abren pestaña nueva.
- [ ] Aviso de privacidad / términos enlazados si hay formulario.

## 7. Configuración de Pages

- [ ] Root directory: `/`.
- [ ] Build command: `pnpm build`.
- [ ] Output directory: `out`.
- [ ] `NODE_VERSION` fijada.
- [ ] Variables `NEXT_PUBLIC_*` correctas para el entorno.
- [ ] Preview revisado antes de promover a producción.

## 8. Después del deploy

- [ ] La URL de producción carga en incógnito (sin caché local).
- [ ] No hay errores en la consola del navegador.
- [ ] Los assets cargan sin 404 (revisar `Network`).
- [ ] El sitio anterior sigue disponible para rollback inmediato.

## Relacionado

- [[cloudflare-pages]]
- [[rendimiento]]
- [[ADR-0001-exportacion-estatica]]
