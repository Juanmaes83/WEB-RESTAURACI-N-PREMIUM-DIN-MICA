# 07 · Carta sencilla en pruebas

Rama feat/carta-lectura-07 sobre 9994cf1 de la ficha 06, pendiente de aceptación. Abrir /?carta=lectura en la copia local. index.html carga restaurant-reading.js y este solo abre la vista en la página principal con ese parámetro. restaurant-reading.css limita el estilo al diálogo y lanzador. El parámetro no es una barrera de seguridad. No publicar antes de 05.

Reutiliza el catálogo de Pedido, descripciones, precios y agotados. Agrupa por category o Platos cuando falta, añade pizzas de la órbita activa y bebidas admitidas por Pedido. El diálogo en español permite recorrer y desplegar platos y volver al encabezado. La prueba tests/reading-menu-e2e.mjs pasó en Chromium con node y con node --import ./tests/support/local-resources.mjs. Seis platos, precio y estado en árbol accesible, fallo esperado al ocultar el estado, navegación, cambio a 19 €, reactivación y dos categorías. Capturas 07-movil.png y 07-escritorio.png y vídeo 07-carta.webm. Pendiente comprobar voz real, otros motores, productos especiales y persistencia remota. Revertir el commit de 07 para retirar la vista.

08 espera 05 y 07. 09 necesita 08. Se prepara 10 en rama privada sin publicar ni modificar la disponibilidad real.
