# 10 · Primer especial programado

Rama feat/horario-especiales-10 sobre bdb1d6a (07), que depende de 9994cf1 (06) y #180. Trabajo privado pendiente de revisión. No fusionar hasta comprobar dependencias. Sin cambios en Supabase ni Vercel.

En la copia local abrir /?especiales=ensayo y Studio → Pedido. Elegir un plato, zona IANA (Madrid por defecto), inicio incluido, fin excluido y recordatorio opcional. Guardar y abrir /?carta=lectura en el mismo perfil. Se marca un especial por borrador en modules.order.specialPreview. Retirar horario quita el destacado. No se altera la venta, no se muestran cantidades sin fuente y la reposición requiere confirmación manual. Se usa el reloj del navegador y la hora civil del local. La etiqueta se revisa cada minuto con el diálogo abierto. El recordatorio es una indicación al evaluar el horario, no una alarma.

Archivos class32-order-studio.js, restaurant-reading.js y restaurant-special.mjs. Para revertir, retirar el horario y revertir el commit 10. En Node 24 ejecutar en serie tests/special-hours.mjs, tests/special-hours-e2e.mjs y tests/reading-menu-e2e.mjs con node y con node --import ./tests/support/local-resources.mjs. Pasaron en ambos modos. Nueve casos de horarios, bloqueo manual, recarga con especial agotado, retirada y conservación de carta. Repetida prueba Studio tras evitar reconstruir el diálogo cada minuto. Revisar 10-estudio.png. Faltan validación real por local y segundo dispositivo, calendario múltiple, aviso activo y prueba de transición en tiempo real.

Prioridad de relevo: contrastar ramas remotas, 01 física, 02 permisos, 03 copia, 04 privacidad, 05 publicación. 08 y 09 siguen condicionadas. Continuar en privado con 11 conservando texto original, trazas y estado de revisión. No inferir alérgenos.

Incidencia posterior a 07e2bcf. En la repetición con red ariaSnapshot devolvió una cadena vacía durante la recarga. Se añadió una espera por la misma fila con estado Agotado en dos fotogramas antes de leer el árbol, conservando la aserción. La repetición pasó en ambos modos. Vigilar la posible intermitencia.
