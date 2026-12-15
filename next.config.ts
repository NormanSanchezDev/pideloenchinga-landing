import type { NextConfig } from "next";

/**
 * Hosting: Cloudflare Pages (exportación estática).
 *
 * `output: "export"` genera HTML/CSS/JS en `out/` en cada `next build`.
 * Ver docs/05-despliegue/cloudflare-pages.md para el runbook completo.
 */
const nextConfig: NextConfig = {
  output: "export",

  // Obligatorio con `output: "export"`: el optimizador de imágenes por
  // defecto requiere un servidor Node que en Pages no existe.
  images: {
    unoptimized: true,
  },

  // `cacheComponents` y `partialPrefetching` NO son compatibles con
  // exportación estática. No los vuelvas a activar aquí.
  // https://nextjs.org/docs/app/guides/static-exports#with-cache-components

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
