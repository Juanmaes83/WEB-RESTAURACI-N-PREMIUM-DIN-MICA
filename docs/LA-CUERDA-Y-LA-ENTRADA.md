# La Entrada y La Cuerda de la Casa · lote B, dormido

**28/12/2026.** Orden de Juan: «debes de continuar el trabajo» y, sobre los materiales en 3D, «tenemos Blender instalado… adelante». Construido y probado; **dormido**. OK visual de Juan: sí (28/12). No se fusiona sin la auditoría de Muse.

> **Estado a 28/12, tarde.** Las correcciones de Juan están construidas y probadas (sección siguiente). Lo de abajo cuenta la primera versión y los pasos intermedios; si algo se contradice, manda esta parte. **Falta: OK visual nuevo de Juan y auditoría de Muse.**

## Las correcciones de Juan, terminadas

### La entrada
- **Se rasga de verdad.** Al tirar del resguardo a lo largo del troquel, los puentes de papel ceden uno a uno y asoma la fibra. Soltar antes de la mitad lo devuelve a su sitio. Pasada la mitad, espera al servidor a medio rasgar: si dice que sí, cae, rebota y se queda en la mesa; si dice que no, vuelve y se explica. También vale un toque, el botón o Intro.
- **Seis papeles que se notan**, con relieve y fibras propias y luz rasante (rehechos el 28/12: Juan no apreciaba las texturas): algodón, kraft, cartulina negra, lino, verjurado y pergamino. Tres troqueles (agujeros, rayas, sierra) y tres letras (cartel, clásica, a mano).
- **Todo se lee.** Cada papel lleva apuntada su luminancia medida y las pruebas exigen 4,5 a 1 en todas las tintas. Si el local usa su color de marca, se oscurece o aclara lo justo para llegar.
- **Se personaliza en Studio → Reservas → «La entrada de tus reservas»**, con la entrada de verdad al lado: papel, troquel, letra, foto o color en el nombre, color de los títulos, logotipo, línea de arriba, mensaje y qué datos se ven. Guarda `modules.entrada`: se deshace, se guarda y se publica con lo demás.
- **`reservar.html` usa ese mismo aspecto.** Sale de lo último publicado, por la candidata `restaurant_ticket.sql`. El servidor solo deja pasar campos conocidos y cortos. El logotipo subido todavía no llega a esa página: sale el nombre.

### La cuerda
- **La foto cae con su peso:** gira, choca, bota y se acuesta. Con dos pinzas, primero queda colgando de una, como un péndulo. «Volver a colgar» ya no tapa la foto.
- **Se agarra y se tira:** la foto agarrada va por delante, las demás se quedan atrás, y al soltar la cuerda sigue sola un poco.
- **Foto, vídeo y nota.** En el ensayo hay de los tres, y dos fotos con dos pinzas. El vídeo va sin sonido, con póster y parado fuera de la vista.
- **Si el local no tiene recuerdos**, el Studio enseña un ejemplo marcado como tal, con «Imagen orientativa». En la web del local no sale nunca: allí solo hay recuerdos suyos.

### Idiomas
Todo en español e inglés con `dos-idiomas.js`: la entrada, la cuerda, el panel, la página de ensayo y `reservar.html` entera (selector ES/EN o `?lang=en`; cambiar de idioma no borra lo escrito).

### Pruebas de esta entrega
| Qué | Resultado |
|---|---|
| `tests/entrada-cuerda-e2e.mjs`, Chromium | datos 12, entrada 19, cuerda 19, reservar 7, web 5, Studio 6 |
| Lo mismo, motor de Safari en Windows | datos 12, entrada 19, cuerda 19 |
| `tests/m17-reserva-publica-pg.mjs` (base de datos en memoria) | 14 de 14, con el aspecto publicado y lo que no debe pasar |
| `tests/m17-reserva-publica-ui.mjs` | 6 de 6 |

Revisado a ojo en fotos y vídeo, ordenador y móvil. Los vídeos no se suben a Git.

**Sin probar:** iPhone y Android de verdad; la candidata SQL en un Supabase real (no se ha aplicado en ninguno); el logotipo del local en `reservar.html`.

## La Entrada: tu reserva, impresa como una entrada
Al reservar, el cliente recibe una entrada de papel con el nombre del local, el día, la hora, las personas y la referencia. La foto de la sala se mete dentro de las letras de su nombre.

- **Dónde sale:** en el diálogo de reservas de la web (CLASS 41) y en `reservar.html`, bajo el estado de la reserva.
- **Dice la verdad.** El sello pone «Confirmada» solo si lo está. Una petición pone «Sin confirmar» y avisa de que todavía no es una reserva. Una demo pone «Prueba». Cancelada, no presentada o terminada: no hay entrada.
- **La foto.** Si el local subió la suya, se usa. Si no, sale una de la plataforma con el aviso «Imagen orientativa: no es una foto del local».
- **El día de la cena** el cliente puede cortar el resguardo. Es un gesto suyo: el restaurante no recibe ningún aviso y la página lo dice.
- **«Es un cumpleaños»** lanza confeti de papel. Tampoco se envía a nadie y también lo dice.
- **Calendario.** El archivo `.ics` se crea en el dispositivo. La hora es la del restaurante, también con el cambio de hora. Sin confirmar, el evento queda como provisional.
- **Sin QR.** No hay nada que escanear todavía, así que no se pinta uno que no funcione.

## La Cuerda de la Casa: los recuerdos, colgados
Los recuerdos que el local ya tiene (CLASS 23) cuelgan con pinzas de una cuerda de yute que recorre la pared. La cuerda cede con el peso y las fotos se mecen al desplazarla.

- **Dónde se activa:** Studio, pestaña de Recuerdos, casilla «La Cuerda de la Casa». Guarda `modules.memories.rope`. La presentación elegida no se pierde: al quitar la casilla, vuelve.
- **Mismos datos y mismas reglas:** no añade recuerdos, no enseña los ocultos y al tocar una foto se abre el recuerdo de siempre.
- **Un recuerdo sin foto** cuelga como una nota escrita a mano.
- **Movimiento:** desplazamiento normal del navegador, ratón, dedo, flechas y teclado. Fuera de pantalla se para. Con «reducir movimiento» se ve igual, quieta.

## De dónde sale cada cosa
| Pieza | Origen |
|---|---|
| La cuerda con fotos | Idea propia de Juan, de otra web suya. Rehecha aquí desde cero y sin three.js |
| La foto dentro del nombre y el resguardo que se corta | Vistos en una pieza sin licencia. Se entendió la mecánica y se rehízo. **No se copió código ni imágenes** |
| Cuerda, pinza, clavo, papeles y pared | Propios: 3D con Blender, y relieve calculado en los papeles y la pared. Sin IA. Ver [procedencia](../assets/biblioteca/entrada-cuerda/PROVENANCE.md) |
| Fotos del ensayo | Biblioteca de la plataforma |

## Cómo se enciende
`ENTRADA_CUERDA_TEST=1` en la Preview de su rama. El servidor responde a `entrada-status`; en Producción contesta siempre que no, aunque la variable exista. Apagada o sin servidor, la web, el Studio y `reservar.html` son los de siempre y no descargan nada de esto. En localhost solo pregunta la página de ensayo, `entrada-cuerda.html` (`noindex`, datos inventados).

## Archivos
| Archivo | Para qué |
|---|---|
| `la-entrada.js`, `la-entrada.css` | La entrada, su calendario y sus estados |
| `la-cuerda.js`, `la-cuerda.css` | La cuerda, su física y las fotos |
| `la-entrada-studio.js` | El panel del local para personalizar la entrada |
| `entrada-cuerda-web.js` | Enganches con reservas, recuerdos y Studio |
| `entrada-cuerda.html` | Página de ensayo |
| `class4-runtime-guard.js`, `class23-memories-engine.js`, `reservar.mjs`, `server/commerce-http.mjs` | Cambios mínimos, todos sumados |
| `tools/texturas-relieve.py`, `tools/cuerda-pinza-papel.blender.py`, `tools/papeles-entrada.blender.py`, `tools/papel-repetible.py` | Rehacer los materiales |

## Pruebas
`node --import ./tests/support/local-resources.mjs tests/entrada-cuerda-e2e.mjs [datos|entrada|cuerda|reservar|web|studio]`, con `MOTOR=webkit` para el motor de Safari. En GitHub, `.github/workflows/entrada-cuerda.yml`.

Se metieron fallos a propósito para comprobar que las pruebas los ven: pendiente que dice «Confirmada», encendida en Producción, entrada que se queda tras cancelar, foto que se abre al arrastrar, bucle que no para y descarga estando dormida. Los seis se detectan. Al cancelar y al arrastrar hay dos protecciones; la prueba falla cuando faltan las dos.

**Preview real, 28/12:** página de ensayo en Chromium y en el motor de Safari, a tamaño de ordenador y de móvil; una reserva de demostración en la web, con su entrada marcada «Prueba»; y la casilla en el Studio. Sin errores de página y sin desbordes.

**Motor de Safari en Linux, 28/12:** el navegador de pruebas se cierra solo cuando un lienzo se redibuja en cada fotograma. Medido en 14 pasadas por variante: 4 caídas tal cual, 7 sin leer el lienzo, 0 sin redibujar y 0 sin movimiento. El corte salta dentro de `libWPEWebKit`, no por falta de memoria. Dos cambios: la cuerda solo se redibuja si se ha movido lo bastante para verse, y el control de Safari corre en un Mac, más parecido al Safari real. Después del cambio: 0 caídas en 40 pasadas en Linux y 3 de 3 en verde en Mac.

