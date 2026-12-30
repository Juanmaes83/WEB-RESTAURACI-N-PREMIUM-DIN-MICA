# EX06 · Cartas de premios

El servidor aporta receipt con id, restaurantId, authorized, revoked opcional y prize. Un prize nulo indica sin premio. Un objeto con es, en y opcionalmente expires (texto de fecha validado por el anfitrión), image y dishId garantiza la presentación aunque no haya carta. La acción codigo comunica el ID del recibo al anfitrión, que debe verificarlo y mostrar el código según docs/JUEGOS-DEL-CLUB.md. El laboratorio no emite códigos ni decide vigencia, premios o entregas.

Juanmaes83/escaparates-pro e1d26c4c1263ae46f23d582347ac7b7391cd79b2, js/effects/3d-perspective/card-flip-3d.js y js/effects/glassmorphism/holographic-card.js. Se adapta el giro Y y reflejo a CSS sin Three.js, conservando el soporte de movimiento reducido de EX02.

## Ensayo y relevo
Desde labs/cartas-premios con Node 24 y Playwright en el directorio superior del clon, ejecutar `node tests/server.mjs` (127.0.0.1:4178), `node --test tests/*.test.mjs` y `FOTOS=/tmp/cartas-premios node tests/ui.mjs`. CHROME admite un ejecutable alternativo. Para WebKit usar MOTOR=webkit.

Importar mount de index.mjs y llamar `const cerrar=mount(host,options)`. Ejecutar cerrar() al salir o cambiar de local. [Contrato de carta](../comun/README.md) cuando hay propuesta de plato. Los datos ficticios de tests/demo.mjs muestran el formato. Los recursos y permisos pertenecen al anfitrión. Sin dependencias nuevas. Adaptación propia autorizada por Juanma, sin incorporar bibliotecas ni activos externos.

Motor y recorridos de Chromium comprobados en escritorio a 320/390/1200 px, ES/EN, teclado, movimiento reducido a 320 y desmontaje. [Vídeo](evidence/partida.webm) y capturas en evidence. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla, revisión visual de Juanma y auditoría de Claude sobre permisos, CSP, ciclo de vida e integración apagada. Sin producción ni activación.
