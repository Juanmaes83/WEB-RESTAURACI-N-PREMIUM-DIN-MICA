# Hero en Studio · «Hero de portada»

Encargo: orden de Juan del 26/12/2026 (seis frentes en paralelo): llevar los 19 heroes WOW al Studio y a la portada pública. «Preview dormido, verde oficial y OK de Juan por lote». Nuevo y **dormido**.

**Estado:** fusionado en #338 (`95e91b3`, 27/12/2026), con la auditoría de Muse de las 10:22 (36/36) y el OK visual de Juan de las 10:23. Sigue **dormido** en Producción. Al fusionar se borra la variable de su Preview: para volver a enseñarlo hay que crearla en la Preview de otra rama.

Los 19 heroes están descritos en [HEROES-WOW.md](HEROES-WOW.md) (lote 1) y [HEROES-WOW-LOTES.md](HEROES-WOW-LOTES.md) (lotes 2 a 6). Este frente no cambia ninguna escena ni ninguna página de ensayo.

## Qué hace

1. **En el Studio, pestaña «Hero de portada».**
   - Los 19 heroes en una rejilla: miniatura, nombre, para quién son y lote. El Libro (Secret Recipe Book) lleva sus tres presets: **Milenario, Abuela y Grimorio**.
   - Al elegir uno se ve una **vista previa** del hero con el nombre del local y las fotos de su carta. Se puede ver en escritorio o en móvil y avanzar con un deslizador o con el scroll dentro de la previa.
   - Debajo, un informe: **«De tu local»** (lo adaptado) y **«Con imágenes de demo»** (lo que no se adapta, y por qué).
   - **«Portada de siempre»** quita el hero.
2. **Se guarda en el proyecto, de forma aditiva:** `modules.heroPortada = {hero, preset}`. Pasa por `RestaurantStudioConfig.set`, así que entra en deshacer y en el autoguardado. Sin elección (`{hero:null}` o sin la clave) todo queda como hoy.
3. **En la web pública**, si hay hero elegido **y** el servidor responde `heroes-status` encendido, el hero se monta en lugar de la portada. La portada de siempre se **oculta** (`hidden`), no se borra. Si no, la portada de siempre. En Producción nunca se enciende.
4. **Rendimiento:** se descargan solo el motor (`heroes-wow.js`) y el script del lote del hero elegido (por ejemplo, `heroes-wow-lote2.js` para Fire Cathedral), no los seis. Portal QR añade `vendor/qrcode-generator.js`. Con `prefers-reduced-motion` se ve la versión estática del hero (una pantalla, composición final y llamada a la acción).

## Qué se adapta al local

| Dato | Cómo |
|---|---|
| Nombre | `brand.name` sale en el texto final de todos los heroes (máximo 40 caracteres). |
| Llamadas | «Ver la carta» va a `#signature`. «Reservar mesa» abre la reserva del propio local (el botón «Reservar» de la cabecera). El Libro añade «Cómo llegar» (`#visit`). |
| Plato servido | Fire Cathedral, Ocean in the Room, Living Aquarium, Living Orchard y el Libro (según su piel) usan una foto de la carta del local **si sale de la biblioteca de la plataforma** (`assets/biblioteca/…`) y es de una familia que le va (carnes para la catedral, pescados para el océano y el acuario, ensaladas para la huerta, postres para el Grimorio…). |
| Receta del Libro | Sale del mismo plato que se sirve: nombre, descripción, ingredientes y técnica de la carta. Sin plato que encaje, receta y plato son los de demo, y el informe lo dice. Los platos apagados no se usan. |
| Platos del banquete | Levitating Banquet usa de 5 a 8 fotos de la carta que salgan de la biblioteca. |
| Palabra | Liquid Typography escribe la primera palabra corta (3–8 letras) del nombre del local; si no hay, «SABOR». |

**Lo que no se adapta, y se dice en el informe:**
- Las fotos que el local ha subido. Pueden traer fondo y la escena las pintaría como un cuadro. Solo se usan las de la biblioteca, que son recortes.
- Las piezas medidas para su escena: porciones de pizza, capas de la hamburguesa, taza del eclipse, cócteles, panes, piezas del emplatado y libros.
- Los fondos de demo (mar, huerta, libro) y, si no se cambian, la fachada y la sala.

