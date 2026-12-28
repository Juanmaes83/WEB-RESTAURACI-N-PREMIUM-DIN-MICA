# Correcciones de Juan · 28/12/2026 · EN CURSO

Juan revisó las capturas y la Preview de los lotes A y B y pidió estos cambios. **Secciones 1 y 2 terminadas en la PR 372 (28/12, tarde)**; falta el OK visual nuevo y Muse. Ver el detalle de pruebas en LA-CUERDA-Y-LA-ENTRADA.md. El OK visual anterior se mantiene, pero cada pieza corregida vuelve a necesitar su OK visual y la auditoría de Muse.
Regla común: todo en español e inglés, con el estilo y la marca de la plataforma (`docs/RELEVO-28-12.md`, sección 2).

**Orden propuesto:** 1) la cuerda, 2) la entrada, 3) los vídeos. Los dos primeros van en el lote B (PR 372). El tercero, en una **PR nueva**: Juan decidió el 28/12 fusionar el lote A en cuanto esté en verde.

## 1. La Cuerda de la Casa (lote B)
**Qué pidió:** «movías la cuerda o las fotos y se desplazaban, no como ahora que se mueve el fondo»; «pueden ser tanto imágenes como vídeos o texto que suba el cliente o que haya por defecto»; «si pinchabas en la pinza la foto se caía».

**Qué falla hoy:** `la-cuerda.js` mete muro, cuerda y fotos en un contenedor con desplazamiento nativo (`.lc-scroll`). Al arrastrar se mueve todo, también el muro.

**Cómo lo hacía el original de Juan** (cuerda V5.1, `src/main.js`; leído el 28/12):
- El muro y la cuerda no se mueven. Hay una posición `current` que persigue a `target`; cada foto va en `x = (i − centro) · separación − current` y su altura es la de la cuerda en ese punto, `y = ropeY(x)`. Por eso **corre por la cuerda**.
- Arrastrar el fondo o girar la rueda cambia `target` y `velocity`; la velocidad inclina las fotos (hasta 0,09 rad).
- Si se agarra **una foto**, se tira de ella como de una tela desde el punto agarrado y al soltar vuelve.
- Si se toca **una pinza**, se suelta ese anclaje (`releaseAnchor`), la pinza desaparece y suena un clic. Con dos pinzas, la primera deja la foto colgando de un lado; la segunda la tira.

**Qué hay que construir:**
- [x] Muro fijo. Las fotos se deslizan por la cuerda con arrastre, rueda, flechas, teclado y dedo, con inercia. La cuerda se comba donde está el peso.
- [x] Agarrar una foto la balancea y al soltar vuelve.
- [x] Tocar la pinza suelta la foto y **cae** al suelo, girando, con su sombra. Con dos pinzas, primero queda colgando de una.
- [x] La foto caída se puede volver a colgar tocándola, y hay un botón «Volver a colgar» para teclado y lector de pantalla. No se borra nada del proyecto.
- [x] Tres tipos de recuerdo: **foto, vídeo y texto** (nota de papel). Los sube el cliente o hay unos por defecto, marcados como «Imagen orientativa». El vídeo va sin sonido, solo se reproduce si está a la vista, y tiene póster.
- [x] Panel en el Studio: subir, ordenar, texto, fecha, número de pinzas.
- [x] En el móvil, el arrastre horizontal mueve las fotos y el vertical sigue moviendo la página (`touch-action: pan-y`).
- [x] Movimiento reducido: sin balanceo ni caída animada; la foto pasa de un sitio a otro.
- **Pruebas:** el muro no cambia de sitio al arrastrar; la foto sí, y sigue sobre la cuerda; pinza → cae; volver a colgar; vídeo parado fuera de la vista; ES y EN; motor de Safari y móvil.

## 2. La Entrada, la tarjeta de la reserva (lote B)
**Qué pidió:** poder personalizarla; que al pulsar o romper la parte troquelada «se corte y caiga y compute como confirmación de reserva»; y elegir entre distintas texturas.

**Cómo lo hacía Escaparates Pro** (`viewing-appointment-ticket`): un botón de tijeras sobre el troquel; al pulsarlo, el resguardo se separa, gira 7° y proyecta sombra. Era solo visual: no confirmaba nada.

