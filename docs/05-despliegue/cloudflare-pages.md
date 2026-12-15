---
title: Cloudflare Pages
aliases: [Despliegue, Deploy, Hosting]
tags: [area/despliegue, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[ADR-0001-exportacion-estatica]]", "[[checklist-pre-despliegue]]", "[[vision-general]]"]
---

# ☁️ Cloudflare Pages

> [!abstract] En una frase
> `next build` genera `out/` y Cloudflare Pages publica ese directorio en su CDN. No hay servidor
> de Next.js en producción: los archivos son el sitio.

## Flujo de despliegue

```mermaid
flowchart LR
  A["git push"] --> B["Cloudflare detecta el commit"]
  B --> C["pnpm install<br/>lockfile congelado"]
  C --> D["pnpm build<br/>next build → out/"]
  D --> E{"¿Build OK?"}
  E -->|No| F["Deploy falla<br/>el sitio anterior sigue vivo"]
  E -->|Sí| G["Sube out/ al CDN"]
  G --> H["Preview URL<br/>o producción"]
  H --> I["Invalidación de caché<br/>por hash de assets"]

  style D fill:#166534,color:#fff
  style G fill:#7c2d12,color:#fff
```

> [!tip] El deploy es atómico
> Si el build falla, el sitio en producción no cambia. No hay ventana de caída por un commit roto.

## Configuración del proyecto en el dashboard

| Campo | Valor |
| --- | --- |
| Framework preset | **Next.js (Static HTML Export)** |
| Root directory | `/` — el repositorio git es `pideloenchinga-com/`, así que `package.json` está en la raíz |
| Build command | `pnpm build` (equivalente a `npx next build`) |
| Build output directory | `out` |
| Production branch | `main` |
| Node version | variable `NODE_VERSION` o archivo `.nvmrc` |

> [!warning] Root directory
> Aquí el repositorio git **es** la carpeta de la app (`pideloenchinga-com/` tiene su propio `.git`
> y branch `main`), por lo que el root directory es `/`.
> Si algún día subes la carpeta padre `landing/` a git, el root directory pasa a ser
> `pideloenchinga-com` — y olvidarlo es el error más común de este proyecto: el build falla porque
> no encuentra `package.json`.

### Versión de Node

El build image de Pages trae su propio Node. Fíjala explícitamente para que no cambie bajo los pies:

```bash
# opción A: archivo en pideloenchinga-com/.nvmrc con el número de versión
# opción B: variable de entorno NODE_VERSION en Settings → Variables and Secrets
```

Desarrollo local usa Node 26.15.0; usa la misma versión que el build image soporte, no la más nueva.

### pnpm

Pages detecta pnpm por `pnpm-lock.yaml` + el campo `packageManager` de `package.json`
(`pnpm@12.29.0`). No hace falta configuración extra.

## Variables de entorno

```mermaid
graph TD
  A["Settings → Variables and Secrets"] --> B["Build time<br/>NEXT_PUBLIC_* · NODE_VERSION"]
  A --> C["Runtime<br/>(no aplica: no hay runtime)"]

  B --> D["Se incrustan en el bundle<br/>durante next build"]
  D --> E["Cambiar el valor<br/>exige redeploy"]

  style C fill:#7f1d1d,color:#fff
  style D fill:#1e3a8a,color:#fff
```

> [!danger] `NEXT_PUBLIC_*` es público
> Cualquier variable con ese prefijo acaba dentro del JavaScript descargable. Nunca pongas ahí una
> clave secreta. Un secreto real necesita un Worker que haga de proxy.

## `_headers` y `_redirects`

Como no hay servidor, las cabeceras y redirecciones las resuelve Cloudflare leyendo archivos
especiales **en la raíz del artifact**. Se escriben en `public/` para que el build los copie a `out/`.

```txt
# public/_headers
/*
  X-Frame-Options: SAMEORIGIN
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
```

```txt
# public/_redirects
/contacto  /#contacto  301
```

> [!info] `_next/static` ya viene con hash
> Los assets compilados llevan hash en el nombre. Cachearlos un año es seguro y evita descargas
> repetidas.

## Deploy manual (sin Git)

```bash
cd pideloenchinga-com
pnpm build
CLOUDFLARE_ACCOUNT_ID=<ACCOUNT_ID> npx wrangler pages deploy out --project-name=<PROJECT_NAME>
```

Útil para probar el artifact real o publicar desde una máquina sin CI.

## Preview por rama

Cada rama distinta de `main` genera una URL de preview
(`<branch>.<project>.pages.dev`). Sirve para revisar cambios de diseño sin tocar producción.

## Problemas típicos

| Síntoma | Causa | Solución |
| --- | --- | --- |
| Build falla: no encuentra `package.json` | Root directory apunta a una subcarpeta inexistente | Dejar `/` (el repo es la app) |
| Build falla: feature dinámica | SSR, cookies, Server Action | → [[ADR-0001-exportacion-estatica]] |
| 404 al recargar una ruta | Ruta inexistente en el export | Cada ruta necesita su archivo en `out/` |
| Imágenes enormes | `images.unoptimized` | Optimizar a mano → [[rendimiento]] |
| Cambio de env var no se refleja | Variables de build incrustadas | Redeploy |
| Node distinto al local | Build image por defecto | `NODE_VERSION` / `.nvmrc` |

## Relacionado

- [[ADR-0001-exportacion-estatica]]
- [[checklist-pre-despliegue]]
- [[rendimiento]]