Ejemplo: con la carta de LÚMINA (fotos fuera de la biblioteca), la catedral sale con el chuletón de demo y el informe dice «tu carta no tiene fotos de la biblioteca». Con la carta del DEMO de asador, sale su carne y su nombre.

## Personaliza tu portada (28/12/2026)

Pedido por Juan el 28/12 («los hero de portada no se pueden personalizar») y aprobado ese día. Va debajo de la vista previa, que se queda fija mientras se rellena. **Dormido** con el mismo interruptor.

| Qué | En qué animaciones | Detalle |
|---|---|---|
| Textos | Las 19 | Línea pequeña (32), título (48) y texto (110) de cada pantalla. Al escribir cambian en la vista previa; al salir del campo se guardan. Vacío = el original. |
| Plato | Catedral, Océano, Acuario, Huerta y Libro | Se elige de la carta (platos encendidos con foto recortada de la biblioteca). En el Banquete se marcan de 5 a 8. |
| Receta | Libro | Encabezado, hasta cuatro renglones, el secreto y el sello, por encima de lo que dice la carta. |
| Fotos | Portal QR (fachada y sala), Banquete (sala) y Océano (barra) | Una de Media, una de La Cuchara o una subida allí con sesión. Si es la de la plantilla, se dice. |
| Botones | Las 19 | De uno a tres: carta, reserva, pedido (solo con los pedidos encendidos) y cómo llegar. Con su texto (24). |
| Origen | Acuario y Huerta | Hasta cuatro líneas y el cartel de la huerta. **Sin rellenar no sale.** |
| Palabra | Tipografía líquida | De 2 a 8 letras. |

- **Se guarda** en `modules.heroPortada.custom.<hero>`, aditivo. Cada animación guarda lo suyo: cambiar de animación, quitarla o elegirla desde el Studio móvil no borra nada. «Volver al original» limpia cada apartado y Deshacer funciona.
- **Nada inventado:** `hero-personaliza.js` lleva una capa de textos neutros para los 19. En la web de un local ya no salen la lonja, la hora de pesca, los kilómetros, el productor, el obrador o la terraza de demo. Las páginas de ensayo de los lotes siguen igual.
- **No se comprueba lo que escribe el dueño.** El panel se lo dice en el origen, y en la receta avisa de que los alérgenos van en la carta.
- **Código del Portal QR:** abre la carta del mismo local (`restaurantSite`), no la de la web de ensayo.
- **Rendimiento:** si solo cambian los textos, la portada no se vuelve a montar. Al cambiar de animación, la anterior deja de escuchar y de pintar (`destroy`).
- **Fuera, por ahora:** las piezas medidas (porciones, capas, taza, cócteles, panes, emplatado), las fotos de platos subidas por el local (traen fondo) y los textos en inglés.

## Interruptor

- Es el mismo de los heroes: `heroes-status` en `/api/quotes` (`server/commerce-http.mjs`). `heroesEnabled = HEROES_WOW_TEST==='1' && VERCEL_ENV!=='production'`. No hay función ni acción nueva en el servidor.
- **Web pública:** sin `modules.heroPortada.hero` no se descarga nada ni se pregunta al servidor. Con él, `class4-runtime-guard.js` carga `hero-portada.js` (unos 19 KB), que pregunta una vez. Si la respuesta es `enabled:false`, un error o algo dudoso, la portada es la de siempre y no se descarga el motor.
- **Studio:** al abrirlo, el cargador pregunta al servidor, igual que M04 y Servicios. Solo con el interruptor encendido se descargan `hero-portada.js` y `hero-studio.js` y aparece la pestaña. En Producción no aparece.
- En `localhost` no se pregunta (pruebas estáticas sin `/api`, igual que M04): allí queda apagado. Por eso la prueba navega por `http://hero.test:<puerto>`, resuelto a 127.0.0.1.
- **Preview de esta rama:** variable de Vercel `HEROES_WOW_TEST=1`, de tipo Preview y limitada a la rama `hero/en-studio`, creada el 26/12 justo después del primer push; ese primer despliegue no la recogió (respondía `enabled:false`) y por eso hay un segundo push. Se queda puesta para el OK visual de Juan. Se borra al fusionar o cerrar. Producción no la tiene.

## Archivos

