# EX05 · Tu plato ideal

Adaptación de Juanmaes83/Rubik-Sota-Director-de-Orquesta en dcf4b7ac9cd3b52008667effe47b47748b7dd4da, gesture-lab/zoltan/style-oracle/app.js. Conserva fases, abanico y revelación. Sustituye la selección binaria por el filtrado explícito del patrón commerce/sumiller.mjs de Food Studio (e954f924). Reutiliza carta de EX01, estilos de EX02 y añade escena compartida con Shadow DOM, idioma y pruebas en labs/comun.

Cada plato lleva tags con una o varias opciones de cada par salty/sweet, hot/cold y light/rich. Sin preferencia se omite el filtro. Se muestran hasta tres platos por coincidencia de sabor, temperatura y contundencia, en ese orden. Desempata el orden de carta. Los desconocidos se explican y las fichas sin etiquetas van detrás. Sin inferencias alimentarias.

## Ensayo y relevo
Desde labs/plato-ideal con Node 24 y Playwright en el directorio superior del clon, ejecutar `node tests/server.mjs` (127.0.0.1:4177), `node --test tests/*.test.mjs` y `FOTOS=/tmp/plato-ideal node tests/ui.mjs`. CHROME admite un ejecutable alternativo. Para WebKit usar MOTOR=webkit.

Importar mount de index.mjs y llamar `const cerrar=mount(host,options)`. Ejecutar cerrar() al salir o cambiar de local. [Contrato de carta](../comun/README.md) cuando hay propuesta de plato. Los datos ficticios de tests/demo.mjs muestran el formato. Los recursos y permisos pertenecen al anfitrión. Sin dependencias nuevas. Adaptación propia autorizada por Juanma, sin incorporar bibliotecas ni activos externos.

Motor y recorridos de Chromium comprobados en escritorio a 320/390/1200 px, ES/EN, teclado, movimiento reducido a 320 y desmontaje. [Vídeo](evidence/partida.webm) y capturas en evidence. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla, revisión visual de Juanma y auditoría de Claude sobre permisos, CSP, ciclo de vida e integración apagada. Sin producción ni activación.
