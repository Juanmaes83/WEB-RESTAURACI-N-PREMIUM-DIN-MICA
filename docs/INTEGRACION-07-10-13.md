# Carta, especiales y salida a pedido · 16 de diciembre de 2026

Borrador de integración sobre main a2b7b020 (incluye #242 y #244). Esta es una única candidata para comprobar juntos los cambios ya revisados por separado. Evitar integrar dos veces los mismos cambios. No modifica la configuración de producción ni inicia pagos.

| Origen | Comprobación previa | Qué conservar |
|---|---|---|
| #197 e291a309 | 3 de 3 | Foco en categoría, plato y retorno al agotar o reactivar. Al retirar la categoría, foco en Cerrar. |
| #243 a224d0f7 | 10 de 10 tras repetir hornada | Al reabrir el editor, recuperar horario y aviso de reposición. Mantener el agotado y los cambios sin guardar. |
| #241 e379d152 | 3 de 3 | Ocultar el acceso a la carta mientras la cesta está abierta. Dos aperturas de WhatsApp en una visita cuentan una vez. |

El código de partida de cinco archivos coincide con main. class32-order-studio.js se combinó con git merge-file usando la base de #243 para preservar la opción online incorporada en #242. Sintaxis Node 24 verificada. Se recuperaron los artefactos de Actions 49613845916, 49883410342 y 49883590443 con comprobación SHA-256. El ejecutable de Chromium local sigue ausente. Ver en la PR el resultado de CI de esta combinación, incidencias y enlaces de evidencias.

## Prueba nueva de la ficha 13

La prueba anterior solo activaba WhatsApp. Ahora tests/journey-e2e.mjs abre una segunda visita a 390 × 844. Sin enlace la acción debe quedar deshabilitada. Con enlace, Intro abre una página de prueba sin referencia de origen y sin acceso a la ventana inicial. Solo debe registrarse una salida a pedido. WhatsApp permanece a cero. Las ventas y las reservas confirmadas siguen sin dato. Se interceptan wa.me y pedidos.example en Playwright. No se envían mensajes ni se contacta con un proveedor de pedidos.

En CLI se verificaron la sintaxis y el aislamiento de dos contadores. Con las dependencias de piloto-fichas.yml, crear qa-piloto y ejecutar con QA_DIR=qa-piloto los scripts de Node tests/reading-menu-e2e.mjs, tests/special-hours-e2e.mjs y tests/journey-e2e.mjs. Revisar los PNG 07, 10 y 13 y sus vídeos.

## Relevo

Juanma puede comprobar en ensayo la lectura con teclado y lector de pantalla, el aviso de reposición sin reactivación y que el importe y el botón se ven completos en móvil. Comprobar especialmente que abrir una página externa no se interprete como venta. Registrar la aceptación antes de fusionar. Conservar el historial de las tres PR de origen.

La PR #196 mantiene la ficha 05 en laboratorio. #176 y #177 ya están integradas. La publicación y el QR dependen del cierre de 05. Cocina debe validar 11 antes de continuar con recomendaciones alimentarias. No tocar las ramas activas de otros colaboradores. Siguiente control independiente, verificar el estado del especial durante el cambio de minuto con reloj simulado.
