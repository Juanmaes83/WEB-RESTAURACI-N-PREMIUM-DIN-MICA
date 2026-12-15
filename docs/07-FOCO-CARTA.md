# Ficha 07 · Cambios de carta durante la lectura

15 de diciembre de 2026. Base 3805cfde. #176 y #177 integradas. El piloto #182 ya está en main, con las diez comprobaciones superadas, incluido Pedido en Pizza después de #194. #189 a #193 figuran cerradas sin fusión directa. Revisar sus diferencias antes de reutilizarlas. #195 y #196 cubren decisiones y laboratorio de 05. Sus pruebas no acreditan una publicación real. No modificar servicios. #188 sigue bajo demanda.

Se recuperaron y verificaron por SHA-256 los artefactos de #182 de Actions 49606227863 y 49606227670. Se revisaron las capturas y fotogramas de las fichas 06 y 07. Mostraban agotados y teclado, sin cubrir una actualización mientras el foco estaba en «Volver». El código anterior solo recordaba el identificador de un resumen enfocado. Al reconstruir la lista se perdía la posición en los botones y títulos.

En restaurant-reading.js se conserva el control por plato o categoría. Si se retira el plato se intenta enfocar su categoría y si desaparece también se enfoca Cerrar. El cambio está limitado a /?carta=lectura. No activa el ensayo en la web normal.

## Comprobaciones y relevo

- Node 24, sintaxis de restaurant-reading.js y tests/reading-menu-e2e.mjs superada. El ejecutable de Chromium local no está instalado. Reproducir con Playwright 1.55.0, Chromium y GSAP 3.13.0 mediante `QA_DIR=qa-piloto node tests/reading-menu-e2e.mjs`, creando antes la carpeta. Consultar el resultado final, incidencias y enlaces del artefacto piloto-fichas en esta PR.
- Juanma puede probar con teclado y lector de pantalla en un ensayo privado. Abrir la carta, saltar a una categoría, desplegar un plato y avanzar a Volver. Cambiar disponibilidad en ese mismo contexto de prueba. Verificar que se mantiene abierto y que Intro vuelve al título. Si se elimina la categoría activa, Cerrar debe recibir el foco y Escape debe volver a Carta sencilla.
- Queda pendiente comprobar anuncios con lector real. La 08 depende de 05. Siguiente trabajo independiente, comprobar el registro de salidas de 13 con el control de pedido real y destino simulado. No atribuir una venta al clic.