## Sin probar todavía
- iPhone, Android y Safari de verdad. El motor de Safari se prueba en Windows y solo en la página de ensayo.
- Importar el `.ics` en Google Calendar, Apple y Outlook. Se comprueba su formato, no la importación.
- Una reserva real de un restaurante real.

## 28/12 · Segunda revisión de la cuerda en #372

- El lienzo pertenece al muro. Cada anclaje se calcula con la posición de la foto menos el desplazamiento horizontal. La carga se reparte entre los dos nudos vecinos. Al soltar la última pinza desaparece el peso y queda la tarjeta en el suelo. Tocar la tarjeta o pulsar Intro la devuelve. Soltar no modifica el proyecto.
- En el editor de recuerdos con la cuerda activa, elegir una o dos pinzas. El campo opcional `pegs` vale 2 para dos pinzas. La portada es el primer medio del recuerdo. Cuando es vídeo se usa la imagen adjunta como póster si existe. El vídeo se pausa fuera de vista y respeta el movimiento reducido.
- Para revisar en la página de ensayo, mover la galería y observar la textura de la pared. Soltar una pinza, recuperar la tarjeta y abrirla de nuevo. En Studio repetir con dos pinzas. Comprobar el orden del foco con Tab.
- Pendiente de afinar el agarre y la inercia, asegurar póster para vídeos sin foto, comprobar vídeo en dispositivos, completar textos y marca del módulo y repetir revisión de Juan y Muse. Sigue pendiente el corte con confirmación de servidor. La consulta pública actual solo permite obtener huecos, crear y consultar. El cambio de estado exige validar la disponibilidad y la clave en servidor.

Chromium local, 52/52 en `node --import ./tests/support/local-resources.mjs tests/entrada-cuerda-e2e.mjs`. En este entorno se usó el Chromium del sistema y la ruta de Playwright para resolver exclusivamente ec.test al servidor local de la prueba. Con red la primera ejecución se detuvo al entrar en reservar.html por el dominio de ensayo. No consta un pase completo con red ni en WebKit de esta revisión.

## 28/12 · Ensayo de los dos cortes

En entrada-cuerda.html elegir «Prueba · asistencia» o «Prueba · reserva». Tocar el resguardo, arrastrar a lo largo del troquel o pulsar el botón con Intro. En la primera opción el sello de prueba dice «Vendrás». En la segunda dice «Confirmada». Solo se actualiza al recibir la respuesta simulada correspondiente a la referencia y el estado esperados. Con ?fallo=1 el papel vuelve y se permite reintentar. Con ?lang=en se prueban los nuevos controles en inglés. El resto de la página todavía está en español.

Los casos se limitan a datos ficticios pendientes. No escriben en la base ni confirman mesas. La reserva ordinaria conserva el gesto de recuerdo. Pendientes configuración por local, autorización del servidor, persistencia, texturas, traducción integral y revisión visual. No promover a producción.

Prueba reproducible con node tests/entrada-cuerda-e2e.mjs entrada y con node --import ./tests/support/local-resources.mjs tests/entrada-cuerda-e2e.mjs entrada. Grabación revisada en Chromium a 390×844 y 1140×840 con datos ficticios. El salto al recuperar la foto era del centrado automático de la prueba. Se verificó scrollY estable con pulsación por coordenadas. MP4 fuera de Git.
Resultado del bloque entrada en Chromium de sistema mediante Playwright. 14/14 con red y 14/14 con recursos locales.

## Relevo 28/12 · corte con persistencia en ensayo
El local elige asistencia (por defecto, la mesa sigue pendiente) o reserva completa. Studio guarda el modo. La acción reservaTicket exige los dos interruptores ENTRADA_CUERDA_TEST y RESERVAS_PUBLICAS_TEST. El servidor comprueba el modo en la base y bloquea la fila. Si cambia el modo, rechaza la petición obsoleta. El acuse se guarda por solicitud para evitar duplicados.
Candidato supabase/candidates/restaurant_ticket.sql después de restaurant_reservations_public.sql. Solo probado en PGlite. No aplicado a Supabase. Pruebas locales con datos ficticios, 14/14 en tests/m17-reserva-publica-pg.mjs y 6/6 en tests/entrada-cuerda-e2e.mjs reservar en cada modo, con servidor simulado. Falta integrar cliente y base en un entorno aislado, revisar permisos, probar concurrencia, completar inglés y marca, Muse y Juan.

**28/12, corrección con teclado:** en Safari, si la cuerda venía moviéndose, la foto con el foco podía quedar cortada. Ahora siempre queda entera a la vista. La prueba del vaivén mide el punto más alto y no un instante.

**28/12, equipos lentos:** el reloj de la cuerda se frenaba cuando el equipo dibujaba pocas veces por segundo, y con más de 120 ms por dibujo casi se paraba. Ahora cuenta el tiempo real en pasos cortos. Hay una prueba a tres dibujos por segundo.
