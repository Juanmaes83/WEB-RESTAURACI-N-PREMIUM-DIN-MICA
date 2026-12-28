# Momentos · lote 6: «Marca y oficio»

27/12/2026. Sexto lote de las 23 ideas de [`IDEAS-MOTION-27-12.md`](IDEAS-MOTION-27-12.md). **Dormido:** solo se enciende con `HEROES_WOW_TEST=1` y nunca en Producción. Fusionado en #362 (`7c00511`) con la auditoría de Muse y el OK visual de Juan (27/12 22:56). En el Studio y en la web de cada local: #365, fusionada el 28/12 (`9af3d28`) y dormida ([`MOMENTOS-EN-STUDIO.md`](MOMENTOS-EN-STUDIO.md)).

Página de ensayo: `momentos-oficio.html` (`noindex`, datos ficticios). Ningún botón envía nada. `?pieza=cuchara|mundo|barra` enseña una sola pieza. Para ver cada caso: `?espacios=1|2`, `?historia=corta`, `?ano=2031` y `?webgl=0`.

## Las tres piezas

**La Cuchara.** Una cuchara de plata sobre negro refleja el local entero, curvado como en un espejo de verdad. Se gira con el dedo o con los botones y el reflejo pasa de la sala a la cocina y a la terraza. «Entrar» atraviesa la plata: la foto se endereza y llena la pantalla.

**Mundo en Miniatura.** Un campo amarillo con gente diminuta trabajando. La cámara sube, atraviesa nubes que son vapor y descubre que era la paella de la casa. Al llegar salen el precio, el mínimo de personas y los alérgenos. Son cuatro fotos, cada una dentro de la anterior, encajadas para que no se vea el cambio.

**Una Barra, Cien Años.** La misma barra con la cámara quieta. Un rayo de sol la cruza y detrás de él ha cambiado la época: 1926, 1958, 1986 y hoy. La tortilla es la misma en las cuatro y no se mueve. Cada año trae su frase y su precio.

## Reglas que cumple

- **Una Barra, Cien Años** solo usa las fechas que da el local: ya pasadas, en orden y una vez cada una. Con menos de dos no se monta. La edad del título se calcula; no se escribe a mano.
- La barra dice siempre «Recreación. No es una foto de archivo.». Lo dice también en «Hoy», porque la foto tampoco es del local.
- **Mundo en Miniatura** avisa de que la gente diminuta no va en el plato. Si el local no da precio, no sale ninguno.
- **La Cuchara** enseña de uno a tres espacios, los que tengan nombre y foto.
- Todo funciona con teclado, con movimiento reducido y sin WebGL. Si falta una foto, el texto y los botones siguen ahí. No atrapa el scroll y la página no salta en el móvil.
- Los alérgenos de la página son de ejemplo. En un local real los revisa una persona.

## Fotos: hiperrealistas y en la biblioteca

`assets/biblioteca/momentos-oficio/` guarda 20 fotos nuevas (Higgsfield: GPT Image 2 y Nano Banana Pro) con encargo, trabajo y huella en `PROVENANCE.json`. Trece las usan las piezas. Siete son originales o variantes que no usa ninguna, y así constan: focos modernos en 1926 y 1958, una cafetera moderna en 1986, arroz con aspecto de plástico, una tabla cuadrada bajo la paella, la paella sin gente y la barra de la que sale el recorte de la tortilla. `catalogo.json` pasa a 704 imágenes.

## Pruebas

`node tests/momentos-oficio-e2e.mjs`: 15 comprobaciones por bloques (`datos`, `dormido`, `cuchara`, `mundo`, `barra`), a 1280, 390 y 360 px. En CI corren en `momentos.yml`. Pasa en Chromium y en WebKit (motor de Safari). Mirado además a 1920 y 820 px y en apaisado.

## Lo que falta

- **La Cuchara y la barra necesitan fotos del local.** La Cuchara vale con fotos normales de cada espacio. Las épocas de la barra son hoy cuatro recreaciones genéricas: para un local real habría que recrear la suya, con sus fotos y su permiso.
- **Mundo en Miniatura es solo esta paella.** Otro plato pide su propia serie de cuatro fotos.
- En el Studio y en la web de cada local: pendiente de orden.
- Sin probar en iPhone y Android de verdad, ni en Firefox. La fluidez en un móvil modesto no se ha medido.
