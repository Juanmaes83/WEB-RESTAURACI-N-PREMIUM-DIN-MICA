# EX06 · Cartas de premios

El anfitrión pasa restaurantId y receipt con id, restaurantId, dishId, authorized y revoked opcional. Presenta el resultado recibido sin elegir, adjudicar ni canjear. El anfitrión debe verificarlo en servidor, mantener estable la asignación por ID y desmontar ante retirada. El booleano de la muestra no autoriza operaciones. Claude conectará AR09/10 y revisará las reglas de docs/JUEGOS-DEL-CLUB.md.

Juanmaes83/escaparates-pro e1d26c4c1263ae46f23d582347ac7b7391cd79b2, js/effects/3d-perspective/card-flip-3d.js y js/effects/glassmorphism/holographic-card.js. Se adapta el giro Y y reflejo a CSS sin Three.js, conservando el soporte de movimiento reducido de EX02.

## Ensayo y relevo
Desde labs/cartas-premios con Node 24 y Playwright en el directorio superior del clon, ejecutar `node tests/server.mjs` (127.0.0.1:4178), `node --test tests/*.test.mjs` y `FOTOS=/tmp/cartas-premios node tests/ui.mjs`. CHROME admite un ejecutable alternativo. Para WebKit usar MOTOR=webkit.

Importar mount de index.mjs y llamar `const cerrar=mount(host,options)`. Ejecutar cerrar() al salir o cambiar de local. [Contrato de carta](../comun/README.md) cuando hay propuesta de plato. Los datos ficticios de tests/demo.mjs muestran el formato. Los recursos y permisos pertenecen al anfitrión. Sin dependencias nuevas. Adaptación propia autorizada por Juanma, sin incorporar bibliotecas ni activos externos.

Motor y recorridos de Chromium comprobados en escritorio a 320/390/1200 px, ES/EN, teclado, movimiento reducido a 320 y desmontaje. [Vídeo](evidence/partida.webm) y capturas en evidence. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla, revisión visual de Juanma y auditoría de Claude sobre permisos, CSP, ciclo de vida e integración apagada. Sin producción ni activación.
