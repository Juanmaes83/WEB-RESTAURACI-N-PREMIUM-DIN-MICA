# CLASS 31 — Cinta

Estado: **experimento en rama** (`feature/cinta`, PR en borrador). No está en `main` ni en
Producción. Apagado por defecto (`modules.conveyor.enabled:false`).

## 1. La referencia, desmontada

`Grabación 2026-12-09 234135.mp4` · SHIO (rama `archive/referencias-video-2026-12-09`,
análisis en `VIDEOS REFERENCIAS/2026-12-09/ANALISIS.md`, «Tercera tanda»). Dura 19 s.

| | Observado | Inferido → cómo se reconstruye |
|---|---|---|
| Escena | Vista cenital de una barra de sushi: cinta de lamas blancas con juntas curvas entre dos raíles de acero, sobre madera oscura | Una sección sticky: mesa con veta (gradientes, sin imagen), banda de lamas (SVG en `background-image`) y dos raíles |
| Platos | Platos de cerámica de colores distintos, uno tras otro a distancia regular (~0:06–0:17) | Una lista ordenada; cada plato tiene su sitio fijo en la cinta (`i × paso`); el plato de cerámica lo dibuja el motor (color y borde por plato) o lo trae la foto |
| Movimiento | La cinta avanza de derecha a izquierda; **lamas y platos se mueven juntos** | Una sola magnitud, `pos` (en platos), mueve platos y lamas: la cinta se lee como una pieza física |
| Lectura | El plato que pasa por el centro da nombre y descripción bajo la cinta | El plato activo es el más cercano al centro; su ficha (número, nombre, descripción, precio) cambia a mitad del avance |
| Ritmo | En el vídeo la cinta no para; el ojo sigue el plato del centro | En una web el visitante tiene que poder leer: la cinta **se detiene** un tramo de scroll en cada plato (`dwell`) |
| Continuidad | Nunca hay hueco en la cinta | Cinta sin fin: los platos se repiten para cubrir la banda de borde a borde (desactivable) |

Lo que **no** se reconstruye: el zoom de cámara inicial (~0:04) y el titular que vuelve al
final (~0:18). En la web, el titular está encima de la cinta todo el rato.

## 2. Frente a los motores existentes

