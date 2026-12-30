# EX08 · Muro de fotografías

Pasar restaurantId y photos con restaurantId, status approved, image, es/en alternativos, order y opcionalmente dishId. Se excluyen withdrawn, deleted y ajenas antes de crear imágenes. El anfitrión debe entregar solo recursos autorizados de AR12 y desmontar inmediatamente al retirar permisos. Sin votos ni subidas.

Adaptación del mosaico y marcos inclinados de Juanmaes83/escaparates-pro e1d26c4c1263ae46f23d582347ac7b7391cd79b2 en js/effects/grid/infinite-moodboard.js y js/effects/stack-scatter/polaroid-scatter.js. Usa una cuadrícula finita navegable sin motor 3D. A diferencia del recorrido de Celebraciones descrito en docs/LA-CUERDA-Y-LA-ENTRADA.md solo se presentan fotos aprobadas.

## Ensayo y relevo
Desde labs/muro-fotos con Node 24 y Playwright en el directorio superior del clon, ejecutar `node tests/server.mjs` (127.0.0.1:4180), `node --test tests/*.test.mjs` y `FOTOS=/tmp/muro-fotos node tests/ui.mjs`. CHROME admite un ejecutable alternativo. Para WebKit usar MOTOR=webkit.

Importar mount de index.mjs y llamar `const cerrar=mount(host,options)`. Ejecutar cerrar() al salir o cambiar de local. [Contrato de carta](../comun/README.md) cuando hay propuesta de plato. Los datos ficticios de tests/demo.mjs muestran el formato. Los recursos y permisos pertenecen al anfitrión. Sin dependencias nuevas. Adaptación propia autorizada por Juanma, sin incorporar bibliotecas ni activos externos.

Motor y recorridos de Chromium comprobados en escritorio a 320/390/1200 px, ES/EN, teclado, movimiento reducido a 320 y desmontaje. [Vídeo](evidence/partida.webm) y capturas en evidence. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla, revisión visual de Juanma y auditoría de Claude sobre permisos, CSP, ciclo de vida e integración apagada. Sin producción ni activación.
La revisión visual detectó pies de foto fuera del marco por una altura heredada. Corregido con altura automática y una aserción de contención en tests/ui.mjs.
title opcional con es/en. El muro carga lotes de doce, con carga diferida y retirada completa de tarjetas fallidas.
