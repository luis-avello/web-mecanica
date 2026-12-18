# Mecánica Avello SPA

Sitio web single-page para un taller mecánico especializado en vehículos 4x4, SUV y camionetas.

**Sitio en producción**: https://mecanicaavello.cl

## 🚀 Estructura del proyecto

```text
/
├── public/
│   ├── assets/                  # Imágenes (acceso directo por URL)
│   │   ├── logo sin fondo.webp  # + otros archivos de logo en la raíz
│   │   ├── inicio/
│   │   ├── quienes-somos/
│   │   ├── servicios/
│   │   ├── productos/
│   │   ├── proyectos/
│   │   └── ubicacion/
│   ├── favicon.ico
│   ├── favicon.svg
│   ├── og-image.jpg             # Imagen para redes sociales (Open Graph)
│   └── robots.txt
├── scripts/
│   └── validate-content.mjs     # Validador de JSON e imágenes referenciadas
├── src/
│   ├── components/              # Componentes Astro
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   ├── Hero.astro
│   │   ├── Section.astro
│   │   ├── About.astro          # Quiénes Somos (usa Gallery)
│   │   ├── CardGrid.astro       # Grilla reutilizable para servicios y productos
│   │   ├── Gallery.astro        # Carrusel de imágenes con swipe (About, Projects)
│   │   ├── Projects.astro
│   │   ├── Videos.astro         # Videos de YouTube con lazy-load
│   │   ├── Location.astro
│   │   ├── Contact.astro
│   │   └── icons/               # Iconos como componentes Astro
│   │       ├── IconInstagram.astro
│   │       ├── IconMail.astro
│   │       ├── IconPhone.astro
│   │       ├── IconPlay.astro
│   │       └── IconWhatsApp.astro
│   ├── content/                 # Contenido externalizado (JSON)
│   │   ├── site.json
│   │   ├── about.json
│   │   ├── services.json
│   │   ├── products.json
│   │   ├── projects.json
│   │   └── videos.json
│   ├── pages/
│   │   └── index.astro
│   └── styles/
│       └── global.css
├── tests/
│   ├── content.test.mjs         # Tests de contenido (node:test)
│   └── e2e/                     # Tests end-to-end (Playwright)
│       ├── carousel.spec.ts
│       ├── header.spec.ts
│       ├── seo.spec.ts
│       └── videos.spec.ts
├── openspec/                    # OpenSpec (workflow spec-driven)
└── package.json
```

## 🧞 Comandos

Todos los comandos se ejecutan desde la raíz del proyecto:

| Comando                  | Acción                                       |
| ------------------------ | -------------------------------------------- |
| `npm install`            | Instala las dependencias                     |
| `astro dev --background` | Inicia el dev server en `localhost:4321`     |
| `astro dev status`       | Verifica si el dev server está corriendo     |
| `astro dev logs`         | Muestra los logs del dev server              |
| `astro dev stop`         | Detiene el dev server                        |
| `npm run build`          | Construye el sitio de producción en `./dist/`|
| `npm run preview`        | Previsualiza el build localmente             |
| `npm test`               | Corre los tests de contenido (node:test)     |
| `npm run test:content`   | Valida JSONs de contenido e imágenes         |
| `npm run test:e2e`       | Corre los tests e2e (Playwright)             |
| `npm run test:e2e:ui`    | Corre los tests e2e con la UI de Playwright  |
| `npm run test:e2e:headed`| Corre los tests e2e con navegador visible    |

## 📝 Gestión de contenido

Todo el contenido editable vive en `src/content/` como archivos JSON. Las imágenes se referencian con rutas absolutas tipo `/assets/...` (carpeta `public/assets/`).

### Información del sitio

Edita `src/content/site.json` — teléfono, WhatsApp, Instagram, email, YouTube, dirección, `mapsUrl` y `agendaGestioncar` (link de agendamiento en Gestióncar).

### Actualizar "Quiénes Somos"

Edita `src/content/about.json` — `title`, `paragraphs` y `galleryImages`. Las imágenes están en `public/assets/quienes-somos/`.

### Actualizar Servicios y Productos

Edita `src/content/services.json` y `src/content/products.json` — cada ítem tiene `name`, `image` e `icon`. Ambos se renderizan con el componente `CardGrid`.

### Actualizar Proyectos

Edita `src/content/projects.json` — `projects` (nombre + `icon`) y `galleryImages` (carrusel). Las imágenes están en `public/assets/proyectos/`.

### Actualizar Videos

Edita `src/content/videos.json` — cada video tiene `title` y `embedId` (ID del video de YouTube). Los IDs ya están cargados con los videos reales del canal.

## 🎨 Diseño y stack

- **Framework**: Astro v7.1.6 + Tailwind CSS v4 (vía `@tailwindcss/vite`)
- **Integraciones**: `@astrojs/sitemap` (sitemap generado en el build), `@vercel/analytics`, `@vercel/speed-insights`
- **Tipografía**: `@tailwindcss/typography`
- **Tests**: `node:test` (contenido) + Playwright (e2e)
- **Node**: se requiere `>= 22.12.0`
- **Tema**: Dark (#0A0A0A fondo, #E31E24 acento rojo, texto blanco)
- **Secciones**: inicio, quienes-somos, servicios, productos, proyectos, videos, ubicación, contacto

## 🧪 Testing

Tres niveles de verificación:

1. **Tests de contenido** (`npm test`) — validan la estructura de los JSON en `src/content/` y que las imágenes referenciadas existan en `public/assets/`.
2. **Validador** (`npm run test:content`) — script en `scripts/validate-content.mjs` que revisa campos requeridos y rutas de assets, reportando errores y advertencias.
3. **Tests e2e** (`npm run test:e2e`) — Playwright cubre carrusel (swipe/dots), header (menú móvil), SEO y sección de videos. Requieren el dev server o el build en marcha.

## 📋 OpenSpec

El proyecto usa OpenSpec para el workflow spec-driven: cambios planificados en `openspec/changes/` y specs vigentes en `openspec/specs/`. La configuración está en `openspec/config.yaml` y los artefactos se escriben en español.

## ⚠️ Notas importantes

- **Sin template literals** (`${}`) en `<script client:load>` — Astro los interpreta como expresiones; usar concatenación (`'texto ' + variable`)
- **Envolver todos los scripts `client:load` en una IIFE** para evitar colisiones de scope global entre componentes
- **El menú móvil** va fuera de `<header>`, con `z-[9999]` y usa el atributo `data-menu-open`
- **Gestos de swipe** usan mousedown/mouseup + touchstart/touchend, con listeners de `mouseup`/`touchend` en `window`
- **Las imágenes van en `public/assets/`** para acceso directo por URL (no en `src/assets/`)