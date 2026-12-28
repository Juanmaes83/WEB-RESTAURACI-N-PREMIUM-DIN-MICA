# El tocadiscos de las noches · Nights on vinyl

Lote F, pieza 6. 28/12/2026. Rama `escaparates/lote-f6-tocadiscos`. **Dormida** con `TOCADISCOS_TEST`; el código impide encenderla en Producción.

## Qué es

Otra forma de ver los **mismos recuerdos** de Class 23: cada noche es un disco con su portada. Al tocar un álbum, el disco sale de su funda, vuela y se posa en el plato, con la foto en la etiqueta. Suena de dos formas: con «Poner el disco» o llevando el brazo con el ratón o el dedo. En español y en inglés.

## Reglas que no se saltan

- **Siempre empieza en silencio.** Sacar el disco no lo hace sonar. Solo suena si quien mira pulsa «Poner el disco», toca el brazo o lo suelta sobre el disco. Al cambiar de disco, al cerrar o al salir de la vista, se calla.
- **Cada noche suena a lo que elija el local:** nada, el sonido del vídeo de ese recuerdo, o una de las tres músicas de la casa, que son propias.
- El Studio avisa: una canción conocida de fondo en un vídeo necesita permiso.
- No se inventa nada: si la noche no tiene sonido, lo dice, y el botón de poner el disco no aparece.
- Solo se ven los recuerdos activados.

## El disco y el brazo (cambios que pidió Juan el 28/12)

- El disco asoma de su álbum. Tocar el álbum grande lo saca; tocarlo otra vez lo guarda. Tocar otro de la caja guarda el que había y pone el suyo.
- El brazo se agarra por cualquier punto. **Donde se suelta, baja la aguja y empieza ahí.** Levantarla lo calla. Fuera del disco vuelve a su sitio.
- En el móvil solo el brazo frena el desplazamiento de la página; el resto del plato la deja pasar. La franja que se toca mide 46 px o más.
- Un aro marca de dónde coger el brazo hasta que se usa por primera vez. Los botones siguen ahí, también para el teclado.
- El álbum grande abría la historia. Ahora la abre solo «Abrir la noche».

## Dónde está cada cosa

- `tocadiscos.js`, `tocadiscos.css`: el aparato, la caja de discos y el sonido.
- `tocadiscos-web.js`: lo une a Recuerdos y al Studio. La casilla escribe `modules.memories.extra = 'night-vinyl'`; «Qué suena» escribe `sound` en cada recuerdo.
- `class23-memories-model.js`: los valores de `sound` que valen. `class23-memories-studio.js`: el campo, y se redibuja si llega algo nuevo con el editor abierto.
- `class4-runtime-guard.js`, `server/commerce-http.mjs`: interruptor y carga. Dormido o sin elegir, no se descarga nada.
- `tocadiscos-noches.html`: ensayo con noches **inventadas**. `?n=24`, `?mudo`, `?lang=en`.
- `assets/biblioteca/tocadiscos/` y `assets/biblioteca/musica-casa/`: render y música propios, con su procedencia.

## Si algo falla

Si una foto no llega, la portada lleva su título. Si el navegador no deja sonar, se dice. Con «reducir movimiento» el disco no vuela ni gira: aparece ya puesto.

## Pruebas

```
node --import ./tests/support/local-resources.mjs tests/tocadiscos-e2e.mjs      # MOTOR=webkit para el motor de Safari
```

24 en Chromium: 9 de datos y sonido (el volumen se mide de verdad), 6 del disco y el brazo (ratón y dedo), 6 de la página y 3 de la web y el Studio.

## Falta

- OK visual de Juan a los cambios.
- Probarlo en un móvil de verdad, con el sonido puesto.
- **Subir audio propio** (un MP3 del local). Hoy el almacén solo admite imágenes y vídeos; admitir audio es un cambio en la base de Producción y necesita el permiso de Juan. Mientras, sirve subir un vídeo y elegir su sonido.
