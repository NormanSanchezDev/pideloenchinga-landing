---
title: Secciones de la landing
aliases: [Anatomía de la página, Estructura del contenido]
tags: [area/contenido, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[index]]", "[[sistema-de-diseno]]", "[[animaciones]]"]
---

# Secciones de la landing

Una vitrina de barrio nocturna, con luz coral de escaparate, tipografía de cartel y productos que salen del encuadre.

## Recorrido

```mermaid
flowchart TD
  N["Navegación"] --> H["Hero y llamada a pedir"]
  H --> C["Seis categorías de productos"]
  C --> S["Street Commerce"]
  S --> E["Cómo funciona en cuatro pasos"]
  E --> P["Comercios y repartidores"]
  P --> F["Cierre y pie de página"]
```

| Sección | Composición |
| --- | --- |
| Hero y categorías | Productos WebP transparentes y tarjetas con capas de luz, fotografía y texto. |
| Street Commerce | Escena editorial de un comercio de barrio. |
| Cómo funciona | Cuatro pasos en HTML. En escritorio, ScrollTrigger cambia el contenido dentro de un solo teléfono fijo mientras avanza el relato. En móvil y con movimiento reducido, cada pantalla acompaña a su paso. |
| Participación y cierre | Invitaciones a comercios y repartidores, seguidas por el isotipo oficial con el chasquido. |

Las rutas `/` y `/en/` comparten `components/landing/page-content.tsx`. Los catálogos tipados de `lib/localizable/` contienen el copy, los metadatos y las etiquetas accesibles de ambas versiones. Las anclas son comunes a los dos idiomas. Los componentes de `components/landing/` concentran las piezas visuales, el menú y las mejoras de movimiento. Las fotos editoriales y las escenas de categorías son ilustrativas. Las pantallas están inspiradas en el sistema de diseño de iOS y se identifican como «Vista ilustrativa».

## Destinos oficiales

`lib/landing-content.ts` contiene el destino compartido del CTA y los enlaces de participación y del pie de página. Mientras el destino de pedidos esté pendiente, «Quiero pedir» enlaza a «Cómo funciona». El pie muestra los enlaces oficiales conforme se agreguen.

La landing es un solo documento. Las secciones usan las anclas `#home`, `#categories`, `#street-commerce`, `#how-it-works`, `#join` y `#order`. Al bajar, el encabezado se compacta y el enlace «Descubre más» se oculta hasta volver al inicio.

> [!todo] Recursos por incorporar
> - Sustituir las vistas ilustrativas y el patrón del pie cuando estén disponibles los mockups oficiales y la Splash Screen.
> - Incorporar las URLs oficiales de pedidos, comercios, repartidores, contacto, información legal y redes.

## Relacionado

- [[sistema-de-diseno]]
- [[animaciones]]
- [[rendimiento]]
