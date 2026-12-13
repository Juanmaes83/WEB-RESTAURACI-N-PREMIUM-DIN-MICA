# Piloto visual LÚMINA → MAREA

El piloto comprueba si la misma configuración de movimiento puede servir a dos restaurantes con cartas y dirección visual propias. Se abre en `/labs/restaurant-motion-pilot/index.html` y utiliza el visor real en modo de solo lectura.

| Control | Qué comprobar |
| --- | --- |
| Restaurante | LÚMINA muestra seis platos. MAREA muestra tres con sus imágenes, textos y colores propios. |
| Composición | A usa Elegant Orbit. B usa Cinematic Depth Carousel y sus capas de profundidad. |
| Dispositivo | Desktop usa 1440 × 900. Mobile M usa 390 × 844. |
| Carta | Avanza un plato, abre su ficha y ciérrala. Cambia de composición con el mismo restaurante activo. |

MAREA parte del archivo `presets/MAREA-CLASS06.json`. Usa tres fotos del propio preset, convertidas a WebP de 960 px de ancho. Las tres pesan 212 954 bytes en total. El piloto aplica una palabra, un acento y un fondo a cada escena de MAREA. LÚMINA conserva las capas y los recursos de su configuración habitual.

Cinematic Depth Carousel toma los platos de la configuración activa antes de volver a dibujar. LÚMINA y MAREA comparten identificadores de plato, por lo que leer solo el proyecto guardado podía mezclar las dos cartas.

## Verificación

Con Playwright y Chromium instalados, ejecuta `node tests/restaurant-motion-pilot-e2e.mjs`. La prueba comprueba el visor real en los dos tamaños, la foto de MAREA, la navegación y la ficha, el cambio de composición y el regreso a LÚMINA.

## Integración comercial

1. Confirmar el aspecto y el uso de la carta en un móvil real.
2. Integrar la selección de composición y los medios en el proyecto de cada restaurante dentro de Studio.
3. Guardar y recuperar el proyecto con una cuenta real desde dos equipos. Validar que la carta y los medios pertenecen al restaurante activo.
4. Publicar una versión identificable del proyecto y comprobar que la web del restaurante sirve sus propios medios y configuración.
