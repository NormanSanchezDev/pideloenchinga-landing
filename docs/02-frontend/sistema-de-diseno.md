---
title: Sistema de diseño
aliases: [Design system, Tokens, shadcn]
tags: [area/frontend, tipo/guia, estado/activo]
updated: 2026-12-15
owner: norman
related: ["[[stack]]", "[[animaciones]]", "[[convenciones]]"]
---

# 🎨 Sistema de diseño

> [!abstract] Resumen
> Tokens en CSS (variables) expuestos como utilidades de Tailwind 4, primitivos accesibles de
> shadcn/ui, iconos Lucide y SVG propios para ilustración. El tema vive en `app/globals.css`, no en
> un `tailwind.config.ts`.

## Cadena de estilos

```mermaid
flowchart LR
  A["globals.css<br/>@theme inline + :root"] --> B["Variables CSS<br/>--primary, --radius…"]
  B --> C["Utilidades Tailwind<br/>bg-primary, rounded-lg"]
  C --> D["Componentes shadcn<br/>components/ui/*"]
  D --> E["Secciones de la landing<br/>app/page.tsx"]
  F["cn()<br/>lib/utils.ts"] --> D
  F --> E
  G["Lucide<br/>iconos"] --> E
  H["SVG inline<br/>ilustraciones"] --> E

  style A fill:#1e3a8a,color:#fff
```

## Tokens

```css
/* app/globals.css (extracto real) */
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-muted: var(--muted);
  --radius-lg: var(--radius);
  --font-sans: var(--type-text);
  --font-heading: var(--type-display);
}
```

> [!info] Tailwind 4 no usa `tailwind.config.ts`
> La configuración es CSS: `@theme` declara tokens, `@custom-variant` declara variantes. Si ves una
> guía que te manda editar `tailwind.config.js`, es de Tailwind 3 y no aplica aquí.

### Escala

| Token | Uso | Prohibido |
| --- | --- | --- |
| `--background` / `--foreground` | Superficie base y texto | Colores hex sueltos |
| `--primary` | CTA y acentos de marca | Botones con `bg-blue-500` |
| `--muted` / `--muted-foreground` | Texto secundario, fondos suaves | Grises inventados |
| `--radius` | Radio base (`rounded-lg`) | Radios arbitrarios por componente |
| `--font-sans` / `--font-heading` | Sofia Sans Condensed / Slackey vía `next/font/local` | `font-family` inline |

Los colores base se tomaron de las variantes oscuras de `PCDesign` en iOS. La web usa el coral para
acciones y titulares, el amarillo para acentos y el negro para el texto de los botones coral.
El vidrio se deriva del rojo oscuro y de la superficie neutra.

## Fluid responsive

La landing parte de 320 px y escala hasta el ancho de contenido máximo. Los tokens tipográficos y de
espacio son escalas inspiradas en Utopia: `clamp(min, fluido, max)` define un suelo legible y un techo
que evita que el contenido crezca sin límite. Gutters y secciones consumen esos tokens.

- Grid/Flexbox y `repeat(auto-fit, minmax(min(100%, ...), 1fr))` manejan la mayoría de composiciones.
- `aspect-ratio` conserva escenas e imágenes editoriales.
- Container Queries adaptan Hero, Bento, tarjetas, oportunidades y relato según el ancho real del
  componente. Media queries quedan para cambios estructurales globales o preferencias del sistema.
- `HeroScene` posiciona productos y teléfono en porcentajes de su propio cuadrado. Ninguna órbita usa
  dimensiones del viewport.
- La base CSS es visible sin JavaScript; `prefers-reduced-motion` conserva el estado estático.
- `pnpm test:responsive` captura anchos de 320 a 3840 px, ambos idiomas y vistas en varios aspectos.
  Revisa `output/playwright/responsive/` después de cambios visuales.

Ver también: [[pruebas-y-auditoria]] para los comandos y el inventario de viewports.

## Componentes

### shadcn/ui — primitivos instalados

```
components/ui/
├── accordion.tsx    FAQ y bloques plegables
├── badge.tsx        Etiquetas de estado
├── button.tsx       CTA (variants: default, outline, ghost…)
├── card.tsx         Agrupación de contenido
├── input.tsx        Campo de texto
├── label.tsx        Etiqueta accesible
├── separator.tsx    Divisor semántico
├── sheet.tsx        Menú móvil (drawer)
└── textarea.tsx     Campo multilínea
```

Añadir más:

```bash
pnpm dlx shadcn@latest add dialog tooltip
```

> [!tip] Se editan, no se parchean
> Si un primitivo necesita cambiar, se edita `components/ui/<x>.tsx` en el repo y se documenta el
> motivo. No se envuelve en `!important` ni se sobreescribe con selectores globales.

### React Bits — piezas animadas

Viven en `components/react-bits/`. Se instalan desde el registry configurado en `components.json`:

```json
"registries": { "@react-bits": "https://reactbits.dev/r/{name}.json" }
```

```bash
pnpm dlx shadcn@latest add @react-bits/SplitText-TS-TW
mv components/SplitText.tsx components/react-bits/   # el registry deja el archivo en components/
```

> [!warning] Variante correcta
> El sufijo importa: `-TS-TW` = TypeScript + Tailwind (la que usa este proyecto).
> `-JS-TW` sería JavaScript y rompería el tipado estricto.

## Iconografía

```tsx
import { ArrowRight, Check, Menu } from "lucide-react"

<ArrowRight className="size-4" aria-hidden />
```

- Tamaños vía utilidad (`size-4`, `size-5`), no `width`/`height` sueltos.
- Siempre `aria-hidden` si el icono es decorativo; si comunica, `aria-label` en el botón.
- Lucide para UI. Para ilustración de marca, SVG propio.

## Ilustración (SVG)

Tres formas, en este orden de preferencia:

1. **SVG inline en TSX** si debe animarse (GSAP/Motion necesitan el DOM real).
2. **Archivo en `public/`** si es estático y grande, referenciado con `<Image>` (recuerda
   `unoptimized`).
3. **CSS puro** (gradientes, blobs) si no hace falta dibujar.

> [!danger] Consecuencia del export estático
> `next/image` corre sin optimizador (`images.unoptimized: true`). El peso del archivo es el peso
> servido. Optimiza el SVG a mano y evita PNG/JPG grandes → [[rendimiento]].

## Dark mode

- La variante se activa con la clase `.dark` en un ancestro (`@custom-variant dark`).
- No hay toggle todavía: se sigue `prefers-color-scheme` mientras no se implemente uno.
- Si se implementa, debe ser un client component que escriba la clase antes del primer paint
  (`<script>` inline en `layout.tsx`) para evitar flash.

## Accesibilidad mínima no negociable

- Contraste ≥ 4.5:1 en texto normal.
- Foco visible en todo elemento interactivo (`focus-visible:`).
- HTML semántico: `header`, `main`, `section` con `aria-labelledby`, `footer`.
- Controles de shadcn ya traen roles y teclado; no los reemplaces por `div` con `onClick`.

## Relacionado

- [[stack]]
- [[animaciones]]
- [[rendimiento]]