**Qué hay que construir:**
- [x] El resguardo se corta **pulsando** o **arrastrando** por el troquel. Se rasga por los agujeros con borde irregular, gira y cae.
- [x] Botón visible con texto, «Cortar y confirmar» / «Tear to confirm», que también funciona con teclado.
- [x] **Decisión de Juan (28/12): las dos opciones, a elegir por cada local en el Studio.**
  - **«Romper confirma la reserva»:** queda confirmada entera, sin que el local haga nada más.
  - **«Romper confirma que vienes»:** se apunta que el cliente vendrá y el local confirma aparte. El sello dice «Vendrás» / «You're coming», nunca «Confirmada».
  - Propuesta para el valor inicial: la segunda, que no cambia quién confirma hoy. El texto del botón y el sello cambian con la opción.
- [x] **Romperlo cuenta de verdad.** Se avisa al servidor y el sello cambia **solo cuando el servidor responde que sí**. Si falla, el resguardo vuelve a su sitio y se dice. Dos toques no confirman dos veces. No se puede confirmar una reserva cancelada o pasada.
- [x] Una entrada ya confirmada se abre con el resguardo cortado.
- [x] En ensayo, confirmación simulada con el sello «Prueba». Nada en Producción.
- [x] Personalizar en el Studio: textos, colores, letra, logo, foto del nombre, datos que se ven y forma del troquel.
- [x] **Texturas para elegir**, realistas: algodón (la de hoy), kraft, cartulina negra, lino, papel verjurado y pergamino. Hechas en Blender, con catálogo y procedencia. El texto tiene que leerse en todas (contraste 4,5).
- **Antes de tocar el servidor:** mirar en `server/commerce-http.mjs` y en las reservas qué estados existen y quién confirma hoy, si el local o el cliente. Si hace falta una columna, la migración va a `supabase/candidates/`, solo en sandbox.
- **Pruebas:** las dos opciones; pulsar, arrastrar y teclado; servidor que falla; doble toque; cancelada; cada textura legible; ES y EN; móvil.

## 3. Vídeo de tus platos (lote A)
**Qué pidió:** un tiempo determinado por defecto según formato y red social recomendada, poder elegir más tiempo, más opciones, y poner música o no.

**Estado: construido el 28/12** en la rama `escaparates/video-redes-musica`. Falta el OK visual de Juan, que escuche las músicas, y Muse. Detalle en [`VIDEO-DE-PLATOS.md`](VIDEO-DE-PLATOS.md).

**Antes:** cuatro formatos, duración fija según el movimiento y el número de platos (el panel solo la informaba) y archivo sin sonido.

**Qué se pidió construir:**
- [x] Elegir **la red** (Reels, historias, TikTok, publicación de Instagram, Facebook, Google, YouTube y Shorts, WhatsApp, tele del local) y que ponga formato y duración recomendados. Las duraciones y límites se comprueban en la ayuda oficial de cada red al construirlo, con la fecha apuntada; no se escriben de memoria.
- [x] Elegir **la duración** a mano: por ejemplo 6, 10, 15, 30 y 60 segundos. Se reparte entre los platos; si no da tiempo a leer nombre y precio, se avisa.
- [x] Más opciones: ritmo, orden, portada y cierre con logo.
- [x] **Música: no (por defecto), una de la casa o la que suba el cliente.** Con volumen, inicio, y subida y bajada suaves. Las de la casa, propias o con licencia que permita uso comercial, en `assets/biblioteca` con su procedencia. Si sube una suya, confirma que tiene permiso. Se explica que en Instagram y TikTok suele convenir la música de la propia red.
- **Técnica:** `video-platos.js` calcula cada fotograma según el segundo, así que la duración es un factor de tiempo en `make()`. Para el sonido hace falta `AudioEncoder` (AAC, `mp4a.40.2`) y una segunda pista en `video-platos-mp4.js`. Si el navegador no sabe crear AAC, se dice y se ofrece el vídeo sin sonido.
- **Pruebas:** duración exacta del archivo con `ffprobe`; pista AAC sincronizada; sin música, ninguna pista; límites por red; ES y EN.
