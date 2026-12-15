# 13 · Recorrido en memoria

Solo con /?carta=lectura&recorrido=ensayo. restaurant-journey.mjs enlazado desde index.html. Consultar window.restaurantJourneyReport() en navegador de pruebas. Por documento se marca una vez cada etapa visitada, no se suman clics repetidos. No se conserva ninguna URL, teléfono o dato del visitante. No hay analítica externa ni confirmaciones de proveedor. Ventas y reservas confirmadas devuelven null. Sin parámetros no se instala el registro.

tests/journey-e2e.mjs pasó en Chromium ordinario y con recursos locales. Carta, detalle y apertura de reservas reales del piloto y dos clics sintéticos sobre un enlace de pedido WhatsApp sin navegación. Una sola salida, ninguna venta atribuida. Pendiente probar proveedor y sesiones entre páginas cuando 04 esté aprobada. Revertir el commit de 13 para retirar.
