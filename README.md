![Banner de PídeloEnChinga con el zorro de la marca, el logotipo y una tienda de barrio al anochecer](./docs/assets/readme-banner.webp)

# PídeloEnChinga · Landing

**PídeloEnChinga** busca facilitar el acceso al comercio digital en comunidades con cobertura
limitada. Su modelo de *Street Commerce* conecta a vecinos que necesitan comprar, comercios
locales que quieren llegar a más clientes y repartidores de última milla. La propuesta abarca
comida, abarrotes, herramientas y otros productos aptos para transportarse de forma segura.
**Tlalmanalco, Estado de México**, es el territorio previsto para validar el modelo.

Esta landing presenta la marca, explica cómo funcionará el servicio y recibe solicitudes de
comercios y repartidores. Los flujos de compra, pago y seguimiento pertenecen al producto. Las
pantallas de la landing son ilustrativas.

[Ver la landing publicada](https://pideloenchinga.com/) · [Changelog](./CHANGELOG.md)

## Especificaciones técnicas

| Capa | Implementación |
| --- | --- |
| Framework | Next.js 16.5.1, App Router, React 19.3.1 y TypeScript. |
| Diseño | Tailwind CSS 4.3.3 con tokens semánticos, fuentes Staatliches, Sofia Sans y Sofia Sans Condensed alojadas en el sitio, iconos Lucide y WebP. |
| Interacción | Motion para el menú y la isla, GSAP con ScrollTrigger para las apariciones, `three` (WebGPU) para las escenas y MapLibre para el mapa. Carga diferida y alternativa para movimiento reducido. |
| Formularios | `POST /api/contact`, atendido por `worker/index.ts`, envía el correo con el binding `send_email`. Límite de 5 por minuto e IP y honeypot. |
| Export | `next build` genera `out/` con HTML, CSS, JavaScript y recursos. Solo `/api/*` ejecuta código. |
| Hosting | Cloudflare Workers Static Assets. Wrangler 4.173.1 sirve el export y aplica `public/_headers`. |
| Publicación | GitHub Actions valida los PR y despliega después de fusionar uno en `release`. |

`app/` contiene las rutas `/` y `/en/` y los estilos. `components/landing/` reúne la interfaz y las
animaciones. `lib/localizable/` guarda los textos de cada idioma, `lib/contact.ts` la validación que
comparten formulario y Worker, y `lib/landing-content.ts` las categorías, pasos y destinos.
`public/` contiene los recursos. `wrangler.jsonc` define el Worker y el export servido.

El catálogo de códigos postales `public/cp/NN.json` viene de GeoNames (CC BY 4.0) y se regenera con
`node scripts/build-postal-codes.mjs MX.txt`.

## Correrlo localmente

Usa **Node.js 26.15.0** y **pnpm 12.29.0**.

```bash
git clone git@github.com:NormanSanchezDev/pideloenchinga-landing.git
cd pideloenchinga-landing
git switch develop
pnpm install --frozen-lockfile
pnpm dev
```

Abre `http://localhost:3000` para desarrollo con recarga. Para probar exactamente el export que
sirve Cloudflare:

```bash
pnpm lint
pnpm test:unit
pnpm build
pnpm test:responsive  # Playwright; requiere `pnpm exec playwright install chromium`
pnpm test:ui          # requiere Maestro CLI 2.8.0
pnpm exec wrangler deploy --dry-run
pnpm preview
```

`pnpm preview` vuelve a construir y abre Wrangler local en `http://127.0.0.1:8787`. Comprueba
la portada, la navegación con teclado, el movimiento reducido y que una ruta inexistente devuelve 404.

## Ramas y despliegue automático

| Rama | Uso |
| --- | --- |
| `main` | Rama principal del repositorio. |
| `develop` | Integración de cambios mediante pull requests. |
| `release` | Producción. Un PR fusionado en esta rama ejecuta el despliegue. |

Abre las ramas de trabajo desde `develop`. Para publicar, abre un PR de `develop` hacia `release`
y fusiónalo cuando pasen las comprobaciones. El [workflow de Cloudflare](./.github/workflows/cloudflare.yml)
ejecuta lint, compila el export, valida Wrangler y publica el Worker `pideloenchinga-com`.
También admite reejecutar el despliegue manualmente desde **Actions → Cloudflare → Run workflow**
seleccionando `release`.

En **Settings → Secrets and variables → Actions**, configura `CLOUDFLARE_ACCOUNT_ID` y
`CLOUDFLARE_API_TOKEN`. Usa un token de despliegue para la cuenta del Worker con permiso
**Workers Scripts: Edit** y el alcance más limitado que permita la cuenta. Si Wrangler también
administra dominios personalizados, incluye los permisos de rutas para esa zona.
[Configuración oficial de GitHub Actions para Cloudflare](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)

## Despliegue manual

Desde la rama `release`, inicia sesión en Wrangler con la cuenta de Cloudflare del proyecto.

```bash
git switch release
git pull --ff-only
pnpm install --frozen-lockfile
pnpm exec wrangler login --use-keyring --scopes account:read user:read workers:write workers_scripts:write workers_routes:write zone:read ssl_certs:write
pnpm exec wrangler whoami
pnpm deploy
```

`pnpm deploy` reconstruye y publica el export con Wrangler. Si hay varias cuentas, define
`CLOUDFLARE_ACCOUNT_ID` en el entorno de la terminal. Comprueba el HTTP 200 y los recursos en la
URL que reporta Wrangler. Para recuperar una versión, consulta
`pnpm exec wrangler deployments list` y ejecuta `pnpm exec wrangler rollback <VERSION_ID>`.

## Dominio y HTTPS

El dominio canónico es `https://pideloenchinga.com`. El Worker y la zona activa están en la cuenta
de Cloudflare asociada a la compra de iCloud. La ruta `pideloenchinga.com/*` sirve la landing
sobre el registro web proxied existente. `www.pideloenchinga.com` tiene su propio Custom Domain
para recibir tráfico y emitir su certificado.

La zona aplica una Single Redirect 301 a `www` y al HTTP del dominio raíz. El destino es
`https://pideloenchinga.com` y conserva ruta y query. Las rutas y la redirección se administran en
Cloudflare. Los deploys de GitHub Actions actualizan el Worker desde `release`. Para cambios de
dominio, compara los registros MX, SPF, DKIM y la verificación de iCloud Mail antes y después.
[Rutas de Workers](https://developers.cloudflare.com/workers/configuration/routing/routes/) ·
[Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) ·
[Single Redirects](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/)

```bash
curl -fsSI https://pideloenchinga.com/
curl -sSI 'https://www.pideloenchinga.com/?utm_source=check'
curl -sSI 'http://pideloenchinga.com/?utm_source=check'
dig +short MX pideloenchinga.com
dig +short TXT pideloenchinga.com
dig +short CNAME sig1._domainkey.pideloenchinga.com
```

El [índice de documentación](./docs/README.md) indica dónde consultar la arquitectura y el runbook de despliegue en el vault compartido.
