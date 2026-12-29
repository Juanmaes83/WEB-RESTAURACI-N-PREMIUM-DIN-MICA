# Mis fotos · biblioteca de fotos del restaurante

**Qué hace:** cada restaurante tiene una biblioteca de fotos. Cualquier botón «Subir» de imagen del Studio (platos, productores, bodega, visita, relight, etc.) abre primero **«Elegir de Mis fotos o subir una nueva»**. La foto elegida le llega al módulo como si se hubiera subido, así que los módulos no han cambiado.

- **Subir:** arrastrar y soltar, elegir del dispositivo o, en el móvil, «Hacer una foto» con la cámara.
- **Reducción automática:** WebP, con el lado mayor a 1600 px como máximo.
- **Categorías:** platos, cocina, interior, exterior, equipo y productores. Se elige la categoría según el módulo (productores → «Productores», bodega/visita → «Interior»…).
- **Texto alternativo** por foto (para lectores de pantalla y SEO). Viaja con la foto en `input.dataset.photoAlt`.
- Mover de categoría, filtrar y borrar (pide confirmación).
- «Subir desde el ordenador sin guardar en Mis fotos» abre el explorador de siempre.
- Los vídeos no pasan por la biblioteca.
- Para manejar la biblioteca sin elegir para un módulo: botón **Mis fotos** en Studio → Imagen y vídeo.

**Dónde se guarda (v1):** en el navegador del dueño (IndexedDB), separado por restaurante (`?restaurant=`). Cuando la foto se usa en un módulo, se sube a la nube por el camino de siempre del módulo. La v2, aquí debajo.

## v2 · Las mismas fotos en todos los aparatos (29/12/2026)

**Dormida** con `FOTOS_NUBE_TEST`; nunca se enciende en Producción. Apagada, «Mis fotos» funciona como siempre y no pide nada a la cuenta.

**Qué hace, encendida:**

- La foto se guarda primero en el aparato y después en la cuenta. Aparece en los demás aparatos del local al abrir «Mis fotos».
- Sin conexión se trabaja igual. Una línea dice cómo va: guardando, trayendo, guardadas o no se llega a la cuenta, con «Intentar otra vez».
- Las fotos que ya estaban en el aparato suben solas la primera vez.
- Si dos aparatos cambian la misma foto, vale lo último que llegó a la cuenta. Lo escrito sin conexión no se pierde.
- Borrar la quita de todos los aparatos, y el botón lo avisa. **El archivo no se borra de la cuenta**, porque la web publicada puede estar usándolo. Ocupa sitio: la limpieza de archivos sin uso queda por decidir.
- En español e inglés.

**Permisos:** ve las fotos quien ve el proyecto. Las añade y cambia el dueño y, si están puestos los permisos por persona, quien puede editar. Quien solo publica las mira.

**Qué falta para usarla de verdad:** aplicar `supabase/candidates/restaurant_photos.sql`. No está aplicada en ningún sitio, tampoco en la base de ensayo: **necesita el permiso de Juan.**

**Arreglado de paso, también para la v1:**

- Donde el navegador no crea WebP (Safari), la foto se guardaba como PNG con nombre `.webp`: muy pesada y con el tipo equivocado. Ahora va en JPEG con su nombre bueno. Los PNG siguen en PNG, por si llevan transparencia.
- En algunos Safari no se podía guardar ninguna foto (por ejemplo, en navegación privada). Ahora se guarda de otra forma.
- La casilla del texto se salía de su tarjeta.

**Fallo cazado por GitHub y arreglado (29/12):** borrar una foto justo cuando terminaba de subir podía hacerla volver. Ahora se lee y se escribe en un solo paso, y la prueba borra doce a la vez.

**Sin probar:** dos aparatos reales, un iPhone, fotos HEIC de iPhone y la cuenta de verdad. En las pruebas la cuenta es simulada, con las mismas reglas que la candidata.

**Pruebas de la v2:** `tests/fotos-nube-pg.mjs` (11, la base con y sin permisos por persona) y `tests/fotos-nube-e2e.mjs` (12, dos aparatos a la vez, en Chrome y en el motor de Safari). Corren en `.github/workflows/fotos-nube.yml`.

**Pruebas:** `tests/photo-library-e2e.mjs` (Chrome, página real; 7 comprobaciones). Las fichas 32 (productores) y 33 (editor de fotos) siguen pasando.
