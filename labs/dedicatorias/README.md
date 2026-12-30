# EX11 · Dedicatorias interactivas

Por defecto el borrador es local. Deshacer restaura dibujo y texto tras borrar. allowDownload permite guardar un PNG local con la marca. allowBook requiere ref con id y onAction. Solo tras consentimiento explícito y pulsación se entrega {experience:"EX11",action:"libro",ids:[],ref,image} con image de tipo Blob PNG. La integración con Celebraciones comprueba permisos, modera y gestiona persistencia. El laboratorio solo simula el receptor y permite reintentar.

Juanmaes83/Rubik-Sota-Director-de-Orquesta dcf4b7ac9cd3b52008667effe47b47748b7dd4da, gesture-lab/air-draw/index.html remite al original Juanmaes83/Air-Draw 65df275922d0163327f82834667f8842c7c91b83, static/js/drawing.js. Se adapta drawLine con extremos redondos y coordenadas normalizadas sin seguimiento de manos. El libro de Celebraciones conserva su gestión de permisos.

## Ensayo y relevo
Desde labs/dedicatorias con Node 24 y Playwright en el directorio superior del clon, ejecutar `node tests/server.mjs` (127.0.0.1:4183), `node --test tests/*.test.mjs` y `FOTOS=/tmp/dedicatorias node tests/ui.mjs`. CHROME admite un ejecutable alternativo. Para WebKit usar MOTOR=webkit.

Importar mount de index.mjs y llamar `const cerrar=mount(host,options)`. Ejecutar cerrar() al salir o cambiar de local. [Contrato de carta](../comun/README.md) cuando hay propuesta de plato. Los datos ficticios de tests/demo.mjs muestran el formato. Los recursos y permisos pertenecen al anfitrión. Sin dependencias nuevas. Adaptación propia autorizada por Juanma, sin incorporar bibliotecas ni activos externos.

Motor y recorridos de Chromium comprobados en escritorio a 320/390/1200 px, ES/EN, teclado, movimiento reducido a 320 y desmontaje. [Vídeo](evidence/partida.webm) y capturas en evidence. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla, revisión visual de Juanma y auditoría de Claude sobre permisos, CSP, ciclo de vida e integración apagada. Sin producción ni activación.
