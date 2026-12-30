# EX10 · Recuerdos sonoros

options.memories contiene id, restaurantId, consent explícito, es/en, image, capturedAt con zona, place y track opcional de la casa. options.zone controla la fecha local. Al retirar consentimiento o borrar desde el producto, llamar cerrar.remove(id) para retirar la copia de la sesión y parar el audio. El anfitrión gestiona el borrado persistente. Sin identificación de música, almacenamiento ni ubicación automática.

Adaptación del filtrado temporal de Juanmaes83/RECUERDOS-SONOROS 91bdb83800196dc2a82bdc956f3bfe31ae308166 en src/domain/memory-index.ts. Reutiliza el reproductor y catálogo local de EX09 y respeta la separación de locales de docs/CELEBRACIONES.md.

## Ensayo y relevo
Desde labs/recuerdos-sonoros con Node 24 y Playwright en el directorio superior del clon, ejecutar `node tests/server.mjs` (127.0.0.1:4182), `node --test tests/*.test.mjs` y `FOTOS=/tmp/recuerdos-sonoros node tests/ui.mjs`. CHROME admite un ejecutable alternativo. Para WebKit usar MOTOR=webkit.

Importar mount de index.mjs y llamar `const cerrar=mount(host,options)`. Ejecutar cerrar() al salir o cambiar de local. [Contrato de carta](../comun/README.md) cuando hay propuesta de plato. Los datos ficticios de tests/demo.mjs muestran el formato. Los recursos y permisos pertenecen al anfitrión. Sin dependencias nuevas. Adaptación propia autorizada por Juanma, sin incorporar bibliotecas ni activos externos.

Motor y recorridos de Chromium comprobados en escritorio a 320/390/1200 px, ES/EN, teclado, movimiento reducido a 320 y desmontaje. [Vídeo](evidence/partida.webm) y capturas en evidence. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla, revisión visual de Juanma y auditoría de Claude sobre permisos, CSP, ciclo de vida e integración apagada. Sin producción ni activación.
title opcional con es/en. Retirar otro recuerdo conserva la reproducción y selección actuales.
