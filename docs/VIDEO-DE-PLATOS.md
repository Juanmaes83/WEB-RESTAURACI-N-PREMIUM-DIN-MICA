# Vídeo de tus platos (M14) y La Reseña en Escena · lote A, dormido

**28/12/2026.** Orden de Juan: «avanzar con la salida al lote A, vídeos de platos y reseñas. Doy OK». Construido y probado; **dormido**. No se fusiona sin la auditoría de Muse y el OK visual de Juan.

## Qué hace
El dueño elige platos de su carta, ve el vídeo al momento y descarga un MP4 listo para redes. O pega una reseña real y la convierte en vídeo sobre la foto del plato.

- **Todo en su dispositivo.** No se sube nada, no hay IA y no se inventa imagen: se mueven sus fotos.
- **Dónde:** Studio, pestaña «Vídeo de tus platos», en «Tu restaurante». Para ensayar sin Studio: `video-platos.html`, con una carta ficticia.
- **Formatos:** 1080 × 1920, 1080 × 1350, 1080 × 1080 y 1920 × 1080, a 30 fotogramas por segundo.
- **Archivo:** H.264, sin sonido. La música se añade al publicar, con la que ofrezca cada red.

## Los seis movimientos
| Nombre | Qué se ve | Fotos |
|---|---|---|
| Un plato por turno | La cámara recorre la mesa y para en cada plato | 1 a 5 |
| Paseo tranquilo | Se acerca despacio y funde con el siguiente | 1 a 5 |
| Tráiler | Empieza en el detalle, se abre el cuadro y aparece el plato | 1 |
| Golpe de cine | El plato no se mueve y la mesa se aleja debajo | 1, sin fondo y desde arriba |
| Un plato dentro de otro | Se entra en un plato y dentro está el siguiente | 2 a 5 |
| Antes y después | Dos fotos en tiras que giran | 2 |

Encuadre pensado para comida: los recortes desde arriba van sobre mesas reales, con su sombra; los platos vistos de frente se posan en una barra, con el nombre arriba para no tapar la comida; una foto con fondo llena el cuadro. En vertical se deja libre la zona que tapan los botones de Instagram y TikTok.

## La Reseña en Escena
- Se copia **entera y sin cambiar una palabra**. Si pasa de 320 letras se pide otra más corta: nunca se recorta.
- Pide dos confirmaciones: que es real y está entera, y que quien la escribió ha dado permiso.
- Al final se enciende la luz y se lee el nombre y dónde la dejó.
- **No está hecho en este lote:** el muro de reseñas en la web. Pide guardar reseñas en el proyecto y explicar en la web cómo se comprueba que son reales. Va en un segundo tramo, si Juan lo quiere.

## Verdad y permisos
- La comida no cambia de color. Las sombras de los textos van en la parte del texto.
- Una foto que el local no ha subido lleva escrito «Imagen orientativa» **dentro del vídeo**.
- No se crea el vídeo sin confirmar que se pueden usar las fotos.
- El vídeo no enseña alérgenos ni ingredientes: así no puede contradecir a la carta. El nombre y el precio salen del proyecto.
- Nada se guarda en el proyecto. Las fotos sueltas y la reseña se van al cerrar la pestaña.

## Idiomas y marca (orden de Juan, 28/12)
- El panel sigue al idioma de la página, en español o inglés. Lo escrito dentro del vídeo sigue al «Idioma del vídeo», que se puede elegir aparte. La reseña **no se traduce**: sale como se escribió.
- Los nombres de los platos salen en el idioma del vídeo si la carta los tiene traducidos (`i18n`).
- Frases en `dos-idiomas.js` y en cada pieza; la clave es la frase en español, así que si falta una se ve en español. Una prueba falla si queda alguna sin traducir.
- El panel usa los colores y la letra del Studio. El precio del vídeo usa el color de marca del local si se lee bien sobre el fondo; si no, el de siempre.
- El armazón del Studio (menú «Secciones» y paneles anteriores) sigue solo en español. No es de este lote.

