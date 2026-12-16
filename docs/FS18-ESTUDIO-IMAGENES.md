# FS18 · Estudio de imágenes (modelo)

**Estado: modelo y adaptador en memoria. No hay proveedor externo conectado.** El comparador visual reutilizará en Studio el editor de la ficha 33 (fotografías desde el móvil, ya en main: recorte, luz y fondo con vista previa). Esta ficha fija las reglas del flujo para que el editor y cualquier proveedor que se autorice después las cumplan. La web no carga este módulo.

## Qué fija (`commerce/image-studio.mjs`)

- **Controles del comparador:** fondo (original, claro u oscuro), exposición y calidez, acotados. La vista previa (`cssFilter`) no cambia los bytes.
- **El original no se toca nunca.** La propuesta es un derivado con referencia al original, autor, licencia heredada, fecha y versión, y se guarda como **borrador**.
- **Cancelar o descartar** deja el original con los mismos bytes (se comprueba por su huella).
- **Proveedor externo, desde el servidor:**
  - cuota por sede y límites de tamaño y de coste;
  - metadatos reducidos: sin GPS ni datos del dispositivo;
  - registro de uso;
  - un error o la cuota agotada dejan el proyecto igual;
  - no se envían imágenes con personas sin una base adecuada.
- **Publicar** exige la revisión de cocina de aspecto, ingredientes y ración. Una imagen no acredita composición ni seguridad alimentaria.

## Pruebas

`node tests/fs18-image-studio.mjs` → 6/6 (16/12). Usa recursos ficticios (bytes sintéticos), no fotos reales.

## Pendiente

- Montar el comparador en Studio sobre el editor de la ficha 33, con dos recursos ficticios.
- Elegir proveedor, cuota y coste: lo decide el local; la llamada va en el servidor (05).
- Guardar el borrador en la biblioteca de medios del proyecto (Project Model v5), comprobando la ida y vuelta antes de persistir.

## Reversión

Módulo puro que la web no importa. Basta con revertir el commit.
