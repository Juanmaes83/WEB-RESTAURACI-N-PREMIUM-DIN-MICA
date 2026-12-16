# Ficha 13 · Salidas a pedido desde la cesta

16 de diciembre de 2026. Base 34081103. Se revisaron main, CONTINUIDAD, RELEVO-ACTUAL y las PR abiertas. #176 y #177 integradas. #197 tiene evidencia de teclado y espera revisión con lector. #196 mantiene el ensayo de publicación de 05. No se toca el club de puntos de Claude (#240) ni se activa ningún servicio.

La prueba anterior creaba un enlace auxiliar y cancelaba la navegación. No detectaba cambios del botón real, de su estado deshabilitado ni de los datos que lo conectan al contador. Ahora tests/journey-e2e.mjs monta Pedido desde la carta de ensayo, añade un plato y abre la cesta. El navegador intercepta las solicitudes a wa.me con una respuesta ficticia. No se transmite el pedido. La prueba no cambia el comportamiento de la web pública.

1. Sin teléfono, el botón debe estar deshabilitado. La medición permanece a cero para ambas salidas.
2. Con número de ejemplo, dos aperturas desde la misma visita crean dos navegaciones interceptadas. El informe conserva una salida a pedido y una salida a WhatsApp. La navegación no incluye la referencia de origen.
3. Al abrir la reserva, comprobar que solo se registra el inicio. Ventas y reservas confirmadas siguen sin dato. Fuera del ensayo, no existe el informe.

## Pruebas y revisión

Con Node 24 se comprobó la sintaxis y se ejecutó el contador de restaurant-journey.mjs con eventos repetidos, confirmaciones sin proveedor y otra visita independiente. Superado. El Chromium local carece de ejecutable. Ejecutar `QA_DIR=qa-piloto node tests/journey-e2e.mjs` con Playwright 1.55.0 y Chromium. Ver la PR para resultados, incidencias y artefacto de CI.

Juanma puede revisar las capturas 13-sin-telefono, 13-salida y 13-tras-salida y el vídeo 13-recorrido. Confirmar que abrir WhatsApp se entiende como salida y que no se anuncia una compra pagada. Siguiente control independiente, verificar el canal de enlace externo de pedidos por separado. Sin confirmación del proveedor, mantener los importes y conversiones sin dato. La publicación y el QR dependen de la aceptación de 05.
