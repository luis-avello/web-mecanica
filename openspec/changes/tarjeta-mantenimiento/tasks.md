# Tasks

## 1. Dependencias

- [x] 1.1 Definir la carga de `html2canvas-pro` y `jsPDF`: dado que Astro 7.1.6 no bundlea scripts (verificado en dev y build), cargarlas desde CDN con `import()` dinámico y versiones fijadas en la URL (`html2canvas-pro@2.6.7`, `jspdf@4.2.1`); verificar que las URLs responden 200 y que `npm run build` sigue exitoso (quedan fuera de `package.json`)

## 2. Página y plantilla de la tarjeta

- [x] 2.1 Crear `src/pages/mantencion.astro` con el formulario de 9 campos (fecha, patente, marca, modelo, año, kilometraje actual, próxima revisión, viscosidad de aceite, tipo de aceite), `<meta name="robots" content="noindex">` y script `<script client:load>` envuelto en IIFE; verificar con `npm run build` que la página se genera y que el menú principal y el sitemap NO enlazan a `/mantencion`
- [x] 2.2 Construir la plantilla de la tarjeta en formato A5 vertical con ancho fijo: logo del taller (`/assets/logo sin fondo.png`) arriba, campos capturados al centro, pie con dirección, WhatsApp y redes sociales tomados de `site.json`; verificar que la plantilla renderiza en pantalla con la estructura acordada (logo → campos → datos del taller)
- [x] 2.3 Conectar vista previa en vivo: los eventos `input` del formulario actualizan la plantilla, con patente normalizada a mayúsculas; verificar escribiendo en el formulario que la preview refleja los valores exactos

## 3. Validación

- [ ] 3.1 Implementar validación client-side con mensajes de error visibles por campo: obligatorios completos, patente con formato chileno (ej. `ABC-123`, `ABCD-123`), kilometrajes numéricos positivos, año entre 1950 y actual+1; bloquear la generación mientras existan errores; verificar con tests E2E en `tests/e2e/mantencion.spec.ts` (campos vacíos bloquean y muestran error; valores inválidos de kilometraje/año muestran error; datos válidos habilitan la generación) y ejecutar `npm run test:e2e` en verde

## 4. Exportación

- [ ] 4.1 Implementar exportación PNG: captura con `html2canvas-pro` (`scale: 2`) esperando `document.fonts.ready` y la decodificación del logo antes de capturar; botón "Descargar PNG" con filename `mantencion-<PATENTE>-<AAAA-MM-DD>.png` construido por concatenación de strings (sin template literals `${}` en el script); verificar con test E2E que la descarga produce un PNG con el nombre de archivo correcto
- [ ] 4.2 Implementar exportación PDF: `jsPDF` en A5 vertical (`'p', 'mm', 'a5'`) con `addImage` del mismo canvas capturado; botón "Descargar PDF" con filename `mantencion-<PATENTE>-<AAAA-MM-DD>.pdf`; verificar con test E2E que la descarga produce un PDF con el nombre correcto y que el archivo contiene la tarjeta

## 5. Verificación de integración

- [ ] 5.1 Agregar al spec E2E el flujo completo: llenar formulario con datos de ejemplo, generar PDF y PNG, y confirmar que al recargar la página el formulario aparece vacío y ningún dato queda almacenado (escenario "Sin persistencia"); verificar ejecutando `npm run test:e2e` con toda la suite en verde
- [ ] 5.2 Verificación manual cross-navegador con `astro dev --background`: abrir `/mantencion` en Chrome, Firefox y Safari (o emulación mobile) y confirmar que la tarjeta se renderiza igual (colores oklch de Tailwind v4, logo cargado, campos legibles); verificar que los archivos descargados abren correctamente en cada navegador

## Workflow follow-up

- Archivar el change (`openspec archive tarjeta-mantenimiento`) cuando la implementación esté completa y verificada.