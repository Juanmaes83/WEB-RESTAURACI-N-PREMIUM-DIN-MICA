# Restaurant Studio · 15 de diciembre de 2026

Repositorio Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA. Base remota 948b75e. El roadmap de Google Docs devolvió 403. Fuente de orden y dependencias usada en esta sesión: docs/CONTINUIDAD.md de #176 y las descripciones y documentos de cada PR. Revisar de nuevo los SHA antes de integrar, hay otra cuenta trabajando. No trasladar automáticamente los diez checks históricos a revisiones posteriores.

## Orden de aceptación

1. #176 b5a0ea5. Cuatro checks correctos. En Preview de **esta rama**, dos equipos con el mismo proyecto y propietario. A guarda 19 € y una imagen, B intenta guardar 17 € desde una versión anterior. Revisar copia de 17 €, cancelación y recarga de 19 € con imagen. Las sesiones simuladas no acreditan esta prueba.
2. #179 7e47f29. Cuatro checks correctos. Candidatos de auditoría y roles en bases desechables. Pendientes miembros en Studio, conservación y sandbox autorizado. No aplicar candidatos a una base existente.
3. #178 94e5421. Tres checks correctos. Hace falta exportación autorizada con medios, revisión en visor y confirmar aislamiento del segundo local. Ver docs/RESTAURACION-03.md. El JSON del conflicto no reemplaza la exportación.
4. #177 99c5114. Seis checks correctos y fallo de integration. Revisar red del producto completo, rechazo y revocación de servicios. El mapa de la prueba es simulado.
5. Publicación pública pendiente de 02–04. No activarla.
6. #180 184f6ce. Trabajo paralelo preexistente. Falló Availability visual evidence en class32. Revisar móvil, escritorio, recarga y Preview privado antes de integrar.

## Reproducción local

Node 24, Playwright 1.55.0, GSAP 3.13.0, Chromium del sistema y FFmpeg. Pruebas secuenciales. Para cada nombre X, ejecutar node tests/X.mjs y después node --import ./tests/support/local-resources.mjs tests/X.mjs. QA_DIR apunta fuera del repositorio. La columna red significa ejecución ordinaria con las simulaciones propias de cada prueba. No se ha ejecutado toda la matriz CI.

| PR | Prueba | Red | Recursos locales |
|---|---|---|---|
|176|restaurant-cloud-conflict-unit y restaurant-cloud-conflict-e2e|OK|OK|
|178|restaurant-recovery|OK ficticio|OK ficticio|
|177|location-maps-privacy-e2e|OK|OK|
|177|class20-modules-studio-integration-e2e original|Studio intercepta el clic|Mismo fallo|
|180|class32-order-e2e|60/68, siete errores de carga TLS/túnel y un fallo Escape que queda por aislar|68/68|
|180|record-availability-video original|Timeout línea 27|Timeout línea 27|

## Diagnóstico reproducido y cambios aislados

- 04 · fix/privacidad-clic-visitante sobre 99c5114. El panel abierto interceptaba el clic de la línea 33, confirmado en ambos modos. El recorrido cierra Studio, verifica que no se inició otra solicitud, pulsa como visitante, comprueba el origen y ruta del mapa alternativo y reabre Ubicación. Sin clic forzado. El contrato de mapas pasó 41/41 y el inventario estático pasó. La captura del laboratorio con autorización usa un iframe simulado.
- 06 · fix/grabacion-disponibilidad sobre 184f6ce. El grabador esperaba RestaurantOrderModel antes de activar Pedido. class4-runtime-guard.js carga ese motor bajo demanda. Ahora espera la configuración y la ficha, activa Pedido y solo después espera motor y montaje. Añade revisión a 390 × 844. El trabajo de GitHub falló en Availability visual evidence. Las trazas remotas completas quedaron bloqueadas por el proxy. Los diagnósticos provienen de las reproducciones locales.
- Para reproducir las capturas, conservar las ramas y aplicar únicamente el parche que corresponda sobre su SHA base si el cambio aún falta. No aplicar estos dos parches directamente a main. Los vídeos MP4 01 y 04 se ralentizaron cinco veces para facilitar su lectura.

## Resultado de las correcciones locales

| Cambio local | Prueba | Red | Recursos locales |
|---|---|---|---|
| 00a2a68, parche 04 | class20-modules-studio-integration-e2e | El clic pasa. Falla después en configuración parcial. Hay errores de GSAP y referencias nulas. No se ha aislado su relación. | 45 comprobaciones correctas, sin errores de página |
| 9994cf1, parche 06 | record-availability-video | OK | OK |

El primer vídeo 06 ya pasaba con texto oscuro sobre fondo oscuro. Comparar 06-antes.png con 06-vino-movil.png. La corrección limita el color claro a los botones de disponibilidad, conserva las etiquetas de estado y encuadra la lista. Escritorio 1280 × 800 y móvil 390 × 844. La captura 04-movil muestra una imagen sobre el contacto y el panel de WhatsApp sobre el mapa en la escena de prueba. Verificar en Preview sin estados de prueba antes de atribuirlo a la ficha 04.

Las cifras de class32-order-e2e son anteriores al cambio visual. Repetir en entorno con CDN accesible y comprobar Escape. En 04 revisar errores con recursos externos. No se lanzaron Actions, no hubo push ni fusión. Las ramas remotas no contienen estos arreglos. Conservar parches separados. Antes de aplicar, comprobar si la otra cuenta ya solucionó cada fallo. Dejar las PR en borrador hasta completar aceptación. No hay automatización horaria verificada en esta sesión.
