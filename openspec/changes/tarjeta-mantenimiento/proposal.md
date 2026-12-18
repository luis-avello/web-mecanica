# Proposal

## Why

Mecánica Avello necesita entregar a cada cliente una tarjeta de servicios de mantenimiento una vez realizada la mantención de su vehículo. Hoy no existe forma de generar este documento: la entrega se hace informalmente y el cliente no recibe un respaldo profesional del servicio realizado.

## What Changes

- Se agrega una página nueva (`/mantencion`) con un formulario donde el staff del taller ingresa los datos de la mantención: fecha, patente, marca/modelo/año, kilometraje actual, kilometraje de próxima revisión, viscosidad de aceite y tipo de aceite utilizado.
- Se genera la tarjeta de mantenimiento como **PDF** e **imagen PNG** directamente en el navegador (client-side), sin backend.
- La tarjeta incluye el logo del taller al inicio y los datos de contacto del taller al final (dirección, WhatsApp, redes sociales), tomados de `src/content/site.json`.
- Se ofrecen opciones para descargar y/o compartir los archivos generados con el cliente.
- Sin persistencia: no se guarda historial de tarjetas; el sitio sigue siendo 100% estático.
- La página no se enlaza desde el menú ni el sitemap principal; se accede por URL directa, sin login.

## Capabilities

### New Capabilities

- `tarjeta-mantenimiento`: Generación de la tarjeta de servicios de mantenimiento a partir de los datos capturados en el formulario, incluyendo la estructura del documento, la validación de los datos de entrada y la exportación en PDF e imagen.

### Modified Capabilities

Ninguna — el proyecto aún no tiene specs existentes.

## Impact

- Nueva página: `src/pages/mantencion.astro` (formulario + generación de documentos).
- Nuevas dependencias client-side para generar PDF e imagen (se eligirán durante el diseño/implementación; candidatos: `jspdf`, `html2canvas` o alternativas).
- Datos reutilizados: identidad del taller desde `src/content/site.json` y logo desde `public/assets/`.
- Sin impacto en secciones existentes ni en el build: el sitio permanece estático, sin base de datos ni endpoints de servidor.