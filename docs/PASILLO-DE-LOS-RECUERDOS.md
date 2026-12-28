# El pasillo de los recuerdos · Hall of memories

> **Anexo de detalle.** El documento único es [`PROMPT-MAESTRO-28-12.md`](PROMPT-MAESTRO-28-12.md): si este choca con él, manda aquel.

28/12/2026. Rama `escaparates/lote-h-pasillo`. **Dormido** con `PASILLO_TEST`; el código impide encenderlo en Producción.

## Qué es

Otra forma de ver los **mismos recuerdos** de Class 23. Un pasillo en curva, con los cuadros en las dos paredes y una lámpara de latón sobre cada uno. Se camina arrastrando, con las flechas o con los botones. Al tocar un cuadro, la cámara se acerca; al tocarlo otra vez, se abre su historia. En español y en inglés.

- **Orden:** como los puso el local, por tema o por año. En los dos últimos hay salas, con su rótulo en la pared.
- **Pared:** verde botella, vino, azul noche, carbón, hueso o el color de la marca.
- **Vista en lista:** los mismos recuerdos y en el mismo orden.

## Reglas que no se saltan

- Solo fotos del local o con permiso. El Studio lo recuerda. **Nada se copia solo de las redes:** cada publicación se sube a mano.
- Un recuerdo sin foto cuelga su texto, impreso. No se le pone una foto cualquiera. Sin fecha, no se inventa: va a «Sin año».
- Los vídeos van mudos y solo se descargan al tenerlos delante. El sonido lo pide quien mira. Al seguir, se sueltan.
- Solo se cargan las fotos que se ven desde donde estás. Con 100 recuerdos, la entrada pide 10 o menos.
- Quieto no dibuja. Fuera de la vista, tampoco.
- La rueda del ratón solo camina si ya has tocado el pasillo, y al llegar al final suelta la página.

## Cómo está hecho

La luz es de verdad: `tools/pasillo.blender.py` modela un tramo con su cuadro, su lámpara y su foco, y calcula cuánta luz llega a cada punto. Se guarda esa luz, no una foto, y la página la multiplica por el color de pared. Las medidas pasan solas del cálculo a la página, así que no pueden decir cosas distintas.

- `pasillo-recuerdos.js`: el motor, con WebGL2 y sin bibliotecas. Pinta solo los tramos cercanos, con el reflejo en la madera.
- `pasillo-salas.js`: orden, salas y qué queda cerca. Cuentas puras.
- `pasillo-web.js`: lo une a Recuerdos y al Studio. La casilla escribe `modules.memories.extra = 'memory-hall'`; el color, `hallWall`; el orden, `hallOrder`.
- `pasillo.css`; `class4-runtime-guard.js` y `server/commerce-http.mjs`: carga e interruptor. Dormido o sin elegir, no se descarga nada.
- `assets/biblioteca/pasillo/`: las texturas, con su procedencia. `tools/pasillo-capas.py` las prepara.
- `pasillo-ensayo.html`: ensayo con recuerdos **inventados**. `?n=100`, `?pared=vino`, `?por=anio`, `?lang=en`.

## Si algo falla

Sin WebGL2, o si se pierde la tarjeta gráfica, se ve la lista y se avisa. Si una foto no llega, el cuadro lo dice. Si el móvil va lento, se quita el reflejo y baja la definición. Con «reducir movimiento» se pasa de un cuadro a otro sin recorrido.

## Pruebas

```
node --import ./tests/support/local-resources.mjs tests/pasillo-e2e.mjs [datos] [pagina] [video] [movil] [studio]   # MOTOR=webkit para el motor de Safari
```

19 en Chromium: 3 de datos, 10 de la página, 1 de vídeo, 3 de móvil y 2 de la web y el Studio.

## Origen y método

La idea del recorrido viene del repositorio público `Motionsites-AI/ghost-gallery` (MIT, © 2026 MotionSites, visto el 28/12/2026). Método SCULPT: se estudió la técnica y se rehízo con código propio. **No hay código, imágenes ni textos suyos.** Se tomó la curva, los cuadros con luz y el acercamiento. Lo nuevo: luz calculada, salas, lista equivalente, carga por cercanía, vídeo prudente y sin three.js.

## Falta

- OK visual de Juan.
- **Probar la fluidez en un móvil medio de verdad.** Aquí no hay tarjeta gráfica: se ha probado que funciona, no cuántas imágenes por segundo da.