| Archivo | Qué es |
|---|---|
| `hero-portada.js` | Catálogo de los 19 heroes (con los mismos medios de demo de sus páginas de ensayo), adaptación al local, carga por lote y montaje en la portada. |
| `hero-portada.css` | Las reglas de `heroes-wow.css`, pero dentro de `.hp-root`: no toca `html`, `body` ni el resto de la web. En móvil el texto sube por encima de la barra de accesos. |
| `hero-portada.html` | Vista previa de un hero (`?hero=…&preset=…`, `noindex`), la que enseña el Studio en un marco. Dentro del Studio lee el proyecto abierto; suelta, usa `?nombre=` y la demo. Dormida como las demás páginas de ensayo. |
| `hero-personaliza.js` | Lo que el dueño puede cambiar: límites, saneado, textos neutros, fotos y botones. Puro, sin DOM ni red. |
| `hero-studio.js` | La pestaña del Studio, con «Personaliza tu portada». |
| `class4-runtime-guard.js` | Dos cargadores nuevos (`loadHeroPortada` y `loadHeroStudio`). No cambia nada más. |
| `assets/heroes-wow/miniaturas/` | 21 miniaturas (19 heroes y las otras dos pieles del Libro), 480×300 en WebP, 223 KB en total, con `PROVENANCE.json` y `PROVENANCE.md`. Entran en la biblioteca, familia `motor-heroes-wow` (`python -I scripts/build-demo-presets.py`). |
| `scripts/hero-studio-thumbs.mjs` y `.py` | Regeneran las miniaturas: capturas deterministas del propio motor (`paintAt`), sin textos, con los medios de demo del repo. Nada generado con IA ni de terceros. |
| `tests/hero-studio-e2e.mjs` y `.github/workflows/hero-studio.yml` | La prueba y su workflow, que también pasa los seis lotes de heroes como regresión. |

## Pruebas

`node tests/hero-studio-e2e.mjs`: 69 comprobaciones, 19 de ellas de la personalización (`… personaliza`): saneado, los 19 con los textos y botones más largos en 360×640, los 19 sin afirmar nada que el local no haya dicho, textos en directo y como texto (no código), plato, botones, origen, banquete, fotos, receta, Studio móvil, deshacer y recarga. En CI se lanza con recursos locales (`--import ./tests/support/local-resources.mjs`).

