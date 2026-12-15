---
title: Cloudflare Workers Static Assets
aliases: [Cloudflare Pages, Despliegue, Deploy, Hosting]
tags: [area/despliegue, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[ADR-0001-exportacion-estatica]]", "[[checklist-pre-despliegue]]", "[[vision-general]]"]
---

# Cloudflare Workers Static Assets

Wrangler publica `out/`, el artifact estático de Next.js. La definición está en
`wrangler.jsonc` y el proceso operativo en el README del repositorio.

```mermaid
flowchart LR
  A["PR fusionado en release"] --> B["GitHub Actions"]
  B --> C["Instalación con lockfile · lint · build"]
  C --> D["Wrangler valida y publica out/"]
  D --> E["Cloudflare Workers Static Assets"]
```

## Verificación de una versión

1. Ejecutar `pnpm lint`, `pnpm build` y `pnpm exec wrangler deploy --dry-run`.
2. Abrir `pnpm preview` y verificar la home, los recursos de `/_next/static/`, una ruta inexistente y las cabeceras.
3. Confirmar que la URL reportada por Wrangler sirve la versión esperada por HTTPS.
4. Para producción, comprobar el dominio raíz y la redirección de HTTP y `www` con ruta y query.
5. Comparar MX, SPF, DKIM y la verificación de iCloud con el inventario anterior al cambio.

Las reglas de cada recurso estático viven en `public/_headers`. Las redirecciones por host o
protocolo se gestionan con Single Redirects en la zona y se limitan a los dos nombres web de la
landing. La ruta de Workers del dominio raíz conserva el registro web proxied del registrador.
`www` usa un Custom Domain. La cuenta que administra la zona activa mantiene ambos destinos.

## Recuperación

Consultar `pnpm exec wrangler deployments list` y usar `pnpm exec wrangler rollback <VERSION_ID>`
si el contenido o los recursos de un deploy fallan. Verificar enseguida la home y las fuentes.
Las reglas de redirección y el destino DNS forman parte de la zona. Si se canceló el cambio de sitio,
restaurar únicamente la configuración web anterior registrada en el inventario.

## Relacionado

- [[ADR-0001-exportacion-estatica]]
- [[checklist-pre-despliegue]]
- [[rendimiento]]
