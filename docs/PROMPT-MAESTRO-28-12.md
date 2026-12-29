# Documento único · Food Studio · 28/12/2026

> **Desde el 29/12 el documento único es [`DOCUMENTO-UNICO.md`](DOCUMENTO-UNICO.md).** Ahí está todo lo que falta y manda sobre este. Este queda como anexo: fichas de cada pieza (punto 3), método, imágenes, aspecto e instalación (puntos 4 a 9). Sus listas de pendientes son historia.

**Este es el único documento que hay que leer.** Recoge todo lo que está hecho y todo lo que falta: lotes, bloques, fases, piezas nuevas, método y reglas.

- Los demás documentos son **anexos de detalle**. Si alguno choca con este, manda este.
- Se actualiza al cerrar cada pieza. **La versión buena es la de `main`.** La de la última pieza en marcha puede ir un paso por delante.
- **Para una visión completa de una vez** (qué hay, cómo está y qué falta para terminar): [`HANDOFF-29-12.md`](HANDOFF-29-12.md).
- Sirve para cualquier IA o persona: cada pieza dice **qué es, dónde va, para qué sirve, cómo se hace y cuándo está terminada**.

Para empezar desde otra cuenta, copia desde la línea de abajo hasta el final.

---

Continúas el desarrollo de **Food Studio**, de Juan. Háblale en español y con frases cortas. Trabaja solo y en orden. Si algo se bloquea, anótalo aquí y sigue con lo siguiente.

## 0. Dónde se quedó la última sesión (29/12, por la mañana)

**Permiso de Juan del 29/12, 00:16.** Se trabaja en orden y se fusiona **dormido** en cuanto GitHub esté entero en verde, sin esperar su OK por pieza ni otra auditoría. No incluye encender Producción, sus datos, cobros, envíos ni migraciones. Las fusiones van de una en una. Lo que pide una decisión, fotos o derechos se anota y se salta. La cola, punto por punto, está en `docs/BUZON-MUSE.md`, entrada del 29/12, 00:16.

Este es el orden.