1. El interruptor solo se enciende con `HEROES_WOW_TEST=1` fuera de Producción.
2. **Catálogo:** 19 heroes distintos de los lotes 1 a 6. Cada uno tiene su script, su miniatura y todos sus medios en el repo. Las 21 miniaturas están en la biblioteca con su procedencia.
3. **Sin hero elegido** no se descarga nada ni se pregunta al servidor.
4. **Apagado y error del servidor**, con un hero guardado: portada de siempre, sin motor y sin pestaña en el Studio.
5. **Selector:** 19 tarjetas con miniatura y nombre; el Libro con sus tres presets.
6. **Elegir** guarda en el proyecto, y la previa monta el elegido con el nombre del local (Fire Cathedral y el Libro · Abuela, en escritorio y en móvil).
7. Con la carta de LÚMINA, la previa usa la demo y lo dice.
8. **Encendido:** la portada pública monta el hero y oculta la de siempre.
9. **Guarda y recarga:** la elección sigue y la portada monta el Libro · Abuela. Avanza con el scroll real y la escena queda fija.
10. **Rendimiento:** con Fire Cathedral se descargan solo `heroes-wow.js` y `heroes-wow-lote2.js`; al cambiar a Living Aquarium, solo se añade `heroes-wow-lote6.js`.
11. **Adaptación:** con la carta del DEMO de asador, el plato servido de la catedral es su carne y el nombre es el suyo. El acuario sirve un pescado de su carta. Burger Big Bang dice que no se adapta.
12. **«Portada de siempre»** lo quita y la portada vuelve.
13. **1440 y 390:** sin desbordes ni errores de consola. En 390 el texto final y sus llamadas quedan dentro de pantalla, y el selector enseña las 19.
14. **Movimiento reducido:** una pantalla, composición final y llamada a la acción.
15. **Convive con Carta Viva (#342), a 390 y 1440:** hero y carta encendidos a la vez se montan los dos y ocultan la portada y la carta de siempre; «Ver la carta» del hero lleva a Carta Viva; en el Studio cada pestaña enseña solo su panel.

16. **Convive con La Persiana de Momentos (#347), a 390 y 1440:** la persiana sustituye a la portada, así que tampoco se ve el hero elegido. Con «dejar mi portada» se ven las dos, la persiana arriba. Al quitarla queda el hero.

La prueba admite bloques (`catalogo`, `apagado`, `encendido`, `adaptacion`, `movil`, `reducido`, `carta`, `persiana`) y en CI van repartidos en paralelo.

Las capturas salen en `tests/screenshots/hero-studio/`.

**Regresión en local, 26/12, en verde:** heroes lotes 1 a 6 (10, 11, 12, 11, 11 y 11), galería Class 50 (24/24), Preview real del Studio, secciones del Studio Class 51 (30/30) y contrato estático Class 04.

**Puesta al día con main (26/12, noche):** traídas #342 (Carta Viva) y #343. El único conflicto era `class4-runtime-guard.js`: los dos módulos añadían su cargador en el mismo sitio y se conservan los dos. El catálogo de la biblioteca regenerado coincide con el fusionado (598 imágenes). Repetido en local, en verde: hero en Studio 37/37, Carta Viva (carta pública y Studio) 31/31, heroes lotes 1 a 6 (10, 11, 12, 11, 11 y 11), selector de la biblioteca (25), Class 51 (30/30), contrato estático Class 04 y presupuesto de rendimiento.

**Puesta al día con main (27/12):** traída #347 (Momentos en Studio), sin conflictos. Al probar las dos juntas salió un **defecto anterior de esta rama**: la portada de siempre se marcaba como oculta, pero su estilo la volvía a mostrar debajo del hero. La prueba miraba la marca, no lo que se ve. Corregido en `hero-portada.css`; ahora se mide lo que se ve.

## Sin comprobar

- **Safari y móviles reales.** Solo se ha probado en Chromium (escritorio a 1440 y móvil emulado a 390).
- La previa del Studio dentro del marco con el scroll táctil real.
- Un proyecto de la nube (Supabase) con fotos en la nube: solo se ha probado el proyecto local (IndexedDB).

## Decisiones de Juan

- **OK visual** del selector y de los heroes en la portada, sobre la Preview de esta rama.
- **Fotos subidas por el local:** hoy no se usan en los heroes (pueden traer fondo). Se podrían usar si se pasan antes por el recorte del editor de fotos (Ficha 33).
- **Cabecera de la web encima del hero:** la cabecera fija de la web queda por encima del hero, como sobre la portada de siempre. En móvil tapa en parte la tarjeta de origen del acuario (arriba a la izquierda). Se puede dejar o bajar el hero bajo la cabecera.
- **Título principal (resuelto el 27/12):** al ocultar la portada de siempre se perdía el `h1`. Ahora el hero lleva uno, con el nombre del local, para buscadores y lectores de pantalla.
- **Pestaña del Studio:** sale en «Secciones», en el grupo «Efectos para tu web», junto a Momentos y Carta Viva y justo después de «Empezar» (pedido por Juan el 27/12; antes estaba en «Más», al final).
- **Heroes que no se adaptan** (pizza, hamburguesa, eclipse, cócteles, panadería…): decidir si se les da un hueco para la foto del local o se quedan como escenas de vertical.

**Corregido el 27/12.** Si el proyecto cambiaba con el panel abierto (carga lenta o «Deshacer»), el panel seguía enseñando lo anterior. Ahora se repinta, con su prueba.

**28/12, corrección:** marcar varios platos seguidos recarga la vista previa una sola vez. Antes la recargaba con cada clic, y en un equipo lento no llegaba a terminar.

**29/12, corrección:** si la vista previa se queda por el camino (red lenta o una petición colgada), se vuelve a pedir sola, dos veces como mucho. Antes se quedaba en «Cargando…» para siempre. La prueba nueva cuelga la petición a propósito.

**29/12, corrección de «El banquete»:** era el único hero que esperaba a que el navegador preparase cada foto (`img.decode()`), y esa espera puede no acabar si la página no se está pintando. Ahora le basta con que la foto haya llegado. Se vio en GitHub, que falló dos veces seguidas; en local no se ha podido repetir, así que la prueba deja esa espera colgada a propósito.
