# Spec Delta

## Purpose

Permite al staff del taller generar la tarjeta de servicios de mantenimiento de un vehículo una vez realizada la mantención, capturando sus datos en un formulario y exportándola como PDF e imagen para entregarla al cliente.

## ADDED Requirements

### Requirement: Página de captura de mantención

El sistema SHALL ofrecer una página accesible por URL directa (`/mantencion`) que presente un formulario con los campos: fecha, patente, marca, modelo, año, kilometraje actual, kilometraje de próxima revisión, viscosidad de aceite y tipo de aceite utilizado. La página MUST NOT estar enlazada desde el menú principal ni desde el sitemap.

#### Scenario: Acceso por URL directa

- **WHEN** el staff del taller navega a `/mantencion`
- **THEN** se muestra el formulario de captura de mantención con todos los campos listados

#### Scenario: La página no se descubre desde la navegación

- **WHEN** un visitante recorre el sitio principal
- **THEN** no encuentra ningún enlace a `/mantencion` en el menú ni en el sitemap

### Requirement: Validación de datos antes de generar

El sistema SHALL validar los campos obligatorios del formulario antes de generar la tarjeta y MUST bloquear la generación mientras exista al menos un campo obligatorio vacío o inválido, mostrando mensajes de error visibles junto a cada campo.

#### Scenario: Campos obligatorios vacíos

- **WHEN** el usuario intenta generar la tarjeta con uno o más campos obligatorios vacíos
- **THEN** la generación se bloquea y se muestran mensajes de error en los campos faltantes

#### Scenario: Kilometraje inválido

- **WHEN** el usuario ingresa un valor no numérico o negativo en kilometraje actual o próxima revisión
- **THEN** la generación se bloquea y se muestra un mensaje de error en el campo correspondiente

#### Scenario: Datos válidos

- **WHEN** el usuario completa todos los campos obligatorios con valores válidos
- **THEN** el sistema permite generar la tarjeta

### Requirement: Estructura de la tarjeta de mantenimiento

La tarjeta generada SHALL mostrar, en este orden: el logo del taller al inicio; los datos capturados (fecha, patente, marca, modelo, año, kilometraje actual, próxima revisión, viscosidad y tipo de aceite); y al final los datos del taller (dirección, WhatsApp y redes sociales) tomados de `site.json`. Los datos mostrados MUST coincidir con los ingresados en el formulario.

#### Scenario: Tarjeta completa

- **WHEN** se genera la tarjeta con datos válidos
- **THEN** el documento muestra el logo arriba, los campos capturados en el medio y los datos de contacto del taller al pie

#### Scenario: Datos reflejados fielmente

- **WHEN** el usuario ingresa una patente, kilometrajes y tipo de aceite específicos
- **THEN** la tarjeta muestra exactamente esos valores en sus campos correspondientes

### Requirement: Exportación en PDF

El sistema SHALL generar la tarjeta en formato PDF directamente en el navegador del usuario, sin depender de ningún servidor, y SHALL poner el archivo a disposición para su descarga.

#### Scenario: Generación del PDF

- **WHEN** el usuario confirma la generación con datos válidos
- **THEN** se genera un archivo PDF con la tarjeta y queda disponible para descargar

### Requirement: Exportación en imagen

El sistema SHALL generar además una imagen PNG de la tarjeta directamente en el navegador del usuario y ponerla a disposición para su descarga, permitiendo enviarla rápidamente por mensajería.

#### Scenario: Generación de la imagen

- **WHEN** el usuario confirma la generación con datos válidos
- **THEN** se genera un archivo PNG con la tarjeta y queda disponible para descargar

### Requirement: Sin persistencia de datos

El sistema SHALL procesar los datos del formulario únicamente en el navegador para generar la tarjeta, sin almacenarlos en base de datos, servidor ni almacenamiento persistente, y sin enviarlos a ningún servicio externo.

#### Scenario: Ningún dato queda guardado

- **WHEN** el usuario genera la tarjeta y luego recarga la página
- **THEN** el formulario se muestra vacío y ningún dato de la mantención anterior está disponible