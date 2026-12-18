# Design

## Context

Sitio Astro 100% estático (una sola página, contenido en `src/content/*.json`). No hay backend, base de datos ni endpoints de servidor, y la decisión de producto es conservarlo así (ver proposal.md — Why). La identidad visual del taller está en `src/content/site.json` y el logo en `public/assets/logo sin fondo.png` / `.webp`. El sitio usa Tailwind CSS v4, que emite colores en `oklch()`.

## Goals / Non-Goals

**Goals:**

- Una página nueva `/mantencion` con formulario + vista previa en vivo de la tarjeta.
- Generar PDF e imagen PNG en el navegador a partir de una única plantilla HTML.
- Reutilizar los datos del taller (`site.json`) y el logo existentes, sin duplicar contenido.

**Non-Goals:**

- Persistencia, historial o re-emisión de tarjetas.
- Backend, base de datos, autenticación o protección con clave.
- Envío automático por WhatsApp/email (la entrega es descarga manual de los archivos).
- Catálogo de servicios ejecutados ni datos del cliente (fuera del alcance acordado).

## Decisions

### 1. Stack de generación: `html2canvas-pro` + `jsPDF` cargados desde CDN

- **Plantilla HTML → canvas (PNG)** con `html2canvas-pro`: captura un elemento DOM y devuelve un `canvas`.
- **Mismo canvas → PDF** con `jsPDF`: `new jsPDF('p', 'mm', 'a5')` + `doc.addImage(canvas, 'PNG', ...)` + `doc.save(...)`.
- Una sola plantilla produce ambas salidas; no hay que mantener dos renderers.
- **Por qué `html2canvas-pro` y no `html2canvas` original**: el original no soporta funciones de color modernas (`oklch()`), y Tailwind v4 las emite; el fork sí las soporta.
- **Carga desde CDN con `import()` dinámico, no desde `package.json`**: Astro 7.1.6 (versión del proyecto) NO bundlea `<script client:load>` ni `<script type="module" src>` — los sirve tal cual en dev y build (verificado empíricamente), por lo que un `import` estático de npm rompería el script (SyntaxError al ejecutarse como script clásico). Las librerías se cargan con `await import('<url CDN>')` dentro del script clásico (el `import()` dinámico sí funciona en scripts clásicos) y solo al pulsar "Descargar", con versiones fijadas en la URL: `https://cdn.jsdelivr.net/npm/html2canvas-pro@2.6.7/+esm` y `https://cdn.jsdelivr.net/npm/jspdf@4.2.1/+esm`. La página queda ligera (no descarga las librerías hasta que se usan) y consistente con el uso de CDN que ya tiene el sitio (Google Fonts).
- **Alternativas descartadas**: vendor de los builds ESM en `public/vendor/` (código de librería en el repo y actualización manual), `html2pdf.js` (wrapper menos flexible), `pdfmake` (PDF programático obligaría a un segundo renderer para el PNG), Puppeteer/server-side (imposible en hosting estático).

### 2. Plantilla de tarjeta con tamaño fijo A5 vertical

- Contenedor con ancho fijo (~559px ≈ A5 a 96dpi) para que la captura sea consistente entre dispositivos.
- Captura con `scale: 2` para calidad de impresión; PDF en formato A5 (`mm`).
- Estructura: logo arriba → campos capturados → pie con datos del taller (dirección, WhatsApp, redes de `site.json`).
- El nombre de archivo sugerido: `mantencion-<PATENTE>-<AAAA-MM-DD>.pdf` / `.png`.

### 3. Página con vista previa en vivo

- Formulario a la izquierda (desktop) / arriba (mobile); vista previa de la tarjeta a la derecha/abajo, actualizada mientras el usuario escribe.
- La vista previa es la misma plantilla que se captura: lo que se ve es lo que se exporta.
- Botones separados "Descargar PDF" y "Descargar PNG"; ambos disparan la misma captura y exportan el formato correspondiente.

### 4. Validación en el cliente

- Campos obligatorios: fecha, patente, marca, modelo, año, kilometraje actual, próxima revisión, viscosidad y tipo de aceite.
- Patente: se normaliza a mayúsculas y se acepta el formato chileno (ej. `ABC-123`, `ABCD-123`) con una expresión regular permisiva.
- Kilometrajes y año: numéricos, positivos, con rangos razonables (año 1950–actual+1).
- Mensajes de error visibles por campo (requisito de la spec); la generación se bloquea si hay errores.

### 5. Cumplimiento de las reglas del proyecto (AGENTS.md)

- Script de la página en `<script client:load>` envuelto en IIFE.
- Prohibido usar template literals con `${}` dentro del script de Astro: usar concatenación de strings para filenames y textos dinámicos.
- La página no se enlaza desde menú ni sitemap; se agrega `<meta name="robots" content="noindex">` para evitar indexación.

## Risks / Trade-offs

- [`html2canvas-pro` es un fork menos maduro que el original] → La tarjeta usa CSS simple (sin filtros ni blend modes); se prueba en Chrome, Firefox y Safari (mobile) antes de dar por pronta la feature; versión fijada en la URL del CDN.
- [Dependencia de CDN en runtime para generar las tarjetas] → Riesgo aceptado: el sitio ya depende de Google Fonts; si el CDN falla, el mensaje de error se muestra al usuario y no se genera un archivo corrupto. Versión fijada en la URL para evitar sorpresas por updates.
- [Imágenes/fuentes pueden no estar cargadas al capturar] → Esperar `document.fonts.ready` y la decodificación del logo (`img.decode()`) antes de la captura.
- [Cualquiera con el link puede generar tarjetas] → Riesgo aceptado: acceso solo por URL directa, sin indexación; el impacto es bajo (genera documentos, no modifica datos).
- [Sin persistencia, un error de tipeo obliga a re-ingresar datos] → Aceptado; la vista previa en vivo reduce el error antes de generar.
- [Espacios en el nombre del archivo del logo (`logo sin fondo.png`)] → Usar la URL correctamente codificada o renombrar el asset a `logo-sin-fondo.png` durante la implementación.

## Migration Plan

No aplica: la página es aditiva (no modifica secciones existentes). Rollback = eliminar la ruta `src/pages/mantencion.astro` y las dependencias nuevas.

## Open Questions

- ¿Agregar en el futuro la opción de compartir por WhatsApp automáticamente (Web Share API con archivo)? No bloquea esta implementación: la descarga manual cubre el flujo acordado.