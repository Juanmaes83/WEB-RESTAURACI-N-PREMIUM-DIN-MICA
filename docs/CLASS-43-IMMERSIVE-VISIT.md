# Class 43 · Visita inmersiva por zonas (`modules.immersiveVisit`)

Piloto de la pieza 4.12 del documento de estado (encargo en la sección 9). Rama `feature/visita-inmersiva`, sobre `feature/muro-carta` (PR #78), que ya trae el soporte de recursos locales (#77) y el preset completo de MAREA.

**Corte M · visita perceptible** (rama `feature/visita-perceptible`, sobre esta): movimiento de cámara que se nota (avance por profundidad, deriva sin puntero, profundidad de campo), portal en dos tiempos con velo y desplazamiento hasta la puerta en móvil, y **paquetes de capas con Nano Banana 3** en las seis escenas con foto. Detalle en «Corte M» más abajo.

**Las imágenes son de DEMOSTRACIÓN** (fotos con Nano Banana 2.1, `nano_banana_2_1`; paquetes de capas con Nano Banana 3, `nano_banana_3`; ambos en Higgsfield). No son fotos de ningún local: el aviso «Imágenes de demostración» sale en la página y en el Studio. La validación visual de un restaurante concreto necesita sus propias fotos (ficha de la sección 6.2 del estado).

## Qué hace

Es una sección opcional, justo antes de «Visita».

1. **Portada ligera.** Muestra la foto de la primera zona y el botón «Explorar el restaurante». Sólo se descarga esa foto, y sólo cuando la sección se acerca a la pantalla (a unos 700 px).
2. **Una escena por zona.** Las zonas son fachada, entrada, barra, cocina, sala, reservado, terraza, jardín y otra. El restaurante decide cuáles usa y en qué orden.
   - **Escena fija** (sólo foto): un leve desplazamiento con el puntero y un avance suave con el scroll de la página.
   - **Escena en capas**: un paquete de 2 a 4 planos registrados a la foto (fondo, intermedio, sujeto y primer plano, cada uno con su profundidad). Con el puntero, los planos cercanos se desplazan más que los lejanos. El scroll acerca la escena a su punto de interés.
3. **Paso por el portal.** Si una zona declara un hueco (la puerta de la fachada, la puerta de la cocina al fondo de la barra), «Siguiente» acerca la escena a ese hueco. La zona siguiente aparece a través de él, con una máscara que se abre (`clip-path`). Sin portal, el cambio es un fundido.
4. **Controles siempre a mano:**
   - índice de zonas, con la actual marcada (`aria-current`);
   - anterior y siguiente, con contador;
   - el botón de la escena (siguiente zona, reservar, ir a una sección o abrir un enlace) y un enlace secundario, como «Cómo llegar»;
   - **Reservar**;
   - Salir.
5. **Recorrido guiado o libre.** En el guiado se empieza por la zona inicial. En el libre, el foco va al índice para elegir la zona.
6. **Teclado:**
   - ← y → cambian de zona; Inicio y Fin van a la primera y a la última;
   - Escape sale y devuelve el foco a «Explorar»;
   - en el índice, las flechas mueven el foco entre zonas sin cambiar de escena.
7. **Móvil.** La escena es vertical (4:5) y la tarjeta y los controles van debajo. Tras tocar «Siguiente», la escena nueva se trae a la vista si había quedado por encima del borde.
8. **Movimiento reducido.** Los cambios de zona son inmediatos, sin animaciones, y las capas no se mueven.
9. **Una capa que no carga** deja la escena en su foto original, sin huecos.
10. **Zonas sin foto ni capas** (la cocina de LÚMINA en este piloto) no entran en el recorrido, ni en el índice ni en «Zona inicial».
11. **Apagado.** No hay sección, ni motor, ni estilos, ni fotos: el cargador no pide los archivos.

**Reservar.** Si el módulo Reservas (Class 41) está en la página, lo atiende él: escucha `.reserve-open` en fase de captura. Si no, hace lo mismo que el «Reservar» de la web: abre el enlace de reserva configurado (`visit.bookingUrl`) o el diálogo de reserva. Hacía falta esta parte porque la web sólo enlaza los botones `.reserve-open` que existen al arrancar.

## Corte M · visita perceptible

Lo que pedía el corte: que el 2.5D se note sin tener que buscarlo con el ratón, también en móvil.

1. **Avance de cámara por profundidad.** El scroll de la página hace avanzar la cámara. Los planos cercanos crecen bastante más que los lejanos (primer plano +0,13, fondo +0,03 a fuerza 0,6), así que se percibe profundidad y no un zoom plano. El encuadre se acerca al punto de interés.
2. **Paralaje más amplio.** Desplazamiento de 6 px en el fondo y 28 px en el primer plano a fuerza 0,6 (antes, un máximo de 20 px). El sobreescalado se calcula con el ancho del marco, así que ningún borde asoma.
3. **Cámara viva (deriva).** Sin puntero, en móvil o cuando el ratón lleva 2,2 s sin moverse, la escena deriva despacio en una curva de Lissajous. Se apaga en el Studio («Cámara viva»).
4. **Profundidad de campo.** En las escenas en capas, los planos lejanos llevan un desenfoque leve que crece al avanzar; el primer plano siempre va nítido. Se apaga en el Studio.
5. **Suavizado por fotograma.** El movimiento se interpola en JS (sin `transition` de CSS). El bucle sólo corre con la visita abierta, la escena a la vista y la pestaña activa. Se para al quedarse quieta y fuera de la vista.
6. **Portal en dos tiempos.** Primero la cámara se *acerca* al hueco: la escena crece hacia él, un velo oscurece el resto y lo ilumina, y por el hueco ya se ve la zona siguiente. Después lo *cruza*: la zona siguiente se abre desde el hueco agrandado y enfoca. Sin portal, el fundido también avanza: la escena que sale se acerca y se apaga, y la nueva llega desenfocada.
7. **Portal en móvil.** El hueco se mide sobre el marco y no sobre la foto (en 4:5 la foto se recorta). Si la puerta queda fuera del encuadre, como la de la barra de MAREA, la cámara se desplaza hasta ella antes de cruzarla.
8. **Portales nuevos.** LÚMINA: de la sala a la terraza por el arco. MAREA: de la brasa a la terraza por la ventana del puerto.
9. **Capas en todas las escenas con foto** (Nano Banana 3, ver «Medios»).
10. **Movimiento reducido** sigue igual: sin deriva, sin bucle, sin desenfoque y sin animaciones.

### Cómo se hacen las capas (Nano Banana 3)

Se sigue la skill `nano-banana-parallax` (repositorio `demolab`) y el starter `nano-banana-3-layers-starter`, con un cambio pensado para fotos ya aprobadas:

- **Nano Banana 3 aporta el mate y el relleno.** Por escena hay tres generaciones con la foto como referencia:
  - el plano lejano, que quita los objetos y reconstruye lo que tapaban (`background: opaque`);
  - el plano medio, aislado con alfa nativo (`background: transparent`);
  - el primer plano, también con alfa nativo.
- **Los píxeles visibles salen de la foto aprobada.** En el fondo, la foto se conserva fuera de los objetos (margen de 5 px y fundido de 3 px) y el relleno de NB3 va debajo de ellos. En los planos medio y primero, el color es el de la foto y el alfa el de NB3. Por eso la escena quieta reproduce la foto (1,8 a 2,4/255 de diferencia media; la fachada, 8,9, por la buganvilla añadida) y al moverse se ve lo que había detrás.
- **Restos.** Lo que NB3 quitó junto a un objeto pero su mate no recoge (patas de silla, el bajo de un abrigo) pasa al plano más cercano con los píxeles de la foto, para que no se «despegue» al moverse.
- **Limpieza de alfa** como `clean-rgba` de la skill (motas aisladas fuera, color de relleno en lo transparente). Exportado a 1920×1072 WebP.
- **Revisión visual con el doble del desplazamiento real.** Así salieron tres arreglos:
  - en la sala, una pareja junto al pilar que NB3 quitaba del fondo, que pasó al plano medio;
  - en la barra, la contrabarra (grifos, copas, cafetera), que pasó al fondo porque está contra la pared;
  - en la sala, el margen del relleno, que se redujo para no cortar figuras vecinas.

## Corte M2 · aberturas vivas

Petición del usuario: inmersión entre zonas a través de puertas y ventanas. Desde la calle, la puerta entreabierta y las ventanas dejan ver la sala; desde la sala, por el arco y las rejas, la terraza; en MAREA, tras la barra, la cocina. Y se cruza en un solo plano, sin corte. Todo se suma a lo anterior: con «Aberturas vivas» apagado vuelve el portal clásico del corte M.

### Contrato (`modules.immersiveVisit`)
- Global `liveOpenings` (por defecto `true`).
- Por escena:
  - `openingMask`: máscara registrada a la foto, opaca con los huecos transparentes. Se aplica sólo a la capa de fondo (o a la foto, si la escena es fija). Sin máscara de imagen, los huecos se recortan con una máscara SVG hecha de sus rectángulos o polígonos (`holesSvg`).
  - `useOpeningMask:false`: la desactiva sin borrarla. El Studio lo pone al subir otra foto.
  - `openings` (hasta 3): `{to, holes:[{x,y,w,h | shape:[[x,y]…], label}] (hasta 6), cross, at{x,y}, view{x,y}, zoom, label}`. `at` es el punto de la pared y `view` el de la zona de destino que cae en él; `zoom`, el tamaño de la vista (0,15–1,2 del marco); `cross`, el hueco por el que se cruza con «Siguiente».
  - Encuadre propio por hueco (opcional): `holes[i].view{x,y}` (y `zoom`). Por ese hueco se ve otro punto de la zona de destino, en una vista propia recortada al hueco. Así, en la fachada, la puerta enseña la sala por dentro (`view {0,2; 0,6}`: pared de piedra, un comensal, la mesa) y las ventanas, sus mesas y el barman.
- **Sólo se perfora el fondo.** Lo que hay en los planos medio y primero dentro de un hueco (comensales, el olivo, el brazo del cocinero) está delante y se queda.

### Modelo (`class43-immersive-visit-model.js`)
- `openingsOf`, `openingTo`: las aberturas activas de una zona (y si se ve una zona concreta).
- `throughPlan`: coloca la zona de destino tras la pared y garantiza que cubre todos los huecos con un margen de 0,035.
- `throughMotion`: la vista va pegada a la pared, pero del paralaje del puntero o la deriva sólo sigue un 45 %, así que se ve más lejos.
- `crossPlan`: escala hasta 3,6; la pared se desvanece desde el 55 % del cruce; 1,7 s.
- `holeTarget`: botón de un hueco en el marco. Si el marco lo corta y lo que asoma mide menos de 24 px de ancho o de alto, se oculta; si se ve entero pero es estrecho (la puerta entreabierta en móvil, 16 px), su área táctil crece a 24 px (WCAG 2.5.8).
- `viewsOf`, `viewOpening`: las vistas de una abertura. Cada hueco con encuadre propio tiene la suya (recortada a él); los demás comparten la de la abertura (recortada a ellos si hay alguna propia).
- `throughMedia`: lo que hace falta para pintar una zona con sus aberturas (máscara y capas de lo que se ve, un nivel anidado), sin repetir.

### Motor (`class43-immersive-visit-engine.js`)
- `addOpenings` perfora la pared con `mask-image` (`mask-size: cover`, `mask-position` igual al `object-position`) e inserta detrás un `.ivs-through` con las capas de destino, anidado un nivel (fachada → sala → terraza). **Las capas se decodifican (`img.decode()`) antes de entrar en el DOM**, y `.ivs-through`/`.ivs-tlayer` no llevan `will-change`.
- `placeOpenings` coloca cada vista en cada fotograma, con el mismo avance y la misma profundidad de campo con que la pintará su escena.
- Una `.ivs-through` por vista (`data-view`, `data-holes`). Las recortadas llevan un `clip-path` en coordenadas de la caja, recalculado en cada fotograma donde la pared pinta sus huecos (la vista se mueve distinto que la pared). Al cruzar, la vista del hueco elegido abre su recorte entre el 30 y el 50 % del cruce (la pared aún lo tapa todo y los demás huecos ya están fuera del marco) y las demás vistas se desvanecen entre el 35 y el 50 %, para que junto a la que se cruza no asome otro encuadre como una banda.
- `paintHoles`: un botón por hueco (`.ivs-hole`), con texto para el lector, pulsable y usable con el teclado.
- `crossOpening`, el plano continuo:
  1. si el hueco queda fuera del marco (móvil), la cámara se desliza hasta él;
  2. la escena crece hacia el hueco mientras la vista a través se anima hasta la transformación inversa: compuesta, ocupa el marco;
  3. en el último 14 % la escena siguiente, ya en su reposo, aparece encima (la vista a través se rasteriza a otra escala y llega algo más blanda: así no hay golpe de nitidez);
  4. la escena siguiente toma el relevo en el mismo fotograma.
- `fill` deja las capas en su reposo al cargar la escena; el suavizado del movimiento va **por tiempo**, no por fotograma; la precarga de la zona siguiente incluye lo que se ve por sus aberturas.
- Movimiento reducido: la vista a través queda quieta y el cambio es instantáneo, sin animaciones.

### Studio («Visita 2.5D»)
- Interruptor global «Aberturas vivas».
- En «Avanzado» de cada zona, el editor de aberturas: máscara de huecos (subir o Media Library, quitar, usarla o no); por abertura, destino, texto del botón, punto de la pared, punto de destino, tamaño de la vista y hueco de cruce; por hueco, x/y/ancho/alto, texto para el lector y polígono opcional (`x,y; x,y; …`). Añadir y quitar aberturas y huecos.
- Al subir otra foto de una zona, además de pasar a foto fija, se desactiva su máscara (está registrada a la foto anterior) con aviso.

### Datos y medios
- LÚMINA (`class4-config.js`): fachada → sala por la puerta y las 2 ventanas (zoom 0,68); sala → terraza por el arco y las 2 rejas (zoom 0,62).
- MAREA (preset): barra → cocina por la puerta del fondo y barra → terraza por la ventana azul; cocina → terraza por la ventana del puerto.
- Máscaras: `assets/immersive-visit/{fachada,sala,marea-barra,marea-cocina}-huecos.webp`, derivadas con `scripts/immersive-visit/huecos.py` de las capas de fondo (polígonos, arcos y rectángulos colocados a mano; las barras rectas oscuras —marcos, parteluces, rejas— se detectan y quedan delante). **0 créditos**, sin generación. Constan en `PROVENANCE.json`.

### Verificación (11/12/2026, rama `feature/visita-conectada`)
- `tests/class43-immersive-visit-e2e.mjs`: **100/100 con red y 100/100 con recursos locales**, en serie. El bloque 10 (corte M2) comprueba:
  - la pared con su máscara y la zona de destino detrás, anidada;
  - la vista a través cubre todos los huecos visibles (escritorio y móvil);
  - en reposo los huecos muestran la zona de detrás (con y sin la vista: 43/255 de diferencia media dentro de los huecos);
  - con el puntero, la vista se queda atrás (pared 10,1 px, vista 4,5 px);
  - el cruce llega alineado (desfase 0 px) y el relevo no salta (0,54/255 entre el último fotograma del cruce y el primero de la escena siguiente);
  - botones de hueco con ratón (cruza por ESA ventana) y con teclado (foco + Intro); en móvil, todos ≥ 24 px a la vista y el de la ventana de la barra de MAREA, que apenas asomaba, oculto;
  - «Aberturas vivas» apagado devuelve el portal clásico;
  - MAREA en escritorio (dos destinos desde la barra; la ventana lleva a la terraza) y en móvil;
  - movimiento reducido: vista quieta y cambio instantáneo, sin animaciones;
  - Studio: editor de aberturas, interruptor y máscara desactivada al cambiar la foto.
- Las expectativas antiguas se ajustaron: «Entrar» y «Pasar a la cocina» van ahora por la abertura (`via:'opening'`), el índice cruza por la abertura si la zona se ve desde la actual, y la carga incluye lo que se ve por los huecos.

### Medidas
- **Peso al abrir la primera zona** (todo se ve encadenado): LÚMINA 464 KB propios + 711 KB de lo que se ve (máscaras y capas de sala y terraza) ≈ 1,15 MB; MAREA 445 + 693 KB ≈ 1,11 MB. Antes del M2, la zona y como mucho la siguiente. Es el precio de ver a través; la portada sigue sin cargar nada de la visita.
- **Fluidez.** Con GPU (Chromium con ANGLE), 60 fps con y sin aberturas. Con renderizado por software (Chromium headless sin GPU), la fachada baja de 56 a 28 fps con aberturas: por eso el suavizado pasó a ir por tiempo.

### Observado frente a inferido (M2)
- **El bloqueo de los huecos oscuros en reposo no se reprodujo** en esta sesión, ni con Chromium headless sin GPU ni con GPU, ni en captura ni en vídeo. Se aplicaron igualmente las dos medidas (decodificar antes de insertar y quitar `will-change`) y la prueba «en reposo los huecos muestran la zona de detrás» queda de guardia. **Inferido:** era una carrera entre la inserción de imágenes sin decodificar y capas compuestas que no se volvían a rasterizar.
- **Resuelto (decisión del usuario, 11/12):** por la puerta entreabierta se veía, a través del arco de la sala, el cielo de la terraza (en móvil, una franja clara). Ahora cada hueco admite su propio encuadre y la puerta enseña la sala por dentro, en escritorio y en móvil. Observado en capturas: pared de piedra, un comensal, la mesa con vela y botella.
- **Decisiones del usuario (11/12):** la buganvilla de la fachada se queda; la continuidad de día y noche, al corte O.
- **Día y noche (observado):** desde la sala, de noche (ventanas con luces de ciudad), por el arco se ve la terraza al atardecer. Encaja con el corte O (continuidad de día y noche).
- `scripts/immersive-visit/huecos.py` lleva rutas absolutas de un scratchpad: para regenerar las máscaras hay que ajustarlas.

### Plano sujeto · personas en su propio plano (M2)
Petición del usuario: personas (y platos) recortados como plano propio. En el corte M las personas iban pegadas a su mobiliario, en el mismo plano medio; así el camarero de MAREA, más cerca que los comensales, se movía igual que ellos.
- **Dónde:** la sala de LÚMINA (los cuatro comensales de la mesa y el camarero), la barra de MAREA (el camarero que sirve el vino) y la cocina de MAREA (los dos cocineros). Fachada y terrazas no tienen personas.
- **Platos:** el pescado sobre hielo de la barra, el pulpo de la cocina y la mesa de la terraza de MAREA ya tenían plano propio (primer término) desde el corte M; no se han vuelto a recortar.
- **Capas:** `fondo`, `medio` (ahora `*-mueble.webp`: el mobiliario SIN las personas, con lo que tapaban reconstruido), `sujeto` (`*-sujeto.webp`) y `primer`. Profundidades: sala 0,45 / 0,56; barra 0,42 / 0,60; cocina 0,44 (cocineros) / 0,52 (parrilla). En la cocina el sujeto va ANTES que la parrilla en la lista: los cocineros están detrás de ella y se pintan debajo. Los ficheros `*-medio.webp` anteriores se conservan.
- **Método híbrido** (`scripts/immersive-visit/sujeto.py`, `sujeto.sh`): Nano Banana 3 da el mate de las personas y el del mobiliario sin ellas; los píxeles visibles salen del plano medio publicado (la foto). Lo que pintaba el plano medio y no recoge ninguno pasa a la persona si está unido a ella; si no, al mueble. Escena en reposo frente a la foto: sala 2,34/255, barra 2,49, cocina 2,45 (antes 1,94, 2,40 y 2,04).
- **Coste:** 7 generaciones × 0,75 = 5,25 créditos (6 planos + 1 descarte). El primer camarero de la barra salió reencuadrado (más grande, sin la botella); un mate por diferencia, sin coste, dejaba huecos en el delantal; se regeneró prohibiendo reencuadrar. Todo en `PROVENANCE.json`.
- **Observado** en capturas con el puntero en los dos extremos: sin costuras, halos ni duplicados en los bordes del camarero y de los cocineros. **Inferido:** con la deriva en móvil la separación se nota poco (2–3 px entre persona y mueble); el efecto es sutil a propósito, para que nadie «flote» sobre su mesa.
- La pareja del fondo de la sala (tras la mesa) sigue en el plano del mueble: está más lejos y así iba ya.

## Corte O · la escena respira y LÚMINA gana su cocina

Del documento de estado (corte O): profundidad, la cocina de LÚMINA, día y noche y un clip por zona. **Este commit entrega la cocina y el clip en reposo.** Día y noche y la profundidad de Chef, Atmósfera y Origen van en commits siguientes de la misma rama.

### Clip en reposo
Un vídeo corto en bucle por zona, sin sonido, que **empieza en la foto de la zona**. Funciona así:
1. Al entrar, la cámara deriva y enseña los planos durante 4 s (`CLIP_ENTER`).
2. Luego los planos se **asientan**: todos convergen, en un deslizamiento de ~1 s, a una sola transformación (la de profundidad `CLIP_DEPTH` = 0,45, sin puntero). Así su composición vuelve a ser la foto, y el desenfoque de profundidad de campo se retira.
3. Entonces el clip, con esa misma transformación, aparece encima con un fundido de 0,7 s. Velas, mar, la llama bajo el cazo, los comensales.
- **Puntero o dedo que se mueve:** el clip se va al momento y vuelve la profundidad. Quieto otra vez (2,2 s + 1,4 s), vuelve el clip. Un toque sin arrastrar no lo interrumpe; un toque en un hueco cruza como siempre.
- **Nunca se precarga.** Las fuentes se añaden al pedirlo: `<source>` WebM (VP9) y MP4 (H.264) como alternativa (Safari). Chromium sólo pide el WebM.
- **Se pausa** fuera de la vista o con la pestaña oculta; al volver, sigue.
- **No hay clip** con movimiento reducido (ni el sistema ni la visita), con ahorro de datos (`Save-Data`), con «Clips» apagado ni con «Usar el clip» desmarcado. La escena se queda en sus capas.
- **Con aberturas vivas**, el clip lleva la MISMA máscara que la pared: por la puerta y las ventanas se sigue viendo la zona de destino en vivo, no lo que la foto tenía detrás.
- Si ninguna fuente se puede reproducir, el vídeo se retira y la zona se queda en sus capas.
- Al cambiar de zona, el clip desaparece al instante.

**Contrato.** Global `clips` (por defecto `true`). Por escena: `clip` y `clipAlt` (medios, como la foto) y `useClip:false`, que lo desactiva sin borrarlo. Modelo: `clipFor(s, x, {reduced, saveData})` y `CLIP_DEPTH`. `state().clip` = `{enabled, has, src, sources, state, playing, time, transform}`; `state().motion.settled` = 0…1.

**Studio.** En cada zona, «Clip en reposo»: subir o Media Library (`video/mp4`, `video/webm`), quitar, y «Usar el clip». Al subir otra foto, el clip se desactiva con aviso, porque ya no empieza en ella.

### Los clips (DEMO)
- **Modelo:** Seedance 2.5 (`seedance_2_5`), elegido por el usuario: 35 créditos por clip, 720p, 5 s, sin audio. Foto de la zona como imagen de inicio y de final y cámara fija pedida en el prompt. 7 clips: fachada, sala, cocina y terraza de LÚMINA y barra, cocina y terraza de MAREA. **7 × 35 = 245 créditos**, sin repeticiones.
- **Registro.** Seedance re-encuadra un poco la imagen de inicio: el primer fotograma frente a la foto daba de 31 a 51/255 de diferencia media. Se mide la escala y el desplazamiento con correlación de fase y descenso por coordenadas (`scripts/immersive-visit/clip-reg.py`, sólo numpy; en las 7: sx 0,992, sy 0,962, tx −11, ty −24 px). Después se deshace: el vídeo, a la escala que pone la foto en 1280×714, sobre la propia foto, que rellena las franjas que quedaban fuera (`clip-encode.py`). El primer fotograma pasa a 6,5–10,1/255.
- **Bucle sin salto.** Los últimos 0,5 s se funden con los primeros, y el bucle empieza en el fotograma más parecido a la foto. Salto al volver a empezar: 0,22–1,31/255, del orden del salto entre fotogramas seguidos (máximo 0,8–1,6).
- **Peso.** WebM 168–373 KB; MP4 322–545 KB, sólo si el navegador no reproduce WebM. Se paga sólo al quedarse quieto en una zona.
- `PROVENANCE.json`: job, prompt, ajustes, registro, bucle, codificación y sha256 de cada clip.

### La cocina de LÚMINA
- Antes estaba «sin medios», fuera del recorrido. Ahora es la tercera zona: fachada → sala → cocina → terraza.
- **Foto:** Nano Banana 2.1 con la sala como referencia de estilo (2 créditos). El pase en primer término con un plato, dos cocineros y, por el arco, la sala.
- **Planos:** Nano Banana 3 con el método híbrido (`hybrid.py`): `cocina-fondo` (la cocina vacía), `cocina-sujeto` (los cocineros, profundidad 0,5) y `cocina-primer` (el pase y el plato). 3 × 0,75 = 2,25 créditos. En reposo frente a la foto: 2,98/255 de diferencia media y 0,33 % de píxeles muy distintos.
- Scripts: `cocina-gen.sh`, `cocina-capas.sh` (con `gen.sh`).
- **Sin aberturas propias todavía:** por el arco se ve la sala de la propia foto.

### Verificación (11/12/2026, rama `feature/visita-respira`)
- `tests/class43-immersive-visit-e2e.mjs`: **117/117 con red y 117/117 con recursos locales**, en serie.
- Las 7 comprobaciones que suponían tres zonas en LÚMINA ahora buscan la terraza por su id y el final del recorrido, sin posiciones fijas.
- El bloque 11 (corte O) comprueba:
  - modelo (`clipFor` con cada exclusión) y configuración: 7 clips con WebM y MP4, en disco y < 700 KB;
  - carga perezosa: al entrar, ni WebM ni MP4;
  - en reposo se reproduce y avanza, sólo se pide el WebM, y los planos están asentados (≥ 0,985) con la misma transformación que el clip;
  - **el clip casa con lo que tapa: 6,08/255 de diferencia media** (la luz que se mueve);
  - el puntero lo quita y devuelve el paralaje; quieto, vuelve;
  - fuera de la vista se pausa y al volver sigue;
  - al cambiar de zona desaparece al instante;
  - en la fachada copia la máscara de la pared y se siguen viendo las vistas a través;
  - «Usar el clip» desmarcado: sin clip;
  - movimiento reducido y `Save-Data`: ni se reproduce ni se pide;
  - Studio: control en las 4 zonas, una foto nueva lo desactiva y «Usar el clip» escribe en el Project State.
- **Observado en móvil** (iPhone 13 emulado): el clip arranca a los ~4,6 s y un toque sin arrastrar no lo quita.
- **Observado:** en móvil, el borde superior del arco de la sala muestra una línea oscura y algo dentada **con y sin clip** (capturas comparadas). Viene de la máscara de huecos del corte M2, no del clip. **Corregido en `204b134`** (ver «El arco de la sala»).

### Día y noche
- **Lo observado:** la foto de la sala ya enseña por su arco cielo azul de noche y guirnaldas encendidas, pero al abrir el hueco se veía en vivo la terraza al atardecer (cielo rosa). El texto de la sala decía «al caer la tarde».
- **Decisión del usuario (11/12/2026):** terraza de noche con Nano Banana, con su clip de atardecer desactivado hasta que apruebe uno nuevo.
- **Medios (DEMO, 4,25 créditos; saldo 856 → 851,75):**
  - `terraza-noche.webp`: Nano Banana 2.1 (2 créditos) con la foto de atardecer como referencia: mismo encuadre, noche tras la hora azul (`noche-gen.sh`).
  - Planos con Nano Banana 3 y el método híbrido (3 × 0,75): `terraza-noche-fondo`, `-medio` y `-primer` (`noche-capas.sh` + `hybrid.py`). El compuesto, frente a la foto: 2,55/255 de diferencia media y 0,01 % de píxeles muy distintos. En la página, en reposo: 1,42/255.
- **Contrato (aditivo):**
  - Por escena: `hour` (`dia`, `tarde` o `noche`) y `variants:[{hour,photo,layers,clip,clipAlt,text,focus,openingMask,…}]`.
  - Global: `hour` (vacío = cada zona a su hora). Si la zona tiene una variante a esa hora, sus campos sustituyen a los propios; si no la tiene, se queda en la suya.
  - El clip y los planos son de su foto: una variante con foto propia no los hereda.
  - Modelo: `atHour(x,hour)`, `HOURS` y `HOUR_LABELS`. `normalize` devuelve `hour` y `hours` (las horas que existen), y cada escena, su `hour` y sus `hours`. `state().hour`.
  - Se resuelve en `sceneOf`: motor, aberturas y precarga trabajan ya sobre la escena a su hora.
- **Configuración LÚMINA:** sala y terraza, `hour:'noche'`. La terraza de atardecer, con su clip, pasa a la variante `tarde`. La terraza de noche no tiene clip. Textos: la sala, «…por los arcos, la terraza bajo las guirnaldas»; la terraza, «Mesas sobre el mar, bajo las guirnaldas y las luces del pueblo». La variante conserva el texto de tarde.
- **Studio:** «Hora de la visita», con «Cada zona a su hora» y sólo las horas que alguna zona tiene.
- **Pruebas (bloque 12 y Studio):** modelo por hora; una variante con foto no hereda planos ni clip; por las aberturas de la sala se cargan los planos de noche; en la página, el arco de la sala enseña la terraza de noche y, «al atardecer», la de tarde; el selector del Studio escribe. La comprobación de los 7 clips cuenta el de la terraza en su variante de tarde y exige que la de noche no tenga clip.
- **Pendiente con aprobación:** un clip nocturno de la terraza (Seedance 2.5, 35 créditos).

### El arco de la sala (borde de la máscara)
- **Causa (observada):** `huecos.py` traza el arco central como curva geométrica y quita el hierro con `bars`. En la clave sólo quedaban opacas las filas casi enteras del marco: una franja plana con los extremos en escalón. Además el arco real no está centrado en el geométrico: su borde interior va de 1,6 px dentro de la curva en la clave a ~20 px en el arranque izquierdo, y a la izquierda la máscara abría 6 px de piedra fuera del montante (columnas 777–782; el montante ocupa 783–790).
- **Arreglo:** `scripts/immersive-visit/huecos-arco.py <assets>` busca el borde interior del marco de hierro de la foto rayo a rayo en la curva (30°–150°) y por filas en los montantes, desde fuera hacia dentro, con el ancho del montante acotado a 9 px para no tragarse sillas ni macetas oscuras. Mediana y media móviles, polígono supermuestreado ×4 y desenfoque de 0,6 px. **Sólo cierra hueco**, nunca lo abre: `min(hueco M2, dentro del borde)`. Afecta sólo al rectángulo del arco central.
- **Resultado:** el marco de hierro queda continuo a lo largo de todo el arco, como ya lo estaban sus montantes. Hueco total de la máscara: 12,90 % → 12,51 %. Las rejas laterales no cambian.
- **Verificado:** `class43` 117/117 con red y con recursos locales; captura móvil `m-02-sala` comparada antes/después en la clave del arco.

### Observado frente a inferido (O)
- **Inferido:** el fundido de 0,7 s tapa la diferencia restante entre clip y capas (compresión y la luz que ya se mueve). Con GPU no se ha medido la fluidez del vídeo sobre las capas; en Chromium headless sin GPU se reproduce sin errores.
- **Día y noche:** desde la sala (luces de noche) se veía por el arco la terraza al atardecer. **Resuelto** (ver «Día y noche»).

## Observado frente a inferido

| | |
|---|---|
| **Observado** (referencia Santorini, grabación de 31,87 s, sección 9) | Hacia 0:04 las contraventanas cambian la escena. Entre 0:08 y 0:12, el giro deja ver los planos y un texto intermedio. Entre 0:14 y 0:22 aparecen la terraza y la mesa. Los planos se ven separados durante el movimiento. |
| **Inferido** (el shader, el relleno y el rendimiento del original sólo constan en la descripción del autor) | Planos registrados a la foto, con desplazamiento por profundidad y una máscara de paso entre escenas. Aquí se hace con transformaciones DOM (`translate3d` y `scale`) y `clip-path`, sin WebGL. Así no hay variante «WebGL indisponible»: la escena se ve siempre. |

## Reutilización

- **Registro de Anchor Scenes (Class 9)**: el mismo principio de registro. Las capas comparten encuadre: `object-fit: cover` con el mismo `object-position`, que es el punto de interés de la zona. En reposo componen la foto original.
- **Separación de planos de Depth Carousel (Class 8)**: profundidad por plano y sobreescalado para que no asomen bordes.
- Patrón de módulo de las Class 38 a 42:
  - modelo puro (UMD), motor y panel del Studio;
  - `refresh` con firma y `passToken`;
  - `IntersectionObserver` a 700 px;
  - carga progresiva en `class4-runtime-guard.js`;
  - medios por `RestaurantMedia.url(ref)`.
- **Studio**: `RestaurantStudioConfig.set`, Media Library compartida (`project/immersive-visit/<marca>/…`), `RestaurantMediaPicker` y `RestaurantStudioShell.close()`.
- **Reserva**: `.reserve-open` y Reservas (Class 41).
- **Lo nuevo**: el paso por el portal (WAAPI y `clip-path`), el índice de zonas, el contrato de escena y el modelo de movimiento por profundidad (`layerMotion`).

## Datos (`modules.immersiveVisit`)

```js
{
  enabled:false,              // apagado por defecto
  demoMedia:true,             // aviso «Imágenes de demostración»
  mode:'guided',              // 'guided' | 'free'
  start:'fachada',            // id de la zona inicial (si no existe, la primera)
  intensity:.6,               // fuerza del movimiento 0–1
  eyebrow,title,lead,labels,  // textos (por defecto, los del modelo)
  scenes:[{
    id:'fachada',             // estable
    zone:'fachada',           // fachada|entrada|barra|cocina|sala|privado|terraza|jardin|otra
    name,kicker,text,
    photo:{src}|{ref},        // la foto original
    layers:[{role:'fondo'|'medio'|'sujeto'|'primer',media:{src}|{ref},depth:0–1}],
    useLayers:true,           // el paquete manda cuando tiene 2 planos o más
    focus:{x,y},              // punto de interés (fracciones de la foto)
    intensity:null,           // propia de la zona (vacío = la general)
    portal:{x,y,w,h},         // hueco de paso a la zona siguiente (fracciones)
    cta:{action:'next'|'reserve'|'section'|'url'|'none',label,href},
    link:{label,href},        // enlace secundario
    enabled:true
  }]
}
```

- Como mucho 12 zonas y 4 capas por zona.
- Los ids repetidos se renombran.
- Los enlaces se sanean: sólo `https://`, `#id`, `/ruta`, `mailto:` o `tel:`.
- Generales del corte M: `drift:true` (cámara viva) y `depthOfField:true` (desenfoque de los planos lejanos). Ambos se pueden poner a `false`.
- **LÚMINA** (`class4-config.js`): fachada (3 capas, portal en la puerta) → sala (3 capas, portal en el arco) → terraza (3 capas). La cocina está declarada sin foto, así que se omite.
- **MAREA** (`presets/MAREA-MENU-WALL.json`): otro recorrido, libre. Barra (3 capas, portal a la cocina por la puerta del fondo) → la brasa (3 capas, portal a la terraza por la ventana del puerto) → la terraza del puerto (3 capas). Tiene sus propios textos y su propia reserva.

## Studio («Visita 2.5D»)

**Ajustes generales:**
- publicar;
- antetítulo, titular y entradilla;
- recorrido guiado o libre;
- zona inicial (sólo las zonas del recorrido);
- fuerza del movimiento;
- «Cámara viva» (deriva sin puntero) y «Profundidad de campo» (corte M);
- aviso de demostración.

**Por zona:**
- zona, nombre, antetítulo y texto;
- punto de interés y fuerza propia;
- botón: acción, texto y destino;
- enlace secundario;
- foto original: subir o elegir en la Media Library. Si la zona tiene paquete de capas, una foto nueva la deja en foto fija, porque las capas se hicieron sobre la foto anterior. El panel lo avisa y las capas se reactivan en «Avanzado»;
- herramientas: «Ver en la visita ↗», «En el recorrido», ↑ / ↓ y Quitar;
- «Añadir zona».

**Avanzado, por zona:**
- usar el paquete de capas;
- las cuatro capas, cada una con su profundidad;
- el portal (centro y tamaño).

Cada tarjeta dice si la zona va en capas, con foto fija o «sin foto: no se muestra». Las fotos de demostración llevan «DEMO». Al volver a pintar el panel (subir una foto, cambiar un campo), las tarjetas abiertas siguen abiertas.

## Medios (DEMO)

Detalle completo (prompt, modelo, job, semilla, URL, sha256 y créditos) en `assets/immersive-visit/PROVENANCE.json`.

| Archivo | Marca | Origen | Peso |
|---|---|---|---|
| `fachada.webp` | LÚMINA | Nano Banana 2.1, semilla 4301 | 208 KB |
| `sala.webp` | LÚMINA | semilla 4302 | 184 KB |
| `terraza.webp` | LÚMINA | semilla 4303 (foto de respaldo) | 104 KB |
| `terraza-fondo.webp` | LÚMINA | edición de la terraza: sólo cielo y mar (semilla 4311) | 51 KB |
| `terraza-medio.webp` | LÚMINA | edición de la terraza: cielo y mar en croma, mesa quitada (semilla 4312); croma recortado en local | 133 KB |
| `terraza-mesa.webp` | LÚMINA | **recorte local** de la foto original (mate construido a mano) | 59 KB |
| `marea-barra.webp` | MAREA | semilla 4321 | 252 KB |
| `marea-cocina.webp` | MAREA | semilla 4322 | 173 KB |
| `marea-terraza.webp` | MAREA | semilla 4323 | 198 KB |

- Todo en 1920×1072. Las originales se generaron en 16:9 a 2k (2752×1536).
- La edición «sólo la mesa» (semilla 4313) salió **inutilizable**: conservó el cielo y otras mesas y quedó desplazada. Se descartó y la mesa se recortó de la foto original.
- **Créditos:** 18 en total. LÚMINA, 12: 3 escenas más 3 ediciones de capa, una descartada. MAREA, 6.

**Paquetes de capas del corte M (Nano Banana 3, `nano_banana_3`, 2k, 0,75 créditos cada generación):**

| Escena | Archivos (`assets/immersive-visit/`) | Peso de los 3 planos | Reposo frente a la foto |
|---|---|---|---|
| LÚMINA · fachada | `fachada-{fondo,medio,primer}.webp` (olivo en el medio) | 475 KB | 8,9/255: la **buganvilla** del primer plano es un elemento **añadido** |
| LÚMINA · sala | `sala-{fondo,medio,primer}.webp` | 424 KB | 1,9/255 |
| LÚMINA · terraza | `terraza-nb3-{fondo,medio,primer}.webp` | 291 KB | 1,8/255 |
| MAREA · barra | `marea-barra-{fondo,medio,primer}.webp` | 455 KB | 2,4/255 |
| MAREA · cocina | `marea-cocina-{fondo,medio,primer}.webp` | 331 KB | 2,0/255 |
| MAREA · terraza | `marea-terraza-{fondo,medio,primer}.webp` | 374 KB | 2,2/255 |

- Las capas anteriores de la terraza (`terraza-fondo`, `terraza-medio`, `terraza-mesa`) se conservan en el repositorio y quedan marcadas como sustituidas en `PROVENANCE.json`.
- **Créditos del corte M: 16,5.** 18 planos y 4 descartes, 22 generaciones en total. Descartes: el primer plano lejano de la sala, dos versiones de su plano medio y el plano lejano v1 de la barra. Acumulado de la clase: 34,5.

## Verificación

Prueba: `tests/class43-immersive-visit-e2e.mjs`, 72 controles (54 antes del corte M). Informes en `report.json` (red) y `report-local.json`.

| Modo | Resultado |
|---|---|
| Con red | **72/72** |
| Recursos locales | **72/72** |

**Añadido en el corte M:**
- **Modelo:**
  - el avance de cámara hace crecer el primer plano mucho más que el fondo;
  - la deriva cambia con el tiempo y no pasa de ±1;
  - el desenfoque va sólo en los planos lejanos y crece al avanzar;
  - el portal tiene dos tiempos;
  - en 4:5 una puerta fuera del encuadre pide desplazar la cámara, y en 16:9 nada cambia;
  - deriva y desenfoque vienen activos por defecto y se pueden apagar.
- **Escritorio:**
  - desenfoque en el fondo y no en el primer plano;
  - deriva sin puntero, y con la deriva apagada la escena vuelve al centro y el bucle se para;
  - el avance de cámara con el scroll;
  - el bucle parado fuera de la vista;
  - el velo del portal.
- **Móvil, con MAREA:**
  - deriva sin puntero;
  - la puerta de la barra fuera del encuadre: la cámara se desplaza hasta ella y la cruza.
- **Movimiento reducido:** sin deriva, sin bucle y sin desenfoque.
- **Studio:**
  - las etiquetas de cada zona coinciden con el modelo;
  - hay interruptores de cámara viva y profundidad de campo, y el segundo llega al motor;
  - una foto propia nueva deja la zona en foto fija.
- **MAREA**: la barra y la brasa van en capas.

Qué comprueba:
- **Modelo**: recorrido, capas, ids, enlaces, portal y paralaje.
- **Apagado**: ni archivos ni fotos.
- **Escritorio**:
  - posición de la sección;
  - carga por fases: nada lejos, sólo la portada al acercarse, y al entrar la zona actual más la siguiente;
  - tarjeta e índice;
  - el leve movimiento de la foto fija;
  - **el portal** (la sala aparece recortada al hueco de la puerta);
  - terraza en capas: el primer plano se mueve más que el intermedio y éste más que el fondo, y ningún plano deja ver el borde;
  - anterior y siguiente, teclado, Escape;
  - «Reservar» y «Reservar en la terraza» abren la reserva;
  - sin desbordes.
- **Capa rota** → foto original.
- **Móvil**: escena 4:5 con la tarjeta debajo, la escena nueva a la vista tras «Siguiente», botones de al menos 40 px.
- **Movimiento reducido**: sin animaciones ni desplazamientos.
- **Reposo frente a la foto original** (terraza): diferencia media **1,28/255** y 0,08 % de píxeles muy distintos (antes del corte M, 3,7/255 y 0,7 %). La silla de detrás de la mesa ya va en el primer plano.
- **Peso y fluidez** (`report.json` → `metrics`; Chromium sin GPU en el contenedor):

  Corte M, con red y con recursos locales:

  | | Portada (foto de la fachada) | Escena en capas (terraza) |
  |---|---|---|
  | Peso | 208 KB | 291 KB (3 capas NB3; la foto de respaldo, 104 KB, no se descarga) |
  | Fotograma, mediana | 16,7 ms | 16,7 ms |
  | Fotograma, p95 | 33,3–33,4 ms | 16,8–33,4 ms |
  | Fotogramas de más de 50 ms | 0 | 0 con red, 2 en local |

  Desde el corte M, la primera zona (la fachada) también va en capas. Al entrar se descargan sus 3 planos y los de la siguiente. En LÚMINA son unos 1,1 MB con la foto de portada, frente a unos 390 KB antes.

  Hay que repetir la medida en un móvil real.
- **Studio**:
  - pestaña única y etiquetas de cada zona;
  - publicar, titular y nombre de zona;
  - foto subida a la Media Library;
  - «Zona inicial» sin la cocina;
  - «Ver en la visita» abre esa zona con la foto subida;
  - **Preview real** (iframe hijo);
  - recarga tras «Guardado»;
  - **MAREA**: su recorrido libre, el foco en el índice, la barra → la cocina por la puerta y nada de LÚMINA;
  - al cambiar de marca con la visita abierta, vuelve a la portada;
  - LÚMINA reimportada intacta;
  - sin errores de JS.

**Vídeo**: `tests/video/immersive-visit-desktop.mp4` (20,8 s) y `immersive-visit-mobile.mp4` (11,5 s), generados con `tests/record-immersive-visit-video.mjs`.

```bash
node tests/class43-immersive-visit-e2e.mjs
```

```bash
node --import ./tests/support/local-resources.mjs tests/class43-immersive-visit-e2e.mjs
```

```bash
node tests/record-immersive-visit-video.mjs
```

**Cómo probarlo en la Preview:**
1. Abre Studio → «Visita 2.5D» → «Publicar».
2. Baja hasta la sección antes de «Visita» y pulsa «Explorar el restaurante».
3. Por la puerta y las ventanas de la fachada se ve la sala; «Entrar» (o pulsar un hueco) cruza en un solo plano; desde la sala, por el arco, la terraza, que se mueve en capas con el puntero.
4. En «Avanzado» de cada zona, el editor de aberturas; arriba, el interruptor «Aberturas vivas» (apagado = portal clásico).
5. Para MAREA, importa `presets/MAREA-MENU-WALL.json`.

## Límites y pendiente

- **Medios de demostración.** Falta validar con las fotos reales de un local: la ficha de medios va en la sección 6.2.
- **Silla de la terraza.** Resuelta en el corte M: la silla va en el primer plano del paquete de Nano Banana 3.
- **Buganvilla de la fachada (decisión visual pendiente).** Es un elemento que no está en la foto aprobada: lo añadió Nano Banana 3 como marco de primer término, siguiendo la skill. Da profundidad, pero en reposo la escena ya no es la foto, y la portada sigue mostrando la foto sin ella. Se quita en el Studio, en «Avanzado» → «Primer plano» → Quitar.
- **Peso.** Con todas las escenas en capas, entrar cuesta más (ver «Peso y fluidez»). Si hiciera falta, se puede bajar la calidad WebP del fondo o cargar los planos de la zona siguiente sólo al acercarse a «Siguiente».
- **Modelo.** Regla del documento de estado (sección 6.2, 11/12/2026): Nano Banana o Nano Banana 2 para nuevas generaciones; Nano Banana 2.1 es la actualización de la familia 2 y se usa con su nombre e ID exactos. Las fotos de esta clase son `nano_banana_2_1`. Los paquetes de capas del corte M son `nano_banana_3`, por indicación expresa del usuario (11/12/2026), porque devuelve alfa nativo. Así consta en `PROVENANCE.json`.
- **Ampliación** (sección 9): la cocina de LÚMINA y un clip por zona, hechos en el corte O. Faltan las variantes de día y noche (corte O, en curso), el enlace a Bodega o Bebidas y el audio opcional iniciado por el visitante.
- **Three.js.** No se ha comparado: con tres planos, las transformaciones DOM bastan. Si una escena necesita oclusión real o perspectiva de varias capas, se evaluará.
