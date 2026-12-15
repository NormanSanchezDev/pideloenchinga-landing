---
title: Pruebas y auditoría de la landing
aliases: [Maestro, Vitest, Auditoría web]
tags: [area/herramientas, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[secciones-de-la-landing]]", "[[rendimiento]]", "[[checklist-pre-despliegue]]"]
---

# Pruebas y auditoría de la landing

Desde la raíz de la app, ejecuta `pnpm test:unit` y luego `pnpm build && pnpm test:ui`. La suite web usa Maestro CLI 2.8.0 y el export estático servido por Wrangler. Define `BASE_URL` para usar un preview que ya esté en ejecución. Los resultados se guardan en `test-results/maestro/`; los reportes de cobertura, en `coverage/`.

Vitest exige un mínimo de 80 % en sentencias, ramas, funciones y líneas en las rutas, la lógica y los componentes que usa la landing. El código de componentes copiados que la landing aún no usa queda fuera del umbral.

| Flujo activo | Maestro |
| --- | --- |
| Abrir la landing, descubrir categorías, compactar el encabezado y volver al inicio | `desktop.yaml`, `responsive.yaml` |
| Abrir el menú móvil, navegar y cambiar de idioma en ambos sentidos | `responsive.yaml` |
| Navegar a Street Commerce y a Súmate | `desktop.yaml`, `deep-links.yaml` |
| Ir a la sección de pedidos mediante el CTA y recorrer Cómo funciona | `desktop.yaml`, `responsive.yaml`, `deep-links.yaml` |
| Abrir anclas directas de ambos idiomas y regresar desde el pie | `desktop.yaml`, `deep-links.yaml` |

Para animaciones, verificar también en navegador con teclado y con la preferencia de movimiento reducido. En cada feature, confirmar con el usuario si se agrega o amplía una prueba de Maestro. Registrar el flujo existente que ya cubre el cambio o dejar la feature pendiente cuando el flujo nuevo queda sin cobertura.

Para rendimiento, comparar el mismo perfil móvil de Lighthouse antes y después sobre el export. Los resultados de PageSpeed Insights de producción describen la versión publicada. Los datos de CrUX corresponden a usuarios reales y tienen un alcance distinto al de Lighthouse.

## Auditoría del 15 de diciembre de 2026

Lighthouse móvil sobre Wrangler local. La puntuación de rendimiento de la base varió entre dos corridas. LCP se mantuvo estable en ambas.

| Export auditado | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Base, español | 70–88 | 100 | 100 | 100 | 0.77–0.78 s | 0 |
| Revisión, español | 100 | 100 | 100 | 100 | 0.77 s | 0 |
| Revisión, inglés | 100 | 100 | 100 | 100 | 0.76–0.77 s | 0 |

- La auditoría intermedia señaló que la imagen del taladro podía ser el elemento LCP, pero tenía carga diferida. Los productos del hero ahora cargan de inmediato y se conserva una sola precarga con prioridad alta. El hallazgo no apareció en la corrida final.
- Maestro detectó que el enlace «Discover more» quedaba parcialmente fuera de ventanas bajas. El hero reserva espacio para el enlace en esas ventanas. La revisión visual detectó un recorte en el teléfono en inglés y se acortó el encabezado ilustrativo.
- La suite comprobó la navegación entre idiomas con un ancla activa. La activación diferida de la animación conserva la posición cuando cambia la altura de una sección anterior.
- `pnpm audit` no reportó vulnerabilidades conocidas en esta ejecución. Producción redirigía HTTP a HTTPS y enviaba las cabeceras esperadas de tipo, marcos, permisos y referrer. El preview de la revisión también sirve CSP para objetos, URL base, marcos y formularios.
- [PageSpeed Insights de producción](https://pagespeed.web.dev/analysis/https-pideloenchinga-com/ejw0h6recvwv14bi8ck2yf?form_factor=mobile) mostró 100 en las cuatro categorías de laboratorio y sin datos de CrUX. LCP, INP y CLS de campo quedan sin medición.

## Relacionado

- [[secciones-de-la-landing]]
- [[rendimiento]]
- [[checklist-pre-despliegue]]
