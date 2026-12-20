# Ficha 16 · Controles de lectura con teclado

16 de diciembre de 2026. Base a2b7b020. Ensayo voluntario en /?carta=lectura&voz=local. La PR #245 cubre las fichas 07, 10 y 13. Este cambio se limita a los controles de voz y su prueba. La publicación 05, la revisión de cocina 11 y las pruebas con lectores reales siguen pendientes.

Al repetir o avanzar, el código anterior deshabilitaba todos los controles, incluido el que tenía el foco. Ahora se cancela la locución anterior sin desactivar temporalmente los botones. Repetir conserva el foco. En la última categoría el foco pasa a Pausar antes de desactivar Siguiente categoría. Al detener o actualizar la carta, vuelve a Leer carta si estaba en un control que se desactiva. Si estaba en un plato, la locución no cambia su posición.

## Pruebas y revisión

Node 24 comprobó la sintaxis de reading-voice.mjs y tests/reading-voice-e2e.mjs. El ejecutable de Chromium local está ausente. Con Playwright 1.55.0 y Chromium, crear qa-piloto y ejecutar `QA_DIR=qa-piloto node tests/reading-voice-e2e.mjs`. Ver en la PR el resultado de CI, las capturas y el vídeo de 390 × 844. La voz se simula. No se envía texto a proveedores ni se registra audio real.

Juanma puede repetir con VoiceOver y TalkBack. Iniciar la lectura, pausar, repetir, saltar a la última categoría y detener sin tocar la pantalla. Comprobar que se oyen el nombre, precio y disponibilidad del plato, que se puede reiniciar y que cerrar devuelve el foco a Carta sencilla. No dar por aceptada la accesibilidad solo con la prueba automática.

Siguiente paso independiente, comprobar el fin natural de la lectura y el tratamiento del cambio de idioma cuando falte una voz local. No publicar traducciones ni afirmaciones sobre alérgenos sin revisión.