| Motor | Qué resuelve | Por qué no basta aquí |
|---|---|---|
| Class 15 · Cinematic Product Rail (`docs/PROJECT-11-CINEMATIC-PRODUCT-RAIL.md`) | Raíl horizontal anterior / HÉROE / siguiente, guiado por un escalar continuo; el héroe gana escala | Es una presentación de producto con jerarquía (un héroe grande, vecinos pequeños). La cinta es **un objeto físico**: todos los platos al mismo tamaño, paso constante, y la superficie (lamas) se mueve con ellos |
| Class 8 · Depth Carousel (`docs/PROJECT-01-DEPTH-CAROUSEL.md`) | Carrusel con profundidad: vecinos desenfocados y atrás | Profundidad y desenfoque son lo contrario de la vista cenital plana de la referencia |
| Class 24 · Half Orbit Selector | Platos en un arco; el activo gana escala | Trayectoria curva y selección; aquí la trayectoria es recta y nadie gana escala |
| Class 28 · Carta sincronizada (PR #65) | Lista de carta y foto grande sincronizadas | Lista + foto; no hay una superficie que desfile |

La comprobación decisiva de la prueba es justo lo que distingue a la cinta: **cinta
rígida** (todos los platos y las lamas se desplazan lo mismo) y **paso constante**.

## 3. Arquitectura

```
modules.conveyor = {enabled, eyebrow, title, cta:{label, href},
  items:[{id, name, desc, price, image, plate:'ceramic'|'none', plateColor, plateRim, scale}],
  belt:{slat, seam, rail, table, ink, slats},
  layout:{desktop:{y, band, visible}, mobile:{y, band, visible}},
  motion:{pitch, dwell, length, loop}}
            │
            ▼
class31-conveyor-model.js    PURO
                             · progreso → pos (platos), con parada `dwell` en cada plato
                             · geometría: diámetro D, paso = D × pitch, ancho de lama = paso / slats
                             · colocaciones: una copia por plato, o las que hagan falta (bucle)
                             · desplazamiento de las lamas = −(pos × paso) mód. lama
class31-conveyor-engine.js   sección sticky
                             · mesa, banda de lamas, raíles, platos (pool de nodos por plato)
                             · sólo transform y background-position por frame
                             · ficha del plato activo, flechas ‹ ›, CTA
class31-conveyor-studio.js   pestaña «Cinta»
```

**Una sola magnitud.** `pos` vale `k + e`, con `e` la mezcla suave del tramo `k → k+1`
fuera de la parada. Cada plato `i` está en `centro + (i − pos) × paso`; las lamas se
desplazan `−(pos × paso)` módulo su ancho. Platos y lamas no pueden desincronizarse: es la
misma cuenta.

**Tamaño.** El alto de la cinta es el menor entre `band × alto` y lo que deja ver
`visible` platos a lo ancho. En un móvil en vertical manda `visible`: la cinta se estrecha
en lugar de mostrar un único plato gigante.

**Plato.** `ceramic`: el motor dibuja un plato (fondo, aro y borde, con sombra) y la foto
va encima al 74 %; vale para recortes cenitales sin plato, como los de LÚMINA. `none`: la
foto ya trae su cuenco, como las de MAREA.

**Dónde viven los datos.** En `modules.conveyor`, la misma lección que en Class 29 y 30:
fuera de `modules`, el Project State descarta las claves que no conoce. LÚMINA trae su
contenido en `RestaurantDefaults.modules.conveyor`.

**Carga.** OFF no descarga nada. ON carga `styles-v31.css`, el modelo y el motor; la
pestaña del Studio, sólo cuando se abre el Studio (`class4-runtime-guard.js`).

**CTA.** Sin enlace, abre la reserva del propio sitio: el mismo flujo que «Reservar».

### Controles del Studio (pestaña «Cinta»)

| Decisión de diseño | Control |
|---|---|
| Publicar | casilla |
| Ritmo | distancia entre platos (`pitch`), pausa en cada plato (`dwell`), recorrido de scroll por plato (`length`), cinta sin fin |
| Aspecto de la cinta | color de lamas, juntas, raíles, mesa y texto; lamas por plato |
| Posición | altura de la cinta, alto máximo y platos visibles a lo ancho, escritorio y móvil por separado |
| Por plato | nombre, descripción, precio, plato (cerámica / sin plato), color del plato y del borde, tamaño de la comida, foto (subir / Media Library / restaurar), **«Ver en la cinta»**, mover ← →, quitar, añadir |
| Botón | texto y enlace (vacío = reserva del restaurante) |

El orden de la lista **es** el orden de la cinta.

### Dos restaurantes

| | LÚMINA (defaults) | MAREA (`presets/MAREA-CONVEYOR.json`) |
|---|---|---|
| Carta | 6 platos de la casa | 5 platos de lonja |
| Medios | recortes cenitales del carrusel de profundidad (`assets/depth-carousel/dish-0*-food.webp`), **sobre plato de cerámica** dibujado por el motor, de un color por plato | 5 recortes con su cuenco (`assets/conveyor/marea/*.webp`, reescalados desde `assets/half-orbit/dishes-transparent`), **sin plato** |
| Cinta | lamas claras, raíles de acero, mesa de nogal; paso 1,5 | lamas pizarra, raíles de latón, mesa casi negra; paso 1,25, parada más larga |

## 4. Verificación

```bash
node tests/class31-conveyor-e2e.mjs      # 46/46 CLASS31_CONVEYOR_PASS
node tests/record-conveyor-video.mjs     # tests/video/conveyor-{desktop,mobile,marea-desktop}.mp4
```

Todo se mide en el DOM, sin la matemática del motor:

| Comprobación | Resultado (escritorio y móvil) |
|---|---|
| Cinta rígida: entre el 30 % y el 70 % de cada avance, todos los platos visibles se desplazan lo mismo | dispersión 0,00 px (-427.8px±0.00 por tramo en escritorio) |
| Las lamas avanzan exactamente con los platos (módulo el ancho de lama) | error ≤ 0,01 px |
| Paso constante entre platos vecinos, copias del bucle incluidas | error < 0,5 px |
| Parada: en cada plato, y un tramo después, la cinta está quieta con el plato en el centro | 0,00 px en los 6 platos |
| Píxel de captura en el centro de la cinta frente al centro de la foto original | 232,184,104≈232,184,104 · 144,93,35≈143,92,36 |
| Bucle: la banda cubierta de borde a borde, también en el primer y el último plato; a la izquierda del primero, el último | sí |

Lo demás:
- el plato activo cambia a mitad del avance; ida y vuelta da el mismo estado;
- las flechas llevan al siguiente y al anterior con scroll nativo; en el primero no hay «anterior»;
- el botón abre la reserva del sitio;
- reduced-motion: la cinta salta de plato en plato, nunca a medias;
- OFF no descarga nada (ni CSS ni motor); doce cambios seguidos dejan una sola sección;
- sin bucle, una copia por plato; con un solo plato, la sección no se monta.

En el Studio:
- se cambia el nombre del tercer plato, se le sube una foto a la Media Library, se elige «Sin plato» y se adelanta un puesto;
- «Ver en la cinta» cierra el Studio y deja ese plato en el centro, con su nombre, su foto subida y sin cerámica;
- el iframe de Preview real lo refleja todo, y la recarga lo conserva.

En MAREA: su carta, sin rastro de LÚMINA, su propio espacio de medios, sus cuencos sin
cerámica, su mesa y la cinta rígida con su propio paso. LÚMINA, al reimportarla, sigue
intacta. El scroll es nativo y no hay errores de JS.


### Local, simulado, real

| | |
|---|---|
| Guardado local | IndexedDB `restaurant-class4` + Media Library; probado con recarga |
| Backend simulado | ninguno en esta rama |
| Servicios reales | sin despliegue propio (Vercel) ni Supabase |

### Regresiones (en esta rama)

| Suite | Resultado |
|---|---|
| project-model · studio-real-preview · class4 static contract | PASS |
| class19 motion library | 41/41 |
| class25 chromatic wipe | 35/35 |
| class26 anatomy | 48/48 |
| class14 | El fallo conocido de `main`; en el workflow va como paso no bloqueante |
| class20 módulos | Falla igual en `main`; lo corrige la PR #68 (`fix/pestana-modulos`) |

## 5. Límites conocidos

- La cinta se mueve con el scroll y se detiene en cada plato; no hay arrastre con el dedo
  ni movimiento automático. Arrastrar exigiría capturar el gesto horizontal, y las reglas
  del proyecto piden scroll nativo sin listeners que bloqueen.
- Con bucle, un plato puede verse dos veces en pantallas muy anchas si la carta es corta
  (por ejemplo, 2 platos en 1440 px). Es lo que haría una cinta real; con «Cinta sin fin»
  apagada cada plato sale una sola vez.
- El plato de cerámica es un dibujo (gradientes), no una foto: queda bien con recortes
  cenitales limpios. Con fotos que traen su vajilla, «Sin plato».
- Los recortes de LÚMINA son los del carrusel de profundidad; sus nombres son los de la
  carta de demostración, no una sesión de fotos del restaurante.

## 6. El parpadeo, encontrado y corregido (29/12/2026)

Estaba anotado sin detalle. **Reproducido:** con cuatro platos o menos, el mismo plato sale dos veces en la cinta. Al irse una copia por la izquierda, la que estaba a la vista pasaba a pintarse en la pieza que venía de fuera de la pantalla, y el navegador podía enseñarla vacía un instante. Con dos platos le pasaba al del centro. Con los seis de la demostración no ocurre, y por eso costaba verlo.

Ahora cada hueco de la cinta conserva su pieza mientras se ve, y la foto se pinta a la vez que la pieza. La prueba recorre la cinta entera con 4, 3 y 2 platos, en escritorio y en móvil: antes había hasta 3 saltos por recorrido; ahora, ninguno. En local, 52 de 52. **Falta verlo en un móvil de verdad.**
