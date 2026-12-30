# EX12 · Campañas y eventos

Reparto confirmado en #456. Presentación de un evento existente en options.event con id, es, en, fecha ISO con desfase, zona IANA, estado, programa de objetos hora/es/en (hora local ya formateada) e ids de carta. El reloj options.now solo se fija en pruebas. La fecha local distingue próximo, hoy y día pasado. El anfitrión debe actualizar el montaje al cambiar fecha, aforo o estado, incluido el cierre dentro del día. Completo y terminado deshabilitan avisos. Nunca crea un evento, vende, invita, calcula aforo ni reserva.

Se adapta el recorrido de cartel y programa de Juanmaes83/escaparates-pro e1d26c4c1263ae46f23d582347ac7b7391cd79b2 en labs/premium-vault/visual-mechanics/event-campaign-sequence-studio-pro/campaign-config.js sin sus marcas, vídeos o enlaces. Se respeta docs/GRUPOS-Y-EVENTOS.md de clientes/evento-un-enlace y la integración de Claude.

## Ensayo y relevo
Desde labs/campanas-eventos con Node 24 y Playwright en el directorio superior del clon, ejecutar `node tests/server.mjs` (127.0.0.1:4184), `node --test tests/*.test.mjs` y `FOTOS=/tmp/campanas-eventos node tests/ui.mjs`. CHROME admite un ejecutable alternativo. Para WebKit usar MOTOR=webkit.

Importar mount de index.mjs y llamar `const cerrar=mount(host,options)`. Ejecutar cerrar() al salir o cambiar de local. [Contrato de carta](../comun/README.md) cuando hay propuesta de plato. Los datos ficticios de tests/demo.mjs muestran el formato. Los recursos y permisos pertenecen al anfitrión. Sin dependencias nuevas. Adaptación propia autorizada por Juanma, sin incorporar bibliotecas ni activos externos.

Motor y recorridos de Chromium comprobados en escritorio a 320/390/1200 px, ES/EN, teclado, movimiento reducido a 320 y desmontaje. [Vídeo](evidence/partida.webm) y capturas en evidence. WebKit pendiente por HTTP 403 del CDN. Pendientes dispositivo físico, lector de pantalla, revisión visual de Juanma y auditoría de Claude sobre permisos, CSP, ciclo de vida e integración apagada. Sin producción ni activación.
