# Ficha 03 · Ensayo local de recuperación

Desde la raíz, con Node 22 o superior, ejecutar `node tests/restaurant-recovery.mjs`. Resultado local con Node 24 correcto. La prueba genera datos ficticios temporales, comprueba el precio de la versión antigua y los bytes de la imagen, y comprueba que no se sobrescriben carpetas existentes. También rechaza imágenes ausentes, enlaces simbólicos en archivos y referencias a otro local.

## Uso en una copia autorizada

1. Trabajar en una carpeta privada con una fila JSON de restaurant_projects que contenga id, version, name y snapshot v5. El JSON de emergencia de la ficha 01 tiene otro formato y no sirve como copia completa.
2. Preparar una copia local de restaurant-drafts con la subcarpeta UUID del restaurante. Usar solo exportaciones fiables y sin escrituras concurrentes.
3. Ejecutar `node scripts/restaurant-recovery.mjs fila.json restaurant-drafts/UUID destino-nuevo`, cambiando UUID por el identificador real. La operación no se conecta a servicios ni modifica el origen.
4. Revisar project.json, el directorio de imágenes y verified.json con tiempo y sumas SHA-256. Si el proceso falla, descartar solo la copia incompleta. Sin verified.json no se considera verificada. Las sumas comparan la copia con la exportación local y no demuestran la autenticidad del origen.

Alcance limitado a cloudPath de media y menu.dishes. No descarga URLs externas, no reconstruye usuarios y no escribe en Supabase. Pendiente probar una exportación real autorizada en entorno aislado, validar el resultado en el visor y comprobar que el segundo local conserva su estado. Bitácora general en docs/CONTINUIDAD.md.


## Ensayo del 15 de diciembre de 2026

La herramienta rechazaba rutas de otro local pero admitía discrepancias entre la fila y los campos projectId o version de la copia. Ahora se comprueban antes de crear el destino. Las exportaciones antiguas sin esos campos siguen admitidas.

Con Node 24.24.0, `node --check scripts/restaurant-recovery.mjs` y `node tests/restaurant-recovery.mjs` pasaron. Primera copia sintética en 3 ms con un plato y una imagen mínima compartida. No es una estimación para un restaurante real. La prueba compara el proyecto completo, los bytes de la foto y los datos de un segundo local ficticio con el mismo nombre de archivo. También prueba ambas incoherencias y el formato antiguo.

Siguiente acción de Juanma en entorno aislado autorizado. Comparar en el visor la carta, precios y fotos con la revisión de origen y anotar el tiempo y el estado del segundo local. No subir datos al repositorio.
