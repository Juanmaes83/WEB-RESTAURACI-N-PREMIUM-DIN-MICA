# Compartir un plato (C11, 30/12/2026)

**Quién lo usa.** El cliente, desde el móvil. Abre un plato, toca «Compartir» y le sale una imagen lista para una historia o para WhatsApp.

**Interruptor:** `COMPARTIR_PLATO_TEST`. En Producción, solo por local, en `MODULES_BY_RESTAURANT` (`compartir-plato`). Está **dormido**.

## Cómo es

- El botón sale en la ficha del plato, junto a «Reservar».
- La imagen lleva la foto, el nombre del plato, su descripción, el nombre del local y la dirección de la web. Con los colores y la letra del local.
- Dos formas: **Historia** (1080 × 1920) y **Mensaje** (1080 × 1350). En la historia, la parte de abajo queda libre: ahí pone la red sus botones.
- En el móvil abre la hoja de compartir con la imagen dentro. Donde el navegador no sabe, el botón la descarga. También se puede copiar el enlace.

## Lo que se ha decidido

- **Sin precio.** La imagen sigue dando vueltas cuando la carta ya ha cambiado.
- **«Imagen orientativa»** escrito en la foto, si no la ha subido el local. Si no se sabe de quién es, también se avisa.
- **Nada se sube ni se manda.** La imagen se hace en el móvil del cliente. No se apunta quién comparte.
- **Enlace limpio.** Sin la mesa, sin la campaña y sin nada de quien comparte.
- **Dirección escrita solo si sirve.** Si la web del local necesita un código largo en la dirección, no se escribe en la imagen; va en el enlace.
- Nunca dice «enviado»: no podemos saberlo.

## Con qué se hace

Las medidas, el corte de palabras, el nombre del archivo, compartir y descargar son los de Memory Maker (`labs/memory-maker/`), el mismo motor de «La portada de tu noche». El dibujo sigue siendo suyo: Memory Maker pone toda foto sobre blanco, y aquí hay platos recortados, sin fondo. La imagen no cambia.

## Cómo se enciende

La web pública no pregunta nada. La publicación dice `compartir: true` y, al abrir la primera ficha, se descarga `compartir-plato.mjs`. Con el Studio abierto se pregunta `compartir-status`, para que el dueño lo vea antes que nadie. Apagado: ni botón ni descarga.

## Pruebas

```bash
node --import ./tests/support/local-resources.mjs tests/compartir-plato-e2e.mjs
```

Partes: `servidor`, `web`, `imagen`, `ventana` y `dormida`. En Chromium y en el motor de Safari.

**Sin probar:** un móvil de verdad compartiendo en WhatsApp e Instagram. Las pruebas miran lo que se entrega al teléfono, no lo que hace cada aplicación después.

**No llega** a las fichas propias de «Dish Stage» y «Product Rail»: tienen su propia ventana. Tampoco a Carta Viva ni a la carta a pantalla completa, que ya comparte su enlace.