**1. El pasillo (#385).** Hecho: fusionado en `main` (`1527288`) con 177 de 177 comprobaciones en verde. No hay nada que hacer.

**2. La hamburguesa al scroll.** [#386](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/386): **en `main` (`87d0b516`), dormida**, con 117 de 117 comprobaciones en verde. Falta verla en un móvil de verdad.

**3. La caja.** [#379](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/379), **en `main` (`956b9f5f`), dormida** con `CAJA_TEST`. Ocho envases y 118 de 118 comprobaciones en verde. Producción comprobada después: la web abre y la caja sigue apagada. Falta leer el QR con la cámara de un móvil y un pedido de prueba de principio a fin.

**4. Monta tu bol (3.4).** [#387](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/387), **en `main` (`157ba885`), dormido** con `BOL_TEST`. 118 de 118 comprobaciones en verde. Producción comprobada después: la web abre y el bol está apagado. Falta verlo en un móvil de verdad.

**5. La carta a pantalla completa (3.5).** [#388](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/388), **en `main` (`c563584e`), dormida** con `CARTA_PANTALLA_TEST`. 128 de 128 comprobaciones en verde. Producción comprobada después: la web abre y la carta a pantalla completa está apagada. De paso se corrigió la portada «El banquete», que podía quedarse esperando a sus fotos. Falta verla en un móvil de verdad.

**6. La casa abierta (3.6).** [#389](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/389), **en `main` (`ea94a184`), dormida** con `CASA_ABIERTA_TEST`. 133 de 133 comprobaciones en verde y Producción comprobada. El local visto desde arriba, sin techo: se toca una sala y la cámara entra. Detalle en `docs/LA-CASA-ABIERTA.md`. Falta verla en un móvil de verdad.

**7. Atelier.** [#390](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/390), **en `main` (`c089c7fd`)**, con todas sus comprobaciones en verde. Una piel más de la Carta Viva: cada plato, colgado como un cuadro en una sala de museo. Dormida con `CARTA_POP_TEST`, como el resto de la Carta Viva. Detalle en `docs/CARTA-POP-ART-VIVA.md`.

**8. Tu bodega, segunda parte.** [#391](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/391), **en `main` (`ec1b0f73`)**, con todas sus comprobaciones en verde y Producción comprobada. Traer toda la bodega desde un Excel, un CSV o la foto de la carta de vinos; existencias con aviso de «Quedan pocas»; lotes; y hasta 300 vinos, por tramos de 24 en la estantería. Dormida con `STUDIO_MOVIL_TEST` y `BODEGA_MOVIL_TEST`. Detalle en `docs/TU-BODEGA-DESDE-EL-MOVIL.md`. Falta probarla con el Excel y la carta de vinos de un local de verdad.

**9. GSAP en casa, licencias y la cinta.** [#392](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/392), **en `main` (`82ff6a78`) y en la web pública** con el OK de Juan del 29/12, 09:00. 15 de 15 comprobaciones en verde y Producción comprobada. **Este lote sí se nota en la web pública:** GSAP deja de pedirse fuera (mismos archivos oficiales, servidos desde `vendor/gsap/`) y la cinta de platos ya no parpadea cuando hay cuatro o menos. Registro de licencias en `docs/LICENCIAS-Y-ORIGEN.md`.

**10. El archivo de etiquetas.** [#393](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/393), **en `main` (`7334d7a9`)**, 137 de 137 comprobaciones en verde y Producción comprobada. La carta de vinos como un cajón de fichas: se pasan, se buscan y se piden. Sirve con seis vinos y con trescientos. Dormido con `ARCHIVO_ETIQUETAS_TEST`. Detalle en `docs/ARCHIVO-DE-ETIQUETAS.md`. Falta verlo en un móvil de verdad.

**11. Mis fotos en todos los aparatos.** [#394](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/394), **en `main` (`aab39721`)**, 123 de 123 comprobaciones en verde y Producción comprobada. Las fotos del local, guardadas en su cuenta. Dormida con `FOTOS_NUBE_TEST`. Detalle en `docs/MIS-FOTOS.md`. **Para usarla de verdad hay que aplicar `supabase/candidates/restaurant_photos.sql`, con el permiso de Juan.**

**12. La tabla comparativa (M10).** Borrador en `docs/M10-COMPARATIVA-Y-OFERTA.md`. No se publica. Juan tiene que cerrar la oferta.

**Avisos:**
- Las herramientas de Blender (`tools/hamburguesa.blender.py`, `tools/envases*.py`) y `tools/relevo/` ya están en `main`.
- La instalación de Blender está en el punto 9.
- **Un solo render cada vez.** Dos a la vez agotaron la memoria y el sistema mató uno.
- Los guiones de `tools/relevo/` son de ayuda: fusionar en verde, unir documentos y sacar fotos. No forman parte del producto.
- `review/escaparates-todo` reúne las piezas nuevas. Se ven en `revision.html`.
- Higgsfield no tiene créditos. No se compran.
- Hugging Face está permitido en el entorno de esta sesión. Lo decidido sobre sus modelos está en el Bloque 4.

**Lo que solo puede hacer Juan:** probar 30 botellas reales; mirar las piezas en móviles de verdad; y el Bloque 6. Que cada local suba su propia música al tocadiscos necesita una migración de Producción, que debe autorizar él.

## 0 bis. Mapa de la plataforma: qué hay y qué falta

Repasado el 28/12 contra GitHub. **Manda sobre las listas de fechas anteriores.** «Dormido» quiere decir que el código está en `main`, solo se enciende en Preview y no puede encenderse en Producción.

### Lo que hay, por áreas

| Área | Qué hay en `main` | Estado |
|---|---|---|
| **Crear la web** | Studio con 42 secciones, cuentas, proyectos, Media, Biblioteca, 37 ejemplos, mapa, redes, WhatsApp, SEO, copias, permisos por persona (#257) y publicación controlada (#196) | Funciona. Falta la aceptación en un local real |
| **Pedir y pagar** | FS01 a FS19: catálogo, bolsa, pago, cocina, seguimiento, clientes, club y panel | Encendido para un solo local de prueba, con Stripe de prueba. FS19 es solo un contrato |
| **Facturar a los locales** | Cuota mensual: pago, impago, devolución, cancelación y renovación | Probado en Stripe de prueba |
| **Entrar en el local** | QR por mesa y hoja A4 (M03), alta desde la foto de la carta (M04), informe (M05), Studio móvil y Tu bodega desde el móvil | Dormido |
| **Sala y reservas** | Mesa que pide ayuda (M08), reserva por la web, reglas de prepago y libro de reservas (M17, C06), lista de espera (C05), La pantalla del local y Mientras esperas | Dormido |
| **Que el cliente vuelva** | Club y alta desde el QR (M06), opiniones (M07), repetir pedido (M09), volver a invitar (M18), resumen semanal (M20), El carné vivo y Pregúntale a tu restaurante | Dormido |
| **Escaparate** | 19 portadas, Carta Viva, Katana Viva, los motores de la carta y de la portada, Momentos (lotes 1 a 6 y Un Solo Mantel), configurador de platos (M13) y NFC (M15) | Los motores funcionan; lo demás, dormido |
| **Lotes A a H** | Vídeo de tus platos, La reseña en escena, La entrada, La cuerda, Taller, Celebraciones, El sumiller, La rueda, El tocadiscos y El pasillo | Dormido, con el OK visual de Juan |
| **Vender** | Hoja de visita (C01 a C03), Herramientas comerciales (C10 a C12), home comercial, fichas «En desarrollo» y respuestas de Atención 24/7 (M12) | Dormido o solo para el equipo comercial |

### Lo que falta, por quién lo desbloquea

**A. Lo hace Claude, en este orden**

1. La hamburguesa al scroll (#386): hecha y en `main`, dormida.
2. La caja (#379): hecha y en `main`, dormida.
3. Monta tu bol (3.4): **en `main`**, #387, dormido.
4. La carta a pantalla completa (3.5): **en `main`**, #388, dormida.
5. Mejoras de la visita al local (3.6): hecha «La casa abierta», **en `main`**, #389, dormida.
6. Segunda parte de Tu bodega: Excel o CSV, carta de vinos, existencias y lotes, y más de 24 vinos. **En `main`**, #391, dormida.
7. Cajas: PDF para la imprenta y caja de desayuno. **Parado:** la auditoría del 29/12 pide que Juan confirme si se reabre.
8. Vídeos para Juan de El tocadiscos, las texturas, las cajas, la bodega, El pasillo y la hamburguesa. Grabados el 29/12 y enviados por el chat. No van al repositorio.
9. Class 31 (la cinta): el parpadeo era real. Con cuatro platos o menos, hasta tres saltaban de sitio a la vista. Medido antes y después: de 3 a 0. Hecho, #392.
10. M10: la tabla comparativa. Redactada en `docs/M10-COMPARATIVA-Y-OFERTA.md`. No se publica sin la oferta cerrada.
11. GSAP servido desde casa en la web pública. Hecho, #392.
12. Mis fotos v2: hecha, #394. Revisión visual de los motores: hecha, `docs/REVISION-VISUAL-29-12.md`. Nueve defectos, arreglados en #395, **en `main` (`eff90292`) y en la web pública** con el OK de Juan del 29/12, 09:00.

**La lista A está terminada**, salvo el punto 7, que espera un sí o un no de Juan. Todo lo que falta por mirar está junto en `revision.html`, en la rama `review/escaparates-todo`, que no se fusiona nunca.

**B. Lo prepara Claude y necesita el permiso de Juan**

- **Encendido por local: construido el 29/12, con el «Sí, empieza» de Juan.** Un módulo se enciende en Producción solo en el local que nombre `MODULES_BY_RESTAURANT`. La lista está vacía. Falta su sí para cada módulo y cada local. Ver [`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md).
- Base de ensayo: **aplicadas el 29/12, con el sí de Juan,** las cinco candidatas que faltaban: `owner_insights`, `restaurant_celebrations`, `restaurant_party_quotes`, `restaurant_ticket` y `restaurant_photos`. Las 15 funciones coinciden con el repositorio y las seis tablas están cerradas al público. Ensayadas el mismo día en una Preview: la parte del cliente funciona; la del dueño, solo probada en la base. Detalle y cola de trabajo en el punto 10 de [`HANDOFF-29-12.md`](HANDOFF-29-12.md). Queda rehacer la de permisos, con la regla de nombres de foto.
- Migraciones de Producción: música propia en El tocadiscos, pedir desde la mesa (M09) y las de cada módulo que se encienda. Las candidatas están en `supabase/candidates/`.
- Franja horaria y entrega en el pago, y canje de puntos.
- Muro de reseñas en la web: preguntar antes de empezar.
- Encender por local cada módulo dormido que se venda.

**C. Solo puede hacerlo Juan**

1. Nombre definitivo y dominio.
2. Los nueve datos legales, un abogado que revise los textos y el contrato de tratamiento de datos de cada local. Los textos esperan en `feat/legal-cookies-calc`.
3. Un local piloto: conformidad, alérgenos firmados por su cocina, de 3 a 5 fotos de su carta y quién da soporte.
4. Oferta: precio, IVA, permanencia y qué módulos entran en cada plan. Hoy 29, 49 y 79 € al mes, provisional.
5. Stripe real: cuenta verificada, claves y la cuenta de cobro del local.
6. WhatsApp e Instagram de empresa.
7. Seguridad: repositorio privado, renovar el acceso de paso de Vercel y activar en Supabase la protección de contraseñas filtradas.
8. Decidir si The Table y la página «Monta tu plato» entran en el Studio.

**D. Falta probarlo de verdad**

- Todo lo de los lotes en iPhone, Android, tableta y televisión.
- 30 botellas reales en Tu bodega.
- Un pedido de prueba de principio a fin con la caja.
- Los paneles del Studio con la sesión de un dueño, y permisos en dos dispositivos.
- El lector de cartas con cartas reales.
- La carta impresa en A4.
- ~~Tres pruebas que fallaron con la máquina cargada~~ (The Table, Class 23 y Class 29): repetidas el 29/12 con la máquina libre. Pasan las tres; Class 23, 67 de 67.

**E. Bloqueado o aparcado**

- M11 (captar locales): va después del piloto. M19 (canales): espera las cuentas de empresa. M21 y C09 (dominio y hosting): solo diseño hasta elegir proveedor.
- El Hilo de Humo y El Escaparate que Obedece: esperan fotos y varias decisiones. La pieza de etiquetas de vino ya existe: #393. Lo que falta de cada una está en `docs/BUZON-MUSE.md`, entrada del 28/12, 23:50.
- Ficha 61 (ambiente sonoro) y buscador de modelos de NVIDIA: aparcados por Juan.
- Marketing y empresa: al final, y nunca en este repositorio.

### Listas antiguas que ya no están al día

- `QUE-FALTA-22-12.md`, `CHECKLIST-LANZAMIENTO-23-12.md` y la bandeja del `PLAN-UNIFICADO.md` dan por abiertas #196 y #257. **Las dos entraron en `main` el 24/12.** #198 entró el 25/12 y #255 se cerró sin fusionar.
- `ESTADO-MOTORES-Y-PENDIENTES.md` y `RELEVO-ACTUAL.md` son historia.

## 1. Dónde está

- Repositorio público: `https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`
- Rama para empezar: `main`. Todas las piezas han entrado. No queda ninguna PR de producto abierta.

**Qué es:** una plataforma que crea la web, la carta, el QR, los pedidos, las reservas y el club de un restaurante.

- JavaScript sin framework y sin `package.json`.
- Páginas estáticas en Vercel.
- Un servidor pequeño en `server/`.
- Base de datos en Supabase.

## 2. Lo que ya está hecho

**En `main`, casi todo dormido:**

- El Studio completo y los motores visuales de la carta y de la portada.
- Food Studio FS01 a FS19: catálogo, bolsa, pago, pedidos, seguimiento, clientes, club y panel. FS19 es solo un contrato, sin IA.
- Producción encendida para un solo local de prueba, con Stripe en modo de prueba.
- Facturación mensual, probada solo en modo de prueba.
- 19 portadas, Carta Viva, Katana Viva y la home comercial.
- Momentos: lotes 1 a 6, y Un Solo Mantel del lote 7.
- Reservas, mesa que pide ayuda, QR por mesa, alta de la carta desde una foto, configurador de platos (M13) y repetir pedido.
- Class 26 · Anatomy Theater: el plato abierto en capas con etiquetas.
- Class 38 · Muro de la carta.
- Class 43 · Visita inmersiva por zonas.
- Lote A: vídeo de tus platos y la reseña en escena.

**Lotes B a F.** Todo dormido. Juan revisó las diez primeras piezas el 28/12, una a una:

| Lote | Qué es | PR | Estado |
|---|---|---|---|
| B | La entrada de la reserva y la cuerda de los recuerdos | #372 | En `main` (`bbbaca3`). Pidió texturas que se aprecien: van en #383 |
| A, segunda parte | Vídeos para redes: duración, portada y música | #373 | En `main` (`7e6630f`) |
| C | Taller de Animaciones: plato al óleo y cuadrilla del muro | #374 | En `main` (`728de86`) |
| D | Libro de tu celebración y Tu fiesta, antes de pagarla | #375 | En `main` (`8697a85`) |
| E | La pantalla del local y Mientras esperas | #376 | En `main` (`9f0dbe8`) |
| F1 | Pregúntale a tu restaurante | #377 | En `main` (`302fd5b`), con su OK |
| F2 | El carné vivo | #378 | En `main` (`302fd5b`), con su OK |
| F3 | La caja que se abre | #379 | En `main` (`956b9f5f`), dormida |
| F4 | El sumiller de tres preguntas | #380 | En `main` (`302fd5b`), con su OK |
| F5 | La rueda de los años | #381 | En `main` (`302fd5b`), con su OK |
| F6 | El tocadiscos de las noches | #382 | En `main` (`302fd5b`), con su OK |
| B, texturas | Algodón, kraft, papel negro, cal y cuerda que se aprecian | #383 | En `main` (`302fd5b`), con su OK |
| G | Tu bodega desde el móvil | #384 | En `main` (`302fd5b`), con su OK. Falta probarla con 30 botellas de verdad |
| H | El pasillo de los recuerdos | #385 | En `main` (`1527288`), con su OK |
| I | La hamburguesa al scroll | #386 | En `main` (`87d0b516`), dormida |
| J | Monta tu bol | #387 | En `main` (`157ba885`), dormido |
| K | La carta a pantalla completa | #388 | En `main` (`c563584e`), dormida |
| L | La casa abierta | #389 | En `main`, dormida (`ea94a184`) |
| M | Atelier, piel de la Carta Viva | #390 | En `main`, dormida (`c089c7fd`) |
| N | Tu bodega, segunda parte | #391 | En `main`, dormida (`ec1b0f73`) |
| O | GSAP en casa, licencias y la cinta sin parpadeo | #392 | En `main` y en la web pública (`82ff6a78`), con el OK de Juan |
| P | El archivo de etiquetas | #393 | En `main`, dormido (`7334d7a9`) |
| Q | Mis fotos en la cuenta y borrador de M10 | #394 | En `main`, dormido (`aab39721`) |
| R | Repaso visual: nueve defectos | #395 | En `main` y en la web pública (`eff90292`), con el OK de Juan |
| S | Dos remates de #395: la tilde del título no pisa la línea de arriba, y el comparador vuelve a medir si la letra llega tarde | #397 | En `main` y en la web pública (`aa6e86dd`), con el OK de Juan |
| T | Encendido por local: Producción abre un módulo solo al local que nombre la lista | #402 | En `main` (`cff9bb93`), dormida: la lista no existe en Producción |

Vuelve a mirar los recuentos antes de decidir nada: `gh api repos/<dueño>/<repo>/commits/<sha>/check-runs`.

**Qué se arregló el 28/12 por la tarde:**

- **#375.** El libro en 3D obliga al navegador de pruebas a usar una tarjeta gráfica simulada (SwiftShader). En GitHub, esa tarjeta se atascaba con el plano de la fiesta: la página dejaba de dar fotogramas y Playwright no podía dar el botón por quieto. Ahora la fiesta se prueba en un Chromium normal, porque no usa WebGL, y la prueba explica qué se mueve si vuelve a fallar.
- **#372.** El fallo era intermitente en el Mac de GitHub. Ahora la prueba vuelve a centrar la foto en cada reintento y, si falla, dice dónde está la pinza respecto a la cuerda. Con eso pasó.

## 3. Lo que falta, en orden

### Bloque 1 · Cerrar lo que está en borrador

**Hecho el 29/12:** no queda ninguna pieza en borrador. Lo de abajo se conserva como método.

**Todo junto para que Juan lo vea.** La rama `review/escaparates-todo` reúne las piezas nuevas, encendidas solo en su Preview.

- La página de entrada es `revision.html`: qué mirar en cada pieza, y un botón que copia la respuesta de Juan para pegársela a Claude.
- Esa rama **no se fusiona**. Cada pieza va a `main` por su propio PR. Si cambia un PR, se trae a la rama y se vuelve a subir.
- Al juntarlas, tres archivos chocan siempre: `docs/RELEVO-28-12.md` y `docs/PLAN-UNIFICADO.md` (se suman), y `assets/biblioteca/catalogo.json` (se rehace con el script). En `server/commerce-http.mjs` hay que comprobar que ninguna acción quede dos veces: la primera tapa a la segunda.


1. Claude no lanza Actions a mano sin permiso de Juan. El rojo que se repetía venía de descargas del sistema que se colgaban 10 minutos. Desde #377 se cortan a los 20 segundos y se reintentan solas.
2. Leer si Muse ha dejado auditorías nuevas, aplicarlas y anotarlas en `docs/BUZON-MUSE.md`. Están en un documento de Google cuyo enlace da Juan. Si no se puede leer, se dice y la auditoría no se da por aplicada.
3. Fusionar de una en una, **solo** con el OK visual de Juan y todo en verde. Juan decidió el 28/12 **no esperar a Muse** para estas piezas.
   - Orden: primero #372 y #373, después #374 y luego el resto.
   - Tras cada fusión: traer `main` a la siguiente rama, resolver los documentos comunes y apagar su variable de Preview.

### Bloque 2 · Terminar el Lote F

1. **F4 · El sumiller de tres preguntas.** Fusionado en `main`, dormido con `SUMILLER_TEST`. Corregido tras la revisión de Juan: siempre recomienda una botella de la bodega publicada o manda al sumiller de sala. Con su OK. Detalle en `docs/EL-SUMILLER.md`.
   - Decisión: no hay un campo «agotado» nuevo en el vino. Manda la lista del Pedido (`modules.order.unavailable`), por copa y por botella.
2. **F5 · La rueda de los años.** Fusionada en `main`, dormida con `RUEDA_TEST`. Con el OK visual de Juan. Detalle en `docs/LA-RUEDA-DE-LOS-ANOS.md`.
   - Las presentaciones nuevas de Recuerdos se eligen con un solo campo, `modules.memories.extra`. El tocadiscos y el pasillo usan el mismo.
3. **F6 · El tocadiscos de las noches.** Fusionado en `main`, dormido con `TOCADISCOS_TEST`. Con el OK visual de Juan. Que cada local suba su propia música necesita una migración de Producción.
   - Cada portada es una noche de Class 23.
   - Empieza en silencio.
   - Al cambiar de disco se para el anterior y se libera el reproductor.
   - Sin audio, los recuerdos se siguen viendo.
4. **Tu bodega desde el móvil.** Idea de Juan del 28/12. **Las dos partes están en `main`** (#384 y #391), dormidas con `STUDIO_MOVIL_TEST` y `BODEGA_MOVIL_TEST`. Detalle en `docs/TU-BODEGA-DESDE-EL-MOVIL.md`.
   - **Hecho:** escanear el código, buscarlo primero en su bodega y después en Open Food Facts, leer la etiqueta, revisar la ficha, guardar sin cobertura y marcar agotado.
   - **Repos estudiados con REA y SCULPT:** `zxing-wasm` 3.1.9 lee los códigos y se sirve desde casa. Tesseract.js, que ya estaba, lee la etiqueta. De Grocy se toma el recorrido, no el código, y no se repiten sus fallos. `html5-qrcode` se estudió. Quagga2, ZXing Browser, Medusa, Akeneo y Odoo no hacen falta ahora. Wikidata, más adelante.
   - **Falta:** 30 botellas reales en iPhone y en Android, apuntando por separado los códigos leídos y las fichas útiles; y probar el Excel y la carta de vinos de un local real.
   - Después, el mismo recorrido sirve para otras bebidas y para ingredientes.
   - Lo de abajo es el encargo completo.
   - **Qué es:** el profesional, con su cuenta y su móvil, mete sus vinos sin teclear. Tres entradas:
     1. **Código de barras:** si la botella ya está en su bodega, se abre. Si no, el código queda guardado con la ficha nueva.
     2. **Foto de la etiqueta:** se leen nombre, D.O., añada y uva, y se propone la ficha.
     3. **De golpe o a mano:** su Excel o CSV, una foto de su carta de vinos, o escribiéndolo.
   - **Dónde va:** el Studio móvil (`studio-movil.mjs`), con su sesión y sus permisos. Escribe en `modules.cellar`, la misma bodega que usan la web, el Pedido y el sumiller. No hay una bodega nueva.
   - **Qué se reutiliza:** el lector de fotos de M04 (`commerce/menu-ocr.mjs`), su borrador con revisión (`commerce/menu-draft.mjs`), las fotos del Studio móvil (`studio-movil-fotos.mjs`) y la única lista de agotados.
   - **Qué falta construir:** el lector de códigos (el del navegador donde exista y una librería propia, servida desde casa, para el iPhone); el tope de 24 vinos, que se queda corto; importar Excel o CSV; y los campos de código, lote y, más adelante, existencias.
   - **Lo que no se promete:** el código de barras identifica el producto, no la añada ni la trazabilidad. La trazabilidad es el **lote** impreso en la botella, que se lee o se escribe aparte. No contamos con una base pública y gratuita con todos los vinos.
   - **Reglas:** nada se publica sin que el profesional lo revise. Lo que no se lee bien se marca y no se inventa. El precio lo pone siempre el local. Una etiqueta es una marca de otro: su foto se usa solo para la ficha de ese vino.
   - **Orden:** 1) escanear, foto y revisión; 2) Excel y carta de vinos; 3) existencias y lotes.

Encargo detallado de cada pieza: `docs/LOTES-C-F.md`.

### Bloque 3 · Piezas nuevas de Juan, en este orden

Cada ficha dice qué es, dónde va, para qué sirve, cómo se hace, qué medios necesita, qué fallos de la referencia **no** se copian y cuándo está terminada. Todas siguen el método REA + SCULPT del punto 4, el look & feel del punto 6 y el método de trabajo del punto 8.

#### 3.1 Cajas take away personalizables

- **Qué es:** amplía «La caja que se abre» (F3) a cuatro tipos de caja: desayuno, pizza, restaurante y comida asiática. Después vendrán la bolsa con asas, la caja de hamburguesa, la de tarta y el bol con tapa.
- **Personalización:** logo, nombre y lema, datos comerciales, QR (a la carta, al pedido, a opinar o al club), colores de cartón, interior, papel y etiqueta, y acabado kraft, blanco o negro mate.
- **Dónde va:**
  - modelos: `tools/caja-pedido.blender.py`;
  - página: `commerce/caja.mjs`, que no cambia;
  - zonas imprimibles: `etiqueta.json`, con cuatro esquinas por cara y fotograma;
  - Studio: pestaña «Cajas», guardada en `modules.packaging` con `project-model.js`, sin tablas nuevas.
- **Para qué:** el pedido para llevar se convierte en publicidad del local, y el cliente lo ve antes de que llegue.
- **Cómo se hace:**
  - Un modelo por tipo, con los mismos 72 fotogramas y los mismos tramos.
  - El cartón se renderiza en gris neutro con una máscara, y el color de marca se multiplica en la página.
  - Logo, textos y QR se dibujan con perspectiva real y se recortan cuando un paquete o la tapa los tapan.
  - Después, un PDF plano para la imprenta.
- **Medios:** render propio en Blender 5.3.1.
- **Reglas:**
  - Si no hay logo, sale el nombre escrito; nunca un logo inventado.
  - Los datos vacíos no salen.
  - La caja solo se abre con el estado «listo» y no dice qué platos hay.
  - Dormida con `CAJA_TEST`.
- **Terminada cuando:**
  - Los cuatro tipos se ven bien en sus cinco momentos: vacía, llena, cerrada, abierta y recogida.
  - El QR se lee en una foto de la página y en un móvil real.
  - Se ha probado con nombre largo, sin logo, con colores extremos, a 320 px, sin movimiento, en los dos idiomas y en los dos motores.
  - Cada tipo pesa menos de 3 MB.
- **Orden:**
  1. Colores, logo, datos y QR sobre la caja de restaurante.
  2. Pizza.
  3. Comida asiática.
  4. Desayunos.
  5. Studio y PDF.
- **Estado, 29/12:** en `main` (#379), dormida. Juan lo amplió a todo tipo de restaurante. Tiene ocho envases: restaurante, pizza, hamburguesa, wok, sushi, india, pastelería y bolsa. Se eligen en Studio › Envases para llevar. Quedan el PDF de imprenta y la caja de desayuno.
- **Detalle:** `docs/CAJAS-TAKE-AWAY.md` y `docs/LA-CAJA-QUE-SE-ABRE.md`.

#### 3.2 El pasillo de los recuerdos

- **Qué es:** otra forma de ver los recuerdos de Class 23, con los mismos datos. Es un pasillo en curva con fotos enmarcadas y una luz cálida sobre cada cuadro. Al pulsar una foto, la cámara se acerca y sale su historia.
- **Qué cuelga:** noches, aniversarios, fiestas, prensa y reseñas, y publicaciones de redes elegidas una a una. También vídeos cortos, que se reproducen solo de cerca y empiezan en silencio. Hay salas por tema o por año.
- **Origen:** `Motionsites-AI/ghost-gallery`, con licencia MIT; volver a comprobarla al empezar. Se toma el recorrido en curva, los cuadros con luz y el acercamiento. No se toman los fantasmas, la tienda, los precios ni sus imágenes.
- **Reglas:**
  - Solo fotos autorizadas, sin copiar redes de forma automática, y sin fecha si no se conoce.
  - Vista en lista, teclado y versión sin movimiento.
  - Si falla la tarjeta gráfica, se ve la lista.
- **Terminada cuando:**
  - Se recorre fluido en un móvil medio y en los dos motores.
  - Con 5, 30 y 100 recuerdos solo se cargan las fotos cercanas.
  - La lista y el pasillo enseñan lo mismo.
- **Estado, 28/12:** fusionado en `main` (`1527288`), con el OK visual de Juan. Dormido con `PASILLO_TEST`.
- **Detalle:** `docs/PASILLO-DE-LOS-RECUERDOS.md`.

#### 3.3 La hamburguesa al scroll

- **Qué es:** una portada en la que, al bajar, avanza una película y, al subir, retrocede.
  1. Los ingredientes caen sobre el pan.
  2. Entra el bote de salsa.
  3. La hamburguesa se abre en capas flotantes con etiquetas trazadas con una línea fina.
  4. Se cierra y cae el queso fundido.
  5. Vuela a su peana, en la fila de la carta.
- **Dónde va:**
  - Motor propio `pelicula-scroll.js`: dibuja en un lienzo los fotogramas de los clips según el scroll. Usa WebCodecs y, si falta, las fotos fijas.
  - Amplía **Class 26**, del que reutiliza el modelo de capas de `dishes[]`. No lo rehace.
  - Se elige como portada desde el Studio.
- **Para qué:**
  - La hamburguesa es el plato más pedido a domicilio, y enseñar lo que lleva dentro convence.
  - Las etiquetas salen de los ingredientes, alérgenos y origen de la ficha.
  - El mismo motor sirve para pizza, poke, tarta o cóctel, y para Heroes WOW.
- **Origen:** «Burger Stack», de `Motionsites-AI/claude-skill` (`cinematic-scroll-websites`), con licencia MIT. Su plugin no se instala; se rehace con código propio.
- **Fallos de la referencia que no se copian, y mejoras:**
  - Carga mp4box y Lenis desde unpkg. Nosotros los servimos desde casa.
  - Pone el texto dentro del vídeo. Nosotros usamos etiquetas en HTML, que se leen, se traducen y se buscan.
  - Va en un único archivo, sin Studio. Nosotros lo conectamos al Studio, a la Media Library y a la ficha del plato.
  - En equipos lentos, se salta al fotograma que toca en vez de ir a cámara lenta.
  - Nunca queda una pantalla en blanco.
- **Medios:** **producción propia** (rodaje con la hamburguesa real o render con nuestras herramientas) y, si hace falta, Higgsfield.
  - Tres clips de 16:9, de 1920 × 1080 o más, a 25 fps y sin audio: caída, capas y queso. Cada clip empieza en el último fotograma del anterior.
  - Una foto fija por capa y la fila de la carta.
  - Plan B: si no hay toma de capas, el despiece se hace en el lienzo con las fotos de cada capa, como en Class 26.
- **Terminada cuando:**
  - La entrada y el scroll funcionan de ida y vuelta, con las etiquetas en orden.
  - Sin WebCodecs se ven las fotos fijas.
  - Se ha probado a 390 y 768 px, en equipo lento, sin pantallas en blanco, en los dos idiomas y en los dos motores.
- **Interruptor:** `HAMBURGUESA_TEST`.
- **Estado, 29/12:** en `main` (#386), dormida. Falta verla en un móvil de verdad. Mejora sobre el encargo: las capas son las de la ficha de cada plato, no un vídeo fijo, y no se usa mp4box.
- **Detalle y ficha de rodaje:** `docs/LA-HAMBURGUESA-AL-SCROLL.md`.

#### 3.4 Monta tu bol

- **Estado, 29/12:** en `main` (#387), dormido con `BOL_TEST`. Falta verlo en un móvil de verdad. Detalle: `docs/MONTA-TU-BOL.md`.

- **Qué es:** el cliente monta su plato con las manos.
  - Coge cada ingrediente de las bandejas de acero y lo deja en su bol, dentro de su caja para llevar.
  - La salsa se vierte arrastrando el bote y queda dibujada sobre el arroz.
  - Hay guarnición y deshacer, y un ticket que se escribe línea a línea.
- **Dónde va:** es la **capa visual del configurador M13**, no un configurador nuevo.
  - Los pasos, mínimos y máximos, precios, agotados, incompatibilidades y alérgenos salen de `commerce/configurator.mjs` y de la plantilla del local.
  - La línea se añade a la bolsa (FS07) con `configLine`.
  - El servidor recalcula el precio con `validateLine`.
  - Página: `configurador.html` y `configurador-page.mjs`, con un modo «manos».
  - Studio: el editor de plantillas de M13, más la foto de cada ingrediente en su bandeja.
- **Para qué:**
  - Más pedidos y un ticket medio más alto.
  - Sirve para poke, ensaladas, pizza, hamburguesa y burritos.
  - Encaja con las cajas take away: el bol va dentro de la caja del local.
- **Origen:** «Poke Pal», un HTML de demostración que mandó Juan. Su código se estudia con REA y se rehace con SCULPT.
- **Fallos de la referencia que no se copian, y mejoras:**
  - **Sin accesibilidad**: no tiene etiquetas ni teclado. Nosotros:
    - cada bandeja y cada bote es un botón con su nombre, su precio y sus alérgenos;
    - con Intro se añade al bol;
    - con las flechas se mueve sobre él;
    - un aviso en voz alta dice qué se ha añadido y cuánto va.
  - **Esconde el puntero del sistema** y pone un guante. El guante solo será un adorno con ratón; el puntero siempre se ve, y en táctil no hay guante.
  - **Sin «reducir movimiento».** Nosotros lo respetamos: las cosas se colocan sin vuelo.
  - **El precio se calcula en la página.** El nuestro sale del contrato de M13 y lo comprueba el servidor.
  - **El formulario viene relleno** con un nombre y un teléfono inventados. Nosotros vamos al pago real de la plataforma (Stripe en modo de prueba), sin datos rellenos.
  - **Precios en dólares y textos en inglés fijos.** Nosotros usamos euros con IVA y los dos idiomas con `dos-idiomas.js`.
  - **Fuentes metidas en el archivo** (270 KB). Nosotros usamos las fuentes de la plataforma, servidas desde casa.
  - **Fotos de otra cuenta** cargadas a través de un servicio externo. Nosotros usamos las fotos de la biblioteca.
  - Mejora: si un ingrediente está agotado o choca con otro, la bandeja lo dice y no deja cogerlo.
  - Mejora: al final, una sugerencia única, la de M13, y el texto para cocina.
- **Medios:** bandejas, botes, bol, caja y cada ingrediente vistos desde arriba, con luz cenital y sin fondo.
  - Se reutiliza primero `assets/biblioteca/asiatico/` (`poke-salmon.webp`) y lo cenital de `momentos-horas-grupos/`.
  - Lo que falte se fotografía o se genera con Higgsfield y se guarda en `assets/biblioteca/monta-tu-bol/` con su procedencia.
- **Terminada cuando:**
  - Se monta un bol completo con ratón, con el dedo y solo con el teclado.
  - El precio coincide con el del servidor.
  - Agotados e incompatibles se respetan.
  - Se ha probado a 320 px, sin movimiento, en los dos idiomas y en los dos motores.
  - Se llega a la bolsa con la línea correcta.
- **Interruptor:** `BOL_TEST`.
- **Lo aprendido al estudiarlo, 28/12:**
  - La referencia solo funciona arrastrando, con posiciones fijas para una pantalla ancha y un arroz obligatorio. Además, dibuja la salsa con dos trazos planos.
  - `commerce/configurator.mjs` ya da todo: `available`, `selectionErrors`, `quote`, `allergens`, `configLine` y `kitchenText`. El modo «manos» solo pinta y llama a esas funciones.
  - Falta un dato por opción: qué foto le toca. `normalizeOption` tira los campos que no conoce, así que hay que añadirlo ahí y en `commerce/configurator-edit.mjs`, sin que cambien la clave ni el precio.
  - Imágenes: render propio visto desde arriba, reutilizando el ruido, los materiales y la luz de `tools/hamburguesa.blender.py` (su parte anterior a «el pan»). Los trozos se dejan caer con la física de Blender para que el montón sea natural.

#### 3.5 La carta a pantalla completa

- **Qué es:** un plato por pantalla, con su vídeo.
  - El plato se monta una vez y se queda terminado.
  - Un gesto de rueda o de dedo pasa exactamente un plato.
  - Arriba van las pestañas por familia, con un subrayado que se desliza.
  - Cada plato tiene cantidad, opciones (salsas o puntos) y «Añadir al pedido».
- **Dónde va:**
  - Es un **Motion nuevo** de la carta: se elige en el Studio igual que los demás motores, y como modo de la Carta Viva.
  - Los vídeos salen del Lote A (vídeo de tus platos) y de la Media Library.
  - Las opciones salen de los modificadores de M13.
  - «Añadir al pedido» usa la bolsa (FS07) y el Pedido (Class 32).
- **Para qué:** una carta que en el móvil se lee como un vídeo y desde la que se pide en el mismo sitio. Es ideal para locales de pocos platos: street food, coreano, ramen o tacos.
- **Origen:** «Seoul Street», un HTML de demostración que mandó Juan. Se estudia con REA y se rehace con SCULPT.
- **Fallos de la referencia que no se copian, y mejoras:**
  - **Bloquea el scroll de toda la página**: anula la rueda en todo el documento y no se puede llegar al pie. Nosotros solo controlamos la rueda dentro de la carta y la soltamos en el primer y el último plato.
  - **«Añadir al pedido» no hace nada.** El nuestro añade de verdad, con la cantidad y las opciones elegidas.
  - **Pestañas sin semántica.** Las nuestras son pestañas de verdad (`tablist`), con flechas y foco visible.
  - **Usa `100vh` fijo**, que en el móvil se corta con la barra del navegador. Nosotros usamos `svh` o `dvh`.
  - **El vídeo no tiene póster** y espera 9 segundos antes de rendirse. Nosotros:
    - ponemos el póster del plato terminado;
    - cargamos solo el vídeo siguiente;
    - con ahorro de datos o sin vídeo, enseñamos la foto.
  - Mejora: cada plato tiene su propia dirección (`#plato`), para compartirlo y volver a él.
  - Mejora: precios en euros, alérgenos visibles y los dos idiomas.
- **Utilidad común «paso a paso»:** la detección del gesto (impulso y gesto sostenido, como mínimo 1,1 s entre pasos y una sola petición en cola) se saca a un módulo propio. Lo usarán también Hero y otros Motions, para que un ratón rápido no se salte platos.
- **Medios:** un clip corto por plato, en el que el plato se monta, y su foto terminada.
  - Se reutiliza primero el Lote A y la biblioteca (`asiatico/`, `hamburgueseria/`, `mexicano/`…).
  - Lo que falte se rueda, se renderiza o se genera con Higgsfield, y se guarda en la biblioteca.
- **Terminada cuando:**
  - Se recorre con rueda, dedo y teclado.
  - El pie de la página es alcanzable.
  - Se añade al pedido con opciones.
  - Sin vídeo se ve la foto.
  - Se ha probado a 320 px, sin movimiento, en los dos idiomas y en los dos motores.
- **Interruptor:** `CARTA_PANTALLA_TEST`.
- **Estado, 29/12:** en `main` (#388), dormida. Detalle: `docs/CARTA-A-PANTALLA-COMPLETA.md`.

#### 3.6 Mejoras de la visita al local (Class 43)

- **Qué es:** se suman a la visita inmersiva ya hecha las mejores ideas de los recorridos de Motionsites (`Motionsites-AI/walk-in-skill`, MIT):
  - **Casa de muñecas:** el local visto desde arriba, sin techo, con interruptores en vivo (luces, horno, terraza abierta). Al pulsar una sala, la cámara entra a la altura de los ojos. Origen: «bakery-tour».
  - **Reservar al final del recorrido:** se reserva la sala que se acaba de ver, con las reservas de M17. Origen: «barbershop-walk-in» y «climbing-gym».
  - **Volar por la sala hasta los menús de grupo**, con sus precios reales de M13 o de Tu fiesta. Origen: «gym-flythrough».
  - **Subir a la terraza** o al reservado, para los locales con varias plantas. Origen: «alpine-tower-ride».
  - **Entrada caminando** hasta la barra, que se funde con la portada. Origen: `chaverse-tea-house`. Es útil como portada en Hero.
- **Dónde va:** `modules.immersiveVisit` (Class 43) y su Studio. La entrada caminando va en la biblioteca de portadas de Hero.
- **Para qué:** ver el local antes de reservar convence a bodas, grupos y empresas, y une la visita con la reserva y el presupuesto.
- **Fallos que no se copian:**
  - No se toman marcas, textos ni sus medios.
  - Nada de recorridos sin salida: siempre hay vista en lista, teclado y versión sin movimiento.
- **Medios:** fotos y vídeos propios del local. Mientras no los haya, escenas de demostración de la biblioteca (`motor-immersive-visit`), marcadas como tales.
- **Terminada cuando:** se llega de la casa de muñecas a una sala, y de la sala a una reserva, con ratón, dedo y teclado, en los dos idiomas y en los dos motores.
- **Estado, 29/12:** «La casa abierta», en `main` (#389), dormida con `CASA_ABIERTA_TEST`. Detalle: `docs/LA-CASA-ABIERTA.md`.

Los repositorios `Juanmaes83/chaverse-tea-house`, `Juanmaes83/climbing-gym` y `Juanmaes83/hot-sauce` son copias de Juan. Esta sesión no los pudo abrir. Se leerán con el mismo método cuando estén disponibles.

### Bloque 4 · Ideas que quedaron abiertas

1. **El Hilo de Humo** (H8) y **El Escaparate que Obedece** (E6), del lote 7 de Momentos. Esperan fotos.
2. Muro de reseñas en la web. Preguntar a Juan antes.
3. Marketing y empresa. Al final, y **nunca** en este repositorio público.
4. **Modelos 3D de NVIDIA en Hugging Face.** Estudiados el 28/12, con sus fichas y 21 miniaturas a la vista. No se ha importado ninguno todavía.
   - **`nvidia/simready-assets`: sí, por piezas.** Tiene 3.285 objetos: 567 de comida y bebida, 180 de menaje, 110 utensilios, 111 de vajilla y 18 muebles. Licencia CC BY 4.0, que permite uso comercial citando a NVIDIA. La calidad es desigual: pan, cruasán, tomate, sartén, tabla y planta valen; el queso y la tarta, no.
   - **`nvidia/USDCraft-Daily-10K`: no.** Licencia Apache 2.0, pero su comida parece de plástico. Está pensada para entrenar robots.
   - **Uso:** solo como atrezo en nuestros renders de Blender. Nunca se cargan en la web: un solo bol lleva 67 MB de texturas. Las etiquetas físicas no nos hacen falta.
   - **Reglas:** se baja solo la pieza que se usa, se quitan las marcas, se apunta en `PROVENANCE.json` y se cita a NVIDIA. Pasan el mismo listón de realismo que lo demás.
   - **Aparcado por Juan el 28/12:** un buscador propio de estos modelos. No se empieza sin que él lo pida.

### Bloque 5 · Fases del plan general

| Fase | Qué queda | Quién lo desbloquea |
|---|---|---|
| **1 · Cierre** | M01: prueba por una persona sin acceso técnico y paso a cobro real. M02: piloto con un local, papel A4 y cocina. M16: textos legales y cookies | Juan |
| **2 · Entrar en el local** | M03 (QR por mesa) y M05 (informe), dormidos. M04: medir con cartas reales | Claude prepara, Juan enciende |
| **3 · Que el cliente vuelva** | M06 (club), M07 (reseñas), M08 (mesa), M17 (reservas) y M18 (volver a invitar), dormidos o por ensayar. M09: falta pedir desde la mesa. Franja horaria en el pago y canje de puntos | Claude prepara, Juan enciende |
| **4 · Vender** | M10: tabla comparativa y oferta. M11 (captación) y M19 (canales), bloqueadas. M12: piloto de Atención con cuentas de empresa. M20: resumen semanal, dormido. M21 y C09: dominio, solo diseño | Juan decide |
| **5 · Escaparate** | M13: configurador, dormido; Monta tu bol (3.4) es su capa visual. M14: de foto a vídeo. M15: NFC, dormido. Mis fotos v2 y revisión visual de motores | Claude, con OK de Juan |

Antes de tocar una ficha, comprueba en el código qué existe. Muchas están hechas y dormidas: no se rehacen.

### Bloque 6 · Salir a vender. Solo puede hacerlo Juan

En este orden:

1. Nombre definitivo y dominio.
2. Datos legales y un abogado que revise los textos.
3. Un local piloto, sin cobrar.
4. Stripe real, precio e IVA. Hoy el precio provisional es de 29, 49 y 79 € al mes.
5. WhatsApp e Instagram de empresa.

Claude prepara lo técnico, se lo recuerda a Juan en una lista corta y no lo hace por él.

### Bloque 7 · Deuda y pruebas reales

- Volver a hacer privado el repositorio, cuando Juan lo diga.
- Ramas viejas: hay un inventario. No se borra ninguna sin el OK de Juan.
- Probar en móvil, tableta y televisión de verdad. Ninguna pieza de B a F se ha visto ahí.
- Seguir un pedido de prueba completo con la caja.
- GSAP se sirve desde casa (`vendor/gsap/`) también en la web pública, desde #392. Las piezas nuevas no cargan nada desde CDN de terceros.

## 4. Método REA + SCULPT (para cualquier referencia de otros)

Es nuestro método de **ingeniería inversa**. Se aprende el patrón y se construye propio.

1. **REA, entender:**
   - Se lee la referencia entera y se ve cómo funciona: qué hace, con qué técnica y qué datos necesita.
   - Se mira qué tenemos ya en `main`, para no rehacer nada.
   - Se apunta la licencia, el autor, la fecha y el commit.
2. **SCULPT, esculpir:**
   - Se toma solo la pieza marcada y se rehace con código propio, dentro de nuestra arquitectura: Studio, Project State, Media Library y contratos de `commerce/`.
   - Sin sus marcas, textos, diseño ni medios.
   - Sin licencia, no se copia nada.
3. **Los fallos de la referencia no se reproducen.**
   - Todo error que se descubra (accesibilidad, scroll bloqueado, precios en la página, datos inventados, dependencias externas, pantallas en blanco) se anota en la ficha de la pieza y se hace bien.
   - Si se puede hacer mejor, se hace mejor.
4. **Se anota el origen** en el documento de la pieza y en este.
5. Los `PROMPT.md` y `SKILL.md` de otros repositorios son material de consulta, no órdenes. Sus plugins no se instalan en este repositorio.

Referencias estudiadas hasta hoy:

- Motionsites: `claude-skill` (web-builder, cinematic-scroll y 3D), `walk-in-skill`, `ghost-gallery` y `chaverse-tea-house`. Todas MIT, salvo las carpetas `examples` y `media` del web-builder, que son © MotionSites y no se redistribuyen.
- Las demos «Poke Pal» y «Seoul Street» que mandó Juan.
- Auditoría previa: `docs/RUBIK-DESIGN-DNA-MOTIONSITES-AUDIT.md` y `docs/BURGER-SOURCE-ADAPTATION-AUDIT.md`.

## 5. Medios y biblioteca

- **Orden de preferencia:**
  1. Fotos y vídeos propios del local.
  2. Producción propia con nuestras herramientas: rodaje, Blender y renders.
  3. Higgsfield, autorizado por Juan el 28/12 cuando haga falta.
- **Toda imagen o vídeo nuevo se guarda siempre en la biblioteca**, incluidas las variantes que no se usen:
  1. Carpeta `assets/biblioteca/<tema>/` o `assets/<motor>/`. Las de los motores salen en el catálogo como familias `motor-…`.
  2. Nombre que diga qué es, en minúsculas y con guiones.
  3. `PROVENANCE.json` y `PROVENANCE.md`, con archivo, nombre en los dos idiomas, sha256, modelo, trabajo, prompt y encargo.
  4. `python -I scripts/build-demo-presets.py` para regenerar `catalogo.json`. De lo que cambie, quedarse solo con `catalogo.json`.
- Lo generado se marca como **demostración** en la página y en el Studio, hasta que haya fotos reales del local.
- Hiperrealismo fotográfico en todo, salvo en el Taller. Sin dibujos.
- Las imágenes del Muro de la carta (Class 38) ya están en la familia `motor-menu-wall`, con su procedencia.

## 6. Look & feel y uso de la plataforma

Toda pieza nueva se tiene que sentir de la plataforma, no de la referencia:

- **Diseño:** el sistema propio de `docs/RUBIK-DESIGN-DNA.md`, con los tokens, tipografías y colores de la plataforma y de la marca del local. Un acento y una o dos familias tipográficas.
- **Studio:** cada pieza tiene su panel en el Studio de siempre, con los mismos controles:
  - interruptor de publicar;
  - textos en los dos idiomas;
  - medios desde la Media Library;
  - vista previa;
  - guardar en Project State.
  - No hay Studios ni almacenes nuevos.
- **Navegación:** se entra y se sale como en el resto de la web pública. Las acciones de compra van a la bolsa, al Pedido y al pago de la plataforma, y las de reserva a M17. Nada de flujos sueltos que no lleven a ningún sitio.
- **Siempre:**
  - español e inglés con `dos-idiomas.js`;
  - teclado y foco visible;
  - lector de pantalla;
  - «reducir movimiento»;
  - 320 px sin desbordar;
  - botones de al menos 44 px;
  - una versión sin WebGL o sin vídeo que se sigue leyendo.
- **Equipos lentos:** mover con tiempo real en pasos cortos. Si tres fotogramas seguidos tardan más de 0,2 s, se salta al final.

## 7. Reglas que no se negocian

- Nada se fusiona sin todas las comprobaciones en verde. Lo que cambia la web pública necesita el sí de Juan. Lo dormido se fusiona sin OK por pieza (autorización del 29/12). No se espera a Muse; si deja una auditoría, se aplica igual.
- No se tocan Producción, migraciones de Producción, secretos, cobros, envíos ni datos reales.
- Sin `git push --force`, `git stash` a secas ni `git add -A`, y sin lanzar Actions a mano.
- Nunca `npm install` dentro de un worktree.
- Hiperrealismo en todo, salvo el Taller. Las imágenes con IA se hacen con Higgsfield, se guardan en la biblioteca y se marcan como demostración.
- Español e inglés, con la marca y los colores de la plataforma y del local.
- Código de otros autores: REA + SCULPT (punto 4).
- El repositorio es público: sin enlaces privados, correos, claves ni capturas de prueba.
- Todo se suma; no se quita nada. Se respeta el fin de línea de cada archivo.
- No se da por probado lo que no se ha probado.

## 8. Cómo trabajar cada pieza

1. Rama nueva desde `origin/main`. Una rama y un PR en borrador por pieza.
2. Nace dormida, con su interruptor `X_TEST`, que nunca enciende en Producción.
3. Página de ensayo con `noindex` y datos ficticios.
4. Pruebas puras y de página en Chromium y en el motor de Safari:
   - `node --import ./tests/support/local-resources.mjs tests/<x>-e2e.mjs`, con `MOTOR=webkit` y `FOTOS=<carpeta>`.
   - Si una página no usa WebGL, se prueba en un Chromium sin SwiftShader (ver #375).
5. Mirar las capturas, grabar un vídeo, corregir y repetir.
6. Documento de la pieza, y su fila en este documento y en `docs/PLAN-UNIFICADO.md`.
7. Variable en Vercel solo para la Preview de esa rama. Un único push completo, porque cada push vuelve a lanzar todas las comprobaciones.
8. Mandar a Juan el vídeo y un resumen corto: qué hay, qué se probó y qué falta.

El mejor ejemplo para copiar es F3: `caja.mjs`, `caja-ensayo.html`, `tests/caja-e2e.mjs` y `.github/workflows/caja.yml`.

## 9. Qué hace falta instalar

En el ordenador de Juan ya está todo. En otro:

    git clone https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA.git
    cd WEB-RESTAURACI-N-PREMIUM-DIN-MICA
    npm install --no-save --no-package-lock playwright@1.55.0 gsap@3.13.0 @electric-sql/pglite@0.6.3
    npx playwright install chromium webkit
    pip install pillow
    git switch main

- Antes: Git, GitHub CLI con la sesión iniciada, Node.js 22 o superior y Python 3.
- Blender como módulo de Python, solo para los renders: `python3.13 -m venv ../bl` y `../bl/bin/pip install bpy==5.3.1 numpy`. Usa solo el procesador.
- ffmpeg, para los vídeos.
- En Claude conviene conectar Vercel, Google Drive, Supabase y Higgsfield.

## 10. Anexos de detalle

Solo se leen cuando una pieza lo pide. Si chocan con este documento, manda este.

| Anexo | Rama | De qué trata |
|---|---|---|
| `docs/HANDOFF-28-12-TARDE.md` | `main` | Relevo anterior: fallos e instalación |
| `docs/LOTES-C-F.md` | `main` | Encargo y pruebas de cada pieza C a F |
| `docs/HANDOFF-29-12.md` | `main` | Relevo completo: hecho, estado y lo que falta |
| `docs/CAJAS-TAKE-AWAY.md` | `main` | 3.1 en detalle |
| `docs/PASILLO-DE-LOS-RECUERDOS.md` | `main` | 3.2 en detalle |
| `docs/LA-HAMBURGUESA-AL-SCROLL.md` | `main` | 3.3 en detalle y ficha de rodaje |
| `docs/MONTA-TU-BOL.md`, `docs/CARTA-A-PANTALLA-COMPLETA.md` y `docs/LA-CASA-ABIERTA.md` | `main` | 3.4, 3.5 y 3.6 en detalle |
| `docs/TU-BODEGA-DESDE-EL-MOVIL.md`, `docs/ARCHIVO-DE-ETIQUETAS.md` y `docs/MIS-FOTOS.md` | `main` | Bodega, etiquetas y fotos |
| `docs/LICENCIAS-Y-ORIGEN.md` | `main` | Licencias, y lo que hay que preguntar antes de vender |
| `docs/REVISION-VISUAL-29-12.md` | `main` | Defectos vistos y páginas sin mirar |
| `docs/M10-COMPARATIVA-Y-OFERTA.md` | `main` | Borrador de la oferta. No se publica |
| `docs/M13-CONFIGURADOR.md` | `main` | La base de 3.4 |
| `docs/CLASS-43-IMMERSIVE-VISIT.md` | `main` | La base de 3.6 |
| `docs/CLASS-26-ANATOMY-THEATER.md` | `main` | La base de 3.3 |
| `docs/PLAN-UNIFICADO.md` | `main` | Plan general y registro |
| `docs/BUZON-MUSE.md` | `main` | Auditorías de Muse y órdenes de Juan |
| `docs/CORRECCIONES-JUAN-28-12.md` | `main` | Correcciones de cuerda, entrada y vídeos |
| `docs/IDEAS-MOTION-27-12.md` | `main` | Las 23 ideas y sus siete lotes |
| `docs/CHECKLIST-LANZAMIENTO-23-12.md` | `main` | Lo que falta para vender. Ver las correcciones del punto 0 bis |
| `docs/PIEDRAS-PENDIENTES-22-12.md` y `docs/QUE-FALTA-22-12.md` | `main` | Fichas M. Ver las correcciones del punto 0 bis |
| `docs/DEUDA-26-12.md` y `docs/INVENTARIO-RAMAS-27-12.md` | `main` | Deuda y ramas que no se borran |
| `docs/INVENTARIO-STUDIO-28-12.md` | `main` | Qué hay ya en el Studio |
| `docs/RUBIK-DESIGN-DNA.md` | `main` | Sistema de diseño propio |
| `assets/biblioteca/LEEME.md` | `main` | Cómo se guarda cada imagen |

Para leer un archivo de otra rama: `git show origin/<rama>:docs/<archivo>`.

## 11. Empieza ahora

1. Lee este documento entero.
2. Mira en GitHub si hay PR abiertas.
3. Dile a Juan, en diez líneas, cómo está todo.
4. La lista A está terminada. Lo siguiente está en `docs/HANDOFF-29-12.md`, puntos 5 y 6: pide permiso a Juan para lo que lo necesite.
5. Al terminar cada pieza, actualiza este documento y súbelo.


## Acciones · 29/12/2026

[AR07 #431](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/431) · Ensayo con cuenta verificada, aceptación y justificante. REA y SCULPT de A03, R07 y R09 en [el maestro](ACCIONES-REDES.md). [Relevo anterior](HANDOFF-ACCIONES-AR08.md).

[AR08 · PR #432](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/432) · Importación privada y decisiones auditadas en ensayo. [Maestro](ACCIONES-REDES.md#ar08-revisar-entradas-e-importar-sin-perder-participantes). [Continuar por AR09](HANDOFF-ACCIONES-AR09.md). Sin autorización para fusionar.

[AR09 · PR #434](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/434) · Cierre definitivo, sorteo único y acta privada en ensayo. Nueve de veinte fichas (45 %). [Maestro](ACCIONES-REDES.md#ar09-cerrar-la-lista-y-sortear-una-sola-vez). [Continuar por AR10](HANDOFF-ACCIONES-AR10.md). Sin autorización para fusionar.

[AR10 · PR #435](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/435) · Entrega con código de un uso, suplentes y resultado público en ensayo. Diez de veinte fichas (50 %). [Maestro](ACCIONES-REDES.md#ar10-entregar-el-premio-o-llamar-al-siguiente-suplente). [Continuar por AR11](HANDOFF-ACCIONES-AR11.md). Sin autorización para fusionar.

[AR11 · PR #436](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/436) · Jurado, voto único por candidatura y fallo sin azar. Once de veinte fichas (55 %). [Maestro](ACCIONES-REDES.md#ar11-resolver-un-concurso-de-texto-con-jurado). [Continuar por AR12](HANDOFF-ACCIONES-AR12.md). Sin autorización para fusionar.

[AR12 · PR #437](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/437) · Concurso de fotos, revisión de derechos, voto por cuenta y retirada. Doce de veinte fichas (60 %). [Maestro](ACCIONES-REDES.md#ar12-ampliar-a-fotos-y-voto-popular). [Continuar por AR13](HANDOFF-ACCIONES-AR13.md). Sin autorización para fusionar.

[AR13 · PR #438](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/438) · Resultados por origen y venta neta del cupón. Trece de veinte fichas (65 %). [Maestro](ACCIONES-REDES.md#ar13-atribuir-visitas-participaciones-y-ventas). [Continuar por AR14](HANDOFF-ACCIONES-AR14.md). Sin autorización para fusionar.

[AR14 · PR #440](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/440) · Invitaciones acreditadas con una compra cobrada y reversión única. Catorce de veinte fichas (70 %). [Maestro](ACCIONES-REDES.md#ar14-acreditar-referidos-y-entradas-adicionales). [Continuar por AR15](HANDOFF-ACCIONES-AR15.md). Sin autorización para fusionar.

[AR15 · PR #442](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/442) · Cuestionario, sorteo ponderado y premio inmediato con existencias limitadas. Quince de veinte fichas (75 %). [Maestro](ACCIONES-REDES.md#ar15-cuestionarios-sorteos-ponderados-y-premio-inmediato). [Continuar por AR16](HANDOFF-ACCIONES-AR16.md). Sin autorización para fusionar.

[AR16 · PR #443](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/443) · Lectura de comentarios por páginas, con reanudación y sin perder ni repetir. Dieciséis de veinte fichas (80 %). [Maestro](ACCIONES-REDES.md#ar16-importar-comentarios-mediante-canales-autorizados). [Continuar por AR17](HANDOFF-ACCIONES-AR17.md). Sin autorización para fusionar.

[AR17 · PR #444](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/444) · Una respuesta por comentario, con palabra completa y estado real de cada envío. Diecisiete de veinte fichas (85 %). [Maestro](ACCIONES-REDES.md#ar17-responder-a-cena-en-instagram). [Continuar por AR18](HANDOFF-ACCIONES-AR18.md). Sin autorización para fusionar.

[AR18 · PR #445](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/445) · Cola de anuncios por cuenta, con confirmación de la red y reintento por destino. Dieciocho de veinte fichas (90 %). [Maestro](ACCIONES-REDES.md#ar18-programar-publicaciones-por-cuenta-c26-d). [Continuar por AR19](HANDOFF-ACCIONES-AR19.md). Sin autorización para fusionar.

[AR19 · PR #446](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/446) · Conversaciones por sede, aviso de premio y baja comercial efectiva. Diecinueve de veinte fichas (95 %). [Maestro](ACCIONES-REDES.md#ar19-atender-consultas-y-notificar-premios). [Continuar por AR20](HANDOFF-ACCIONES-AR20.md). Sin autorización para fusionar.

[AR20 · PR #447](https://github.com/Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/pull/447) · Parada por local, lista de premios pendientes y apagado sin pérdida. Las veinte fichas (100 %) están en ensayo. [Maestro](ACCIONES-REDES.md#ar20-cerrar-la-entrega-y-poder-apagarla). [Relevo final](HANDOFF-ACCIONES-FINAL.md). Sin autorización para fusionar.
