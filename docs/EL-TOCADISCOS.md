# El tocadiscos de las noches · Nights on vinyl

Lote F, pieza 6. 28/12/2026. Rama `escaparates/lote-f6-tocadiscos`. **Dormida** con `TOCADISCOS_TEST`; el código impide encenderla en Producción.

## Qué es

Otra forma de ver los **mismos recuerdos** de Class 23: cada noche es un disco con su portada. Se elige de la caja, el disco sale con la foto en la etiqueta y, si se pulsa «Poner el disco», baja el brazo y suena. En español y en inglés.

## Reglas que no se saltan

- **Siempre empieza en silencio.** Solo suena si quien mira pulsa «Poner el disco». Al cambiar de disco, al cerrar o al salir de la vista, se calla.
- **Cada noche suena a lo que elija el local:** nada, el sonido del vídeo de ese recuerdo, o una de las tres músicas de la casa, que son propias.
- El Studio avisa: una canción conocida de fondo en un vídeo necesita permiso.
- No se inventa nada: si la noche no tiene sonido, lo dice, y el botón de poner el disco no aparece.
- Solo se ven los recuerdos activados.

## Dónde está cada cosa

- `tocadiscos.js`, `tocadiscos.css`: el aparato, la caja de discos y el sonido.
- `tocadiscos-web.js`: lo une a Recuerdos y al Studio. La casilla escribe `modules.memories.extra = 'night-vinyl'`; «Qué suena» escribe `sound` en cada recuerdo.
- `class23-memories-model.js`: los valores de `sound` que valen. `class23-memories-studio.js`: el campo, y se redibuja si llega algo nuevo con el editor abierto.
- `class4-runtime-guard.js`, `server/commerce-http.mjs`: interruptor y carga. Dormido o sin elegir, no se descarga nada.
- `tocadiscos-noches.html`: ensayo con noches **inventadas**. `?n=24`, `?mudo`, `?lang=en`.
- `assets/biblioteca/tocadiscos/` y `assets/biblioteca/musica-casa/`: render y música propios, con su procedencia.

## Si algo falla

Si una foto no llega, la portada lleva su título. Si el navegador no deja sonar, se dice. Con «reducir movimiento» el disco no gira y el brazo aparece ya puesto.

## Pruebas

```
node --import ./tests/support/local-resources.mjs tests/tocadiscos-e2e.mjs      # MOTOR=webkit para el motor de Safari
```

18 en Chromium: 9 de datos y sonido (el volumen se mide de verdad), 6 de la página y 3 de la web y el Studio.

## Falta

- OK visual de Juan.
- Probarlo en un móvil de verdad, con el sonido puesto.
- **Subir audio propio** (un MP3 del local). Hoy el almacén solo admite imágenes y vídeos; admitir audio es un cambio en la base de Producción y necesita el permiso de Juan. Mientras, sirve subir un vídeo y elegir su sonido.