## Interruptor
`VIDEO_PLATOS_TEST=1`, nunca en Producción aunque la variable exista. Lo responde `/api/quotes` con `video-status`. Apagado o con error: ni pestaña, ni descargas, y la página de ensayo dice «no disponible». La web pública no carga nada. La ficha «Vídeo de tus platos» de «Servicios» sigue en «En desarrollo».

## Navegadores
| Navegador | Vista previa | Crear el archivo |
|---|---|---|
| Chrome y Edge (Windows) | Sí | **Probado.** 10 segundos de vídeo, en 1 o 2 segundos en el equipo de pruebas |
| Motor de Safari en Playwright para Windows | Sí | No trae codificador: la página lo dice |
| Motor de Safari en Playwright para Linux (el del control automático) | Sí | Se cierra al preguntarle por H.264, sin nada nuestro cargado. Se prueba sin codificador |
| Motor de Safari en un Mac (28/12) | Sí | Ahí corre ya el control automático. Encontró dos desplegables por debajo de 44 px; corregido |
| Safari de verdad, iPhone y Android | **Sin probar** | **Sin probar** |

Si el navegador no sabe crear H.264, se dice y el botón queda apagado. No se entrega otro formato con nombre de MP4.

## Archivos
- `video-platos.js`: motor. Cada fotograma depende solo del segundo, así que la vista previa y el archivo son lo mismo.
- `video-platos-mp4.js`: empaquetador MP4 propio, escrito a partir de la norma.
- `video-platos-studio.js`: panel, compartido por el Studio y la página de ensayo.
- `video-platos.html`: ensayo. Carga e interruptor: `class4-runtime-guard.js` y `server/commerce-http.mjs`.

## Origen (REA + SCULPT)
Se estudiaron piezas de otro proyecto de Juan y se tomó **solo la idea de cada movimiento**. No se ha copiado ningún archivo ni función.

| Pieza | Qué se tomó | Qué se rehizo |
|---|---|---|
| Los seis movimientos | La idea de cámara | Todo: dibujo en 2D, encuadre para comida, mesas, sombras y textos |
| Palabras que caen en la reseña | La idea | Muelle con fórmula cerrada, igual en cada pase |
| Exportador | Nada: grababa a baja resolución y sin fijar el formato | Codificador del navegador y empaquetador propios |
| Efecto de texto inspirado en una biblioteca de otro autor | **Nada.** Descartado por su origen | — |

Las mesas, la barra, la vela y los cubiertos ya estaban en la biblioteca, con su procedencia. No hay imágenes nuevas.

## Pruebas
`node tests/video-platos-e2e.mjs` · partes: datos, pagina, movimientos, resena, movil, estudio, idiomas y archivo. `MOTOR=chromium|chrome|webkit`. El archivo real lo prueba Chrome y, si está, también `ffprobe`. En CI: `.github/workflows/video-platos.yml`.

En local, el 28/12: las 12 combinaciones en verde. Además, diez fallos metidos a propósito (hueco en la mesa, comida teñida, reseña recortada, encendido en Producción…) y los diez detectados.

## Qué falta
- **En cola, pedido por Juan el 28/12:** duración a elegir, recomendada según la red social, más opciones y música sí o no. Detalle en [`CORRECCIONES-JUAN-28-12.md`](CORRECCIONES-JUAN-28-12.md), punto 3.
- Auditoría de Muse. **El OK visual de Juan está dado (28/12).**
- Probar en iPhone y Android reales, y subir un vídeo de verdad a Instagram y TikTok.
- Decidir el muro de reseñas en la web.
- La foto de la biblioteca `tapas/pulpo-gallega` tiene dos patatas medio transparentes por el recorte. A pantalla completa se nota. No se ha tocado.
