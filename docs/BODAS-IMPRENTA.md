# B14 · Los papeles de la fiesta, para una imprenta

2/1/2027. En **Fiestas → Papeles con QR** hay una pregunta nueva: **«Dónde se imprime»**. En casa, todo sigue como estaba. En una imprenta, la misma pieza sale así:

| Pieza | Medida final | Hoja del PDF |
|---|---|---|
| Cartel de la entrada | 210 × 297 mm o 297 × 420 mm | 230 × 317 mm o 317 × 440 mm |
| Tarjetón de mesa | 210 × 297 mm, con las marcas del doblez | 230 × 317 mm |
| Tarjeta de mano | 105 × 148,5 mm, una por hoja | 125 × 168,5 mm |

- **Sangre:** 3 mm por cada lado. La foto y el fondo llegan hasta ella.
- **Marcas de corte:** fuera de la sangre, en las cuatro esquinas.
- **Margen:** ningún texto ni el QR queda a menos de 2,5 mm del corte.
- **Aviso:** si la foto no llega a 150 puntos por pulgada a esa medida, lo dice.

## Guía para el restaurante

1. Desde un ordenador, con Chrome. Pulsa «Imprimir» y elige «Guardar como PDF».
2. Manda ese PDF a la imprenta. Va en RGB: pide que lo pasen a sus colores.
3. Pide una prueba y lee el QR con tu móvil antes de la tirada entera.
4. **Para retocarlo fuera** (Canva u otro programa), ese PDF es la plantilla. El texto va como texto, no como foto. Trabaja sobre una copia y no toques el QR.

La versión se apunta igual que en casa: si cambia la hora, el panel avisa de qué papel se ha quedado viejo. Si lo retocas fuera, el panel no sabe qué pone.

## Cómo está hecho

Todo está en `evento-papel.mjs`. Sin SQL, sin llave nueva y sin descargas nuevas. Hereda el encendido de las invitaciones.

`tests/evento-imprenta-e2e.mjs` mide en milímetros la sangre, los márgenes y las marcas. Lee el QR de cada pieza en pantalla y, en Chromium, comprueba la medida del PDF y que cabe en una hoja.

## Sin probar

- Mandarlo a una imprenta de verdad.
- Abrir el PDF en Canva: hay que subir un archivo a una cuenta. Chrome guarda la letra pequeña (Inter) como «Type 3». Se puede copiar, pero algún programa puede no dejar editarla y habría que escribirla de nuevo.
- Guardar el PDF desde Safari. Por eso la guía dice Chrome.

Capturas, con datos inventados: [`docs/capturas/imprenta/`](capturas/imprenta/README.md).
