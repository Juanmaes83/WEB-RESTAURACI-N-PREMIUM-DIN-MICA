# EX09 · Paisajes sonoros

options.places admite es/en, track y dishId opcional. La imagen image es opcional. Al traducir sigue la misma pista en bucle. Al cambiar de lugar o cerrar se descarga el audio. Al ocultar la página se pausa. Pistas propias según assets/biblioteca/musica-casa/PROVENANCE.md. Revisar uso público antes de activar.

Se adapta el modelo de espacios de Juanmaes83/places-have-sound c9460413842d38da289f6effc2430304c1dd365f en app/soundscapes.ts y el ciclo play/stop/destroy de tocadiscos.js de Food Studio e954f924. Se omite la persistencia de app/listening.ts. player.mjs se comparte con EX10.

## Ensayo y relevo
Desde labs/paisajes-sonoros con Node 24 y Playwright en el directorio superior del clon, ejecutar `node tests/server.mjs` (127.0.0.1:4181), `node --test tests/*.test.mjs` y `FOTOS=/tmp/paisajes-sonoros node tests/ui.mjs`. CHROME admite un ejecutable alternativo. Para WebKit usar MOTOR=webkit.

Importar mount de index.mjs y llamar `const cerrar=mount(host,options)`. Ejecutar cerrar() al salir o cambiar de local. [Contrato de carta](../comun/README.md) cuando hay propuesta de plato. Los datos ficticios de tests/demo.mjs muestran el formato. Los recursos y permisos pertenecen al anfitrión. Sin dependencias nuevas. Adaptación propia autorizada por Juanma, sin incorporar bibliotecas ni activos externos.

Motor y recorridos de Chromium comprobados en escritorio a 320/390/1200 px, ES/EN, teclado, movimiento reducido a 320 y desmontaje. [Vídeo](evidence/partida.webm) y capturas en evidence. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla, revisión visual de Juanma y auditoría de Claude sobre permisos, CSP, ciclo de vida e integración apagada. Sin producción ni activación.
