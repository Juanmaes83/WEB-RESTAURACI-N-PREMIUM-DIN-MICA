# 11 · Ensayo privado de cocina

Sobre integracion/piloto-privado (04, 06, 07 y 10). En /?cocina=ensayo abrir Studio → Pedido → Revisión de cocina. En la misma pestaña /?carta=lectura muestra texto original, estado y selecciones. Siete campos de producto y otros datos de receta forman la huella. No se deduce aptitud. Los datos son ficticios. El alias es obligatorio al revisar y se excluye de la carta y de la configuración exportada. Una revisión de prueba no sustituye la aprobación de cocina.

kitchen-review.mjs, restaurant-reading.js y class32-order-studio.js. tests/kitchen-review.mjs y tests/kitchen-review-e2e.mjs pasaron en modo normal y con recursos locales. Contrapruebas de postre, selección inválida, responsable vacío y receta cambiada. Captura 11-cocina.png parcial por desplazamiento del panel. Revisar con cocina la clasificación, trazas y originales.

Límites: sessionStorage, solo para piloto en una pestaña con alias ficticio. No es un control de acceso. No compartir sesión. Antes de publicar hacen falta aislamiento y revisión autenticada por proyecto y revisión en servidor, historial, validación de cambios fuera de Studio y persistencia entre equipos. Retirar el commit para revertir. 12 espera la hoja de impresión 09 y aprobación de 11.
