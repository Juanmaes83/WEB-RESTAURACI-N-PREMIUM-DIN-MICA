# La hamburguesa al scroll · The burger that opens as you scroll

> **Anexo de detalle.** El documento único es [`PROMPT-MAESTRO-28-12.md`](PROMPT-MAESTRO-28-12.md): si este choca con él, manda aquel.

28/12/2026. Rama `escaparates/lote-i-hamburguesa`. **Dormida** con `HAMBURGUESA_TEST`; el código impide encenderla en Producción. La **imagen** de la hamburguesa tiene el OK de Juan del 28/12. La página necesita el suyo.

## Qué es

Una portada que cuenta un plato al bajar la página. Al subir, retrocede.

1. Al llegar, los ingredientes caen uno a uno sobre el pan.
2. Entra el bote y echa la salsa.
3. Se abre en capas. Cada una lleva su nombre y su línea.
4. Se cierra y el queso se funde.
5. Vuela a su peana, en la fila con el resto de la carta.

Se puede saltar en cualquier momento. La rueda y el dedo mueven la página como siempre.

## Reglas que no se saltan

- **Las capas son las de la ficha del plato.** Lo que no lleva, no aparece. Sin salsa no hay bote; sin queso no se funde nada.
- Lo que no sabemos dibujar (trufa, bacon…) no se finge: se lee debajo de las capas. Los alérgenos, también.
- Es una hamburguesa **de demostración**, y es de ternera. Si la del local es de pollo o vegetal, el Studio avisa y pide sus clips.
- Los nombres y los textos son HTML, no van dentro de la imagen: se leen, se traducen y se buscan.
- Nunca hay una pantalla en blanco. Si no llegan las capas, se ve la foto entera; si no se puede leer un clip, su foto fija.

## Cómo está hecha

`tools/hamburguesa.blender.py` modela la hamburguesa y calcula cada ingrediente por separado, con la misma luz y la misma cámara: suelto, con la sombra de sus vecinos y inclinado hacia quien mira. La página los sube y los baja, así que cualquier combinación encaja.

- `hamburguesa-capas.js`: qué capas lleva el plato y en qué momento de la película está cada una. Cuentas puras.
- `pelicula-scroll.js`: convierte el recorrido de la página en un momento de 0 a 1. Sirve para cualquier otro plato.
- `pelicula-clips.js`: lee un MP4 (H.264, H.265 o VP9) y saca el fotograma que toca con WebCodecs. Sin librerías de fuera.
- `hamburguesa.js` y `hamburguesa.css`: la sección.
- `hamburguesa-web.js`: la une a la web y al Studio.
- `assets/biblioteca/hamburguesa/`: las imágenes, en grande (`g/`) y en móvil (`m/`), con su procedencia. `tools/hamburguesa-capas.py` las recorta y mete sus medidas en la página.
- `hamburguesa-ensayo.html`: ensayo con una hamburguesería **inventada**. `?plato=doble`, `?plato=sencilla`, `?acento=c0392b`, `?lang=en`. Los otros platos de la fila son de la biblioteca de la plataforma (`assets/biblioteca/hamburgueseria/`).

## En el Studio

Dentro de **Anatomía** (Class 26), que ya trabaja con las capas del plato. Se guarda en `anatomy.film`.

- Encenderla, de portada o antes de la carta, y elegir el plato.
- Quitar o poner una capa, cambiarle el nombre o la nota, y dos carnes.
- Los textos de cada momento. Si se dejan vacíos, salen los nuestros.
- **Tus tres clips**, con su foto fija, desde la Media Library. Sirve para cualquier plato por capas.

## Si algo falla

En un equipo lento baja la definición y va directo al momento que toca; no se queda atrás. Fuera de la vista no dibuja. Con «reducir movimiento» se ven los momentos quietos, sin caída ni vuelo.

## Pruebas

```
node --import ./tests/support/local-resources.mjs tests/hamburguesa-e2e.mjs [datos] [pagina] [clips] [movil] [studio]   # MOTOR=webkit para el motor de Safari
```

## Ficha de rodaje, para grabar la del local

Tres clips y su foto fija. Se suben en el Studio y sustituyen a la nuestra.

- **Encuadre:** cámara fija sobre trípode, de frente y a la altura del plato, con la hamburguesa centrada y ocupando un 60 % del alto. El fondo es una pared o tela casi negra, mate y sin marcas.
- **Luz:** una sola fuente suave y cálida desde arriba a la izquierda, siempre la misma en las tres tomas. Sin luz de ventana, para que no cambie entre tomas.
- **Formato:** 1920 × 1080 o más, a 25 fps, con exposición, balance de blancos y foco en manual. Se entregan los originales; las copias para la web las hacemos nosotros.
- **Las tres tomas:**
  1. **Caída:** el pan de abajo en su sitio. Los ingredientes se dejan caer en orden, desde fuera de cuadro o colgados con hilo fino, que luego se borra.
  2. **Salsa y capas:** se rueda con las capas sujetas en vertical, separadas unos 3 cm, con varillas por detrás. Si no se puede, se hace una foto por capa con la misma luz y el despiece lo hacemos nosotros en el lienzo.
  3. **Queso:** la hamburguesa cerrada y el queso fundido cayendo desde arriba. Una toma limpia.
- **Fotos fijas:** el plato completo, cada capa por separado y la fila de las hamburguesas de la carta en sus peanas o tablas, todo sin texto.
- **Nombres:** `hamburguesa-caida.mp4`, `hamburguesa-capas.mp4`, `hamburguesa-queso.mp4`, `capa-<nombre>.jpg` y `fila-carta.jpg`.

Si no se puede rodar la toma 2, basta con una foto por capa: el despiece ya lo hace Class 26.

## Origen y método

- **Referencia:** «Burger Stack» (Ember & Bun), de MotionSites. Repositorio público `Motionsites-AI/claude-skill` (MIT, © 2026 MotionSites, visto el 28/12/2026).
- Método SCULPT: se estudió la idea y se rehízo con código e imágenes propios. **No hay código, vídeos, textos ni marca suyos.**
- Lo que hacemos distinto: ellos usan tres vídeos fijos; aquí las capas son las del plato. Ellos bajan la librería de vídeo de un CDN y, en equipos lentos, van a cámara lenta; aquí el lector es propio y salta al momento que toca.

## Probado el 28/12 con las imágenes definitivas

- 61 imágenes a 1440 px y 200 muestras, calculadas con tarjeta gráfica: 2,2 MB en grande y 1 MB en móvil.
- Chromium: 23 de 23. Motor de Safari: 20 de 20; las tres del Studio solo se pasan en Chromium.
- En el motor de Safari de Windows no hay lector de clips: se ven las fotos fijas, como está previsto. Con un iPhone real no se ha probado.
- Para repetir las imágenes: `blender -b --factory-startup -P tools/hamburguesa.blender.py -- <carpeta> 200 1440 capas` y después `python -X utf8 -I tools/hamburguesa-capas.py <carpeta> <mesa.png>`. Con tarjeta gráfica tarda unos 25 minutos.

## Falta

- OK visual de Juan a la página.
- **Probar la fluidez en un móvil medio de verdad.**
