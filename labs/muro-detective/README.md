# EX07 · Muro detective

En options.puzzle indicar caso (ajo, limon, azafran, tomate, aceite o chocolate), dishId y confirmado verdadero tras comprobar el ingrediente. title opcional con es/en. También se aceptan tres clues y tres o más choices con id y answer. Se barajan al montar y reiniciar. Sin registro.

Se adapta el recorrido de tres pasos de Juanmaes83/escaparates-pro e1d26c4c1263ae46f23d582347ac7b7391cd79b2 en labs/interactive-boards-source/casebook-pro-v2/index.html (story.steps y títulos). Tablero y lista comparten el mismo orden sin importar el editor ni su exportación.

## Ensayo y relevo
Desde labs/muro-detective con Node 24 y Playwright en el directorio superior del clon, ejecutar `node tests/server.mjs` (127.0.0.1:4179), `node --test tests/*.test.mjs` y `FOTOS=/tmp/muro-detective node tests/ui.mjs`. CHROME admite un ejecutable alternativo. Para WebKit usar MOTOR=webkit.

Importar mount de index.mjs y llamar `const cerrar=mount(host,options)`. Ejecutar cerrar() al salir o cambiar de local. [Contrato de carta](../comun/README.md) cuando hay propuesta de plato. Los datos ficticios de tests/demo.mjs muestran el formato. Los recursos y permisos pertenecen al anfitrión. Sin dependencias nuevas. Adaptación propia autorizada por Juanma, sin incorporar bibliotecas ni activos externos.

Motor y recorridos de Chromium comprobados en escritorio a 320/390/1200 px, ES/EN, teclado, movimiento reducido a 320 y desmontaje. [Vídeo](evidence/partida.webm) y capturas en evidence. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla, revisión visual de Juanma y auditoría de Claude sobre permisos, CSP, ciclo de vida e integración apagada. Sin producción ni activación.
