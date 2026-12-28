# La Entrada y La Cuerda de la Casa · lote B, dormido

**28/12/2026.** Orden de Juan: «debes de continuar el trabajo» y, sobre los materiales en 3D, «tenemos Blender instalado… adelante». Construido y probado; **dormido**. OK visual de Juan: sí (28/12). No se fusiona sin la auditoría de Muse.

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
| Cuerda, pinza, clavo, papel y pared | Propios, hechos en 3D con Blender. Sin IA. Ver [procedencia](../assets/biblioteca/entrada-cuerda/PROVENANCE.md) |
| Fotos del ensayo | Biblioteca de la plataforma |

## Cómo se enciende
`ENTRADA_CUERDA_TEST=1` en la Preview de su rama. El servidor responde a `entrada-status`; en Producción contesta siempre que no, aunque la variable exista. Apagada o sin servidor, la web, el Studio y `reservar.html` son los de siempre y no descargan nada de esto. En localhost solo pregunta la página de ensayo, `entrada-cuerda.html` (`noindex`, datos inventados).

## Archivos
| Archivo | Para qué |
|---|---|
| `la-entrada.js`, `la-entrada.css` | La entrada, su calendario y sus estados |
| `la-cuerda.js`, `la-cuerda.css` | La cuerda, su física y las fotos |
| `entrada-cuerda-web.js` | Enganches con reservas, recuerdos y Studio |
| `entrada-cuerda.html` | Página de ensayo |
| `class4-runtime-guard.js`, `class23-memories-engine.js`, `reservar.mjs`, `server/commerce-http.mjs` | Cambios mínimos, todos sumados |
| `tools/cuerda-pinza-papel.blender.py`, `tools/papel-repetible.py` | Rehacer los materiales |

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
