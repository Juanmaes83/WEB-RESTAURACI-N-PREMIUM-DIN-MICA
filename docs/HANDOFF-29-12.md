# Relevo completo · Food Studio · 29/12/2026

> **Lo que falta ya no se lleva aquí.** Está todo en [`DOCUMENTO-UNICO.md`](DOCUMENTO-UNICO.md), que manda sobre este. Este queda como anexo: qué se hizo, módulo a módulo. Sus puntos 5, 6 y 10.2 son la foto del 29/12.

Qué hemos hecho, cómo está todo hoy y qué falta para terminar el proyecto.

- **Este documento es la foto del 29/12.** El que se mantiene al día y manda es [`PROMPT-MAESTRO-28-12.md`](PROMPT-MAESTRO-28-12.md).
- Está contrastado con el código de `main`, GitHub, las variables de Vercel y la base de ensayo. Lo que no se ha podido comprobar está marcado.
- **Dormido** quiere decir: el código está en `main`, solo se enciende en una Preview y el cliente no lo ve.

## 1. En un minuto

- **Food Studio** crea la web, la carta, el QR, los pedidos, las reservas y el club de un restaurante. El local lo cambia todo desde su Studio.
- **Relevo del 29/12, tarde:** desde ahora ejecuta la otra cuenta. **Empieza por el punto 10:** ahí están la cola y el texto para pegar.
- **Todo lo hecho está subido.** En `main` desde el 29/12, con el sí de Juan: la #407 (un fallo de Mis fotos en Safari) y la #404 (envío de pedidos al TPV, apagado). La #410 quitó de una prueba de la carta un golpe de rueda de más en Safari.
- **Casi todo lo que se puede construir sin decisiones de Juan está construido.** Pero casi todo está dormido.
- **Hoy no se puede vender.** Faltan nombre, legal, cobro real y un primer local.
- **El encendido por local ya está construido (29/12, con el «Sí, empieza» de Juan).** Un módulo se enciende en Producción solo en el local que nombre la lista `MODULES_BY_RESTAURANT`. La lista está vacía: no hay nada encendido. En `main` desde #402 (`cff9bb93`). Ver [`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md).
- **Ninguno de los lotes nuevos se ha visto en un móvil, una tableta o una televisión de verdad.**

## 2. Qué ve hoy un cliente

En la web pública, `https://restaurant-class20-review.vercel.app`:

- La portada con sus motores, la carta, The Table y el Studio.
- Desde el 29/12: GSAP servido desde casa, la cinta sin parpadeo y once defectos visuales corregidos (#392, #395 y #397).
- **Un solo local de prueba**, «Casa Prueba M01», puede cobrar pedidos con **Stripe en modo de prueba**. El 21/12 se hizo un pedido completo: pago, cocina y recogida.
- Las altas de cuentas nuevas se dejaron cerradas el 21/12.

Los módulos dormidos no se ven.

## 3. Lo que hemos hecho

### 3.1 La base

| Área | Qué hay | Estado |
|---|---|---|
| Studio | 42 secciones, cuentas, proyectos, Media, Biblioteca, 37 ejemplos, mapa, redes, WhatsApp, SEO y copias | Funciona |
| Motores visuales | Los de la carta y la portada: órbita, cinta, plato en capas, muro, visita inmersiva, bodega, recuerdos y más | Funcionan |
| Pedidos (FS01 a FS18) | Catálogo, bolsa, presupuesto, pago, cocina, seguimiento, clientes, club, panel, contacto y fotos | Encendido para el local de prueba. El club no se ha probado en Producción |
| FS19, asistente del equipo | Solo el contrato, sin IA | Sin construir |
| Cuota mensual a los locales | Alta, impago, devolución, cancelación y renovación | Probado en Stripe de prueba |
| Permisos por persona | Dueño, editor y publicador (#257) | Dormido |
| Publicar y volver atrás | Ensayo aislado (#196). El servidor todavía no lo usa | Solo preparado |

### 3.2 Módulos para el local, dormidos

La columna «Base» dice si su tabla o función ya está en la base de **ensayo**. En Producción no hay constancia de que se haya aplicado ninguna.

| Módulo | Interruptor | Archivo SQL (`supabase/candidates/`) | Base |
|---|---|---|---|
| QR por mesa y hoja A4 (M03) | `RESTAURANT_QR_TEST` | `restaurant_qr_codes` | Sí |
| Mesa que pide ayuda (M08) | `RESTAURANT_QR_TEST` | `restaurant_table_calls` | Sí |
| Alta desde la foto de la carta (M04) | `M04_TEST` | No necesita | — |
| Caritas en la opinión (M07) | `M07_TEST` | No necesita | — |
| Repetir pedido (M09) | `M09_TEST` | No necesita | — |
| Configurador de platos (M13) | `CONFIGURADOR_TEST` | No necesita | — |
| Club que vuelve (M06) | `CLUB_REPEAT_TEST` | `club_repeat` | Sí |
| Alta al club desde el QR (M06) | `CLUB_ALTA_QR_TEST` | `club_qr_join` | Sí |
| Volver a invitar (M18) | `REACTIVATION_TEST` | `customers_reactivation` | Sí |
| Resumen semanal (M20) | `WEEK_SUMMARY_TEST` | `owner_week` | Sí |
| Libro de reservas (M17) | `RESERVATIONS_BOOK_TEST` | `restaurant_reservations` | Sí |
| Reservar desde la web (M17) | `RESERVAS_PUBLICAS_TEST` | `restaurant_reservations_public` | Sí |
| Lista de espera (C05) | `WAITLIST_TEST` | `restaurant_waitlist` | Sí |
| Alérgenos firmados por cocina | `RESTAURANT_KITCHEN_REVIEW_TEST` | `restaurant_kitchen_reviews` | Sí |
| Equipo y permisos | `EQUIPO_TEST` | `restaurant_project_roles_reviewed` | Versión del 21/12, sin la regla nueva de nombres de foto |
| Studio móvil | `STUDIO_MOVIL_TEST` | `restaurant_mobile_studio` | Sí |
| Tu bodega desde el móvil | `BODEGA_MOVIL_TEST`, y el del Studio móvil | No necesita más | — |
| Pregúntale a tu restaurante | `INSIGHTS_TEST` | `owner_insights` | Sí, desde el 29/12 |
| Celebraciones y Tu fiesta | `CELEBRACIONES_TEST` | `restaurant_celebrations` y `restaurant_party_quotes` | Sí, desde el 29/12 |
| La entrada, cuando se guarda como resguardo | `ENTRADA_CUERDA_TEST` | `restaurant_ticket` | Sí, desde el 29/12 |
| Mis fotos en la cuenta | `FOTOS_NUBE_TEST` | `restaurant_photos` | Sí, desde el 29/12 |
| Respuestas con datos publicados (M12) | `ATENCION_RESPUESTAS_TEST` | No necesita | — |
| Unión con Atención 24/7 | `ATTENTION_SYNC_TEST` | `attention_sync` | Sí |
| Servicios «En desarrollo» | `SERVICIOS_TEST` | `food_studio_service_demand` | Sí |

### 3.3 Escaparate, dormido

Estas piezas no necesitan tablas nuevas, salvo la pizarra de Momentos (`restaurant_board`), que ya está en la base de ensayo, y el resguardo de La entrada, que sale arriba.

| Pieza | Interruptor | PR |
|---|---|---|
| 19 portadas y Momentos (lotes 1 a 6 y Un Solo Mantel) | `HEROES_WOW_TEST` | Entre #324 y #369 |
| Carta Viva, con cinco pieles; la última, Atelier | `CARTA_POP_TEST` | #342 y #390 |
| Katana Viva | `KATANA_TEST` | #368 |
| Home comercial | `HOME_COMERCIAL_TEST` | #367 |
| Vídeo de tus platos y La reseña en escena | `VIDEO_PLATOS_TEST` | #371 y #373 |
| La entrada y La cuerda de los recuerdos | `ENTRADA_CUERDA_TEST` | #372 y #383 |
| Taller de Animaciones, el único sitio con dibujo | `TALLER_TEST` | #374 |
| La pantalla del local y Mientras esperas | `SALA_TEST` | #376 |
| El carné vivo | `CARNE_TEST` | #378 |
| La caja que se abre, ocho envases | `CAJA_TEST` | #379 |
| El sumiller de tres preguntas | `SUMILLER_TEST` | #380 |
| La rueda de los años | `RUEDA_TEST` | #381 |
| El tocadiscos de las noches | `TOCADISCOS_TEST` | #382 |
| El pasillo de los recuerdos | `PASILLO_TEST` | #385 |
| La hamburguesa al scroll | `HAMBURGUESA_TEST` | #386 |
| Monta tu bol | `BOL_TEST` | #387 |
| La carta a pantalla completa | `CARTA_PANTALLA_TEST` | #388 |
| La casa abierta | `CASA_ABIERTA_TEST` | #389 |
| El archivo de etiquetas | `ARCHIVO_ETIQUETAS_TEST` | #393 |
| Hoja de visita con precio provisional | `VISITA_TEST` | Lote C, 22/12 |
| Páginas de ensayo de reservas | `RESERVAS_ENSAYO_TEST` | Lote D, 22/12 |

### 3.4 Lo último, 28 y 29/12

1. Lotes B a H: revisados por Juan y fusionados dormidos.
2. Hamburguesa, caja, bol, carta a pantalla completa, casa abierta, Atelier, segunda parte de la bodega, archivo de etiquetas y Mis fotos: fusionados dormidos con la autorización del 29/12.
3. Repaso visual de los motores: nueve defectos corregidos (#395) y dos remates (#397), ya en la web pública.
4. Registro de licencias: [`LICENCIAS-Y-ORIGEN.md`](LICENCIAS-Y-ORIGEN.md).
5. Borrador de tabla comparativa y oferta: [`M10-COMPARATIVA-Y-OFERTA.md`](M10-COMPARATIVA-Y-OFERTA.md).
6. Apagadas ocho variables de Preview que sobraban de ramas ya fusionadas.

## 4. Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Código bueno | `main` |
| Las piezas nuevas juntas, para mirarlas | Rama `review/escaparates-todo`, página `revision.html`. No se fusiona nunca |
| Demo para inversores | Rama `demo/inversores-23-12`. No se borra |
| Todo encendido, foto del 27/12 | Rama `demo/todo-junto-27-12`. No se borra |
| Webhook de prueba de facturación | Rama `ensayo/facturacion-23-12`. No se borra |
| Textos legales y cookies | Rama `feat/legal-cookies-calc`, con 9 datos por rellenar |
| Ficha 61, sonido ambiente | Rama `claude/ficha-61-ambiente-sonoro`, aplazada |
| Imágenes, música y sonidos | `assets/biblioteca/`, con `catalogo.json` y su procedencia |
| Auditorías de Muse y órdenes de Juan | [`BUZON-MUSE.md`](BUZON-MUSE.md) |
| Documentos privados | Repositorio privado de Juan. Nunca aquí |

**Bases de datos.** Hay tres: la de Producción, la de ensayo y la de Atención 24/7. La conexión de Claude solo llega a las dos últimas. Lo que se dice aquí de la de Producción sale del registro del 21/12 ([`M01-PRODUCCION.md`](M01-PRODUCCION.md)): las 18 migraciones de `supabase/migrations/`, aplicadas.

**Lo que no está subido, a propósito:** ensayos locales cuyos arreglos ya están en `main`, un guion de ensayo del 22/12, capturas de prueba y una nota con un enlace privado. No es trabajo perdido.

## 5. Lo que falta para terminar

### 5.1 Trabajo técnico de Claude

| Nº | Qué | Por qué | Necesita a Juan |
|---|---|---|---|
| 1 | **Encendido por local: construido** ([`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md)). Lista vacía | Queda quitar la palabra «ensayo» de la dirección en la tienda, los platos para montar y los alérgenos firmados, antes de venderlos | Su sí para encender cada módulo en cada local |
| 2 | Base de ensayo: los cinco SQL que faltaban, **aplicados el 29/12** con el sí de Juan. Queda rehacer el de permisos por persona | Las piezas ya se pueden ensayar con datos ficticios. Ensayadas en una Preview el mismo día: ver 10.3 | Sí, permiso para el de permisos |
| 3 | Pasar a migración de Producción cada SQL que se vaya a vender | Se hace módulo a módulo | Sí, permiso |
| 4 | Conectar publicar y volver atrás (#196) | El piloto pide retirar un error en menos de un minuto | Sí, permiso |
| 5 | Páginas legales y banner de cookies | Rellenar los datos, quitar «borrador» y separar la calculadora | Sí, datos |
| 6 | Pasar la web, Stripe y los QR al dominio nuevo | Depende del nombre. **Visto el 29/12, leyendo el código y sin probar:** con el dominio propio de un local, la página no sabe de qué local es, porque lo busca en la dirección (`restaurantSite`) y ahí no aparece. Hay que arreglarlo antes de usar dominios de clientes | Sí, dominio |
| 7 | Franja horaria y entrega en el pago, y canje de puntos | Cierra los pedidos y el club | Sí, permiso |
| 8 | Pedir desde la mesa (M09) | Falta el modo «en mesa» en la base | Sí, permiso |
| 9 | Avisos de reserva: confirmar, recordar y cancelar | Necesita canal de aviso y textos legales | Sí, decisión |
| 10 | Música propia en el tocadiscos | Falta su migración | Sí, permiso |
| 11 | Fotos reales en los ejemplos «DEMO» | Reutilizan las de otra marca de muestra | Sí, fotos |
| 12 | Letras servidas desde casa | Google Fonts recibe la dirección del visitante. Conviene cerrarlo antes de publicar lo legal | Sí, cambia la web pública |
| 13 | Bajar el gasto de comprobaciones y ordenar ramas viejas | Propuesta en [`DEUDA-26-12.md`](DEUDA-26-12.md) | Sí, OK |

El primero está hecho, y del segundo solo queda el de permisos.

**Del documento de repositorios de Juan (36 enlaces y 67 copias, revisados el 29/12).** Está evaluado, no construido:

| Tema | Cómo está |
|---|---|
| VeriFactu | Food Studio no emite facturas. Se eligió conectar con el TPV adaptado del local. No hay ninguno real conectado |
| TPV | Devoluciones (#401) y parejas de productos (#403), en `main`. Envío de pedidos web (#404), en `main` y apagado. Ronda de reintentos y correo al dueño: hechos, apagados y sin programar. Todo con datos ficticios |
| Factura o tique de lo pagado en la web | Sin resolver si el local no tiene un TPV que lo reciba |
| Bodega desde el móvil | Construida y dormida. Falta probarla con unas 30 botellas, un iPhone y un Android |
| Tarjeta de sellos, sorteo, ruleta y rasca y gana | Sin empezar. El libro de puntos ya existe |
| Apple y Google Wallet | Sin empezar. Hacen falta las cuentas de Juan |
| Señal por no presentarse | Reglas hechas y cobro simulado. Faltan el cobro real y el recordatorio |
| Open Food Facts | En uso para la bodega. Falta guardar las respuestas: su límite lo comparten todos los locales |

### 5.2 Lo que solo puede hacer Juan

1. **Nombre y dominio.** Hoy conviven Food Studio, Restaurant Studio y Rubik. Mirar que la marca esté libre.
2. **Legal.** Nueve datos: marca, dominio, titular, NIF, domicilio, correo, teléfono, juzgados y plazo de responsabilidad. Un abogado que lo revise y un contrato de tratamiento de datos por local.
3. **Local piloto.** Su conformidad por escrito, alérgenos firmados por su cocina, de 3 a 5 fotos de su carta y quién da soporte.
4. **Oferta.** Precio, IVA, permanencia y qué entra en cada plan. Hoy 29, 49 y 79 € al mes, provisional.
5. **Stripe real.** Cuenta verificada y claves pegadas por Juan en Vercel. Claude no introduce datos bancarios ni claves.
6. **WhatsApp e Instagram de empresa.** Sin ellos, Atención 24/7 no se puede probar con clientes.
7. **Seguridad.** Repositorio privado, renovar el acceso de paso de Vercel y activar en Supabase la protección de contraseñas filtradas.
8. **Licencia de GSAP.** No es MIT. Escribir a GSAP antes de vender.
9. **Fotos de ejemplo de LÚMINA.** Confirmar el permiso o cambiarlas.

El detalle paso a paso está en [`CHECKLIST-LANZAMIENTO-23-12.md`](CHECKLIST-LANZAMIENTO-23-12.md). Esa lista da por abiertas #196 y #257, que ya entraron.

### 5.3 Preguntas abiertas para Juan

| Pregunta | Propuesta de Claude |
|---|---|
| ¿Reabrimos el PDF para la imprenta y la caja de desayuno? | Después del primer local |
| ¿Hacemos un muro de reseñas en la web? | Después del primer local |
| ¿Cómo es la oferta del piloto? | 30 días gratis y un solo local |
| ¿The Table y «Monta tu plato» entran en el Studio? | Decidirlo con el primer local |
| Canvas de marketing y empresa: ¿qué zona y qué tipo de local? | Sin eso no se empieza. Va en privado |

### 5.4 Lo que falta probar de verdad

- [ ] Los lotes nuevos en iPhone, Android, tableta y televisión.
- [ ] Firefox y un lector de pantalla.
- [ ] Un QR de mesa y el de la caja, leídos con la cámara de un móvil.
- [ ] La hoja A4 impresa.
- [ ] 30 botellas reales, y el Excel y la carta de vinos de un local.
- [ ] El lector de cartas con cartas reales, y fotos HEIC de iPhone.
- [ ] Mis fotos con una cuenta real.
- [ ] Un pedido de principio a fin con la caja y con el bol.
- [ ] El club en Producción, cuando se abran las altas.
- [ ] Los paneles del Studio con la sesión de un dueño, y permisos en dos aparatos.
- [ ] Las páginas que sin datos solo enseñan un aviso: reservas, cuenta, espera, seguimiento, mesa y otras. Lista en [`REVISION-VISUAL-29-12.md`](REVISION-VISUAL-29-12.md).

### 5.5 Aparcado

- Captar locales (M11): después del piloto. Canales que traen reservas (M19): espera las cuentas de empresa.
- Dominio a nombre del local (M21 y C09): solo diseño, hasta elegir proveedor.
- El Hilo de Humo y El Escaparate que Obedece: esperan fotos y decisiones.
- Sonido ambiente (ficha 61) y buscador de modelos de NVIDIA: aparcados por Juan.
- Asistente del equipo (FS19): sin decidir.
- Referencia «Barritas»: el enlace que llegó da error 404. Hace falta el bueno.

## 6. El orden para terminar

Propuesta de Claude. Cada etapa tiene un final que se puede comprobar.

| Etapa | Qué se hace | Terminada cuando |
|---|---|---|
| **1 · Preparar** | Encendido por local, vacío (hecho). Mirar todo en un móvil real | En ensayo se enciende un módulo a un solo local, y otro local no lo ve |
| **2 · Base legal** | Nombre, dominio, datos legales, abogado y letras desde casa | Las páginas legales están publicadas sin «borrador» |
| **3 · Primer local** | Web, carta, QR y alérgenos, sin cobrar | El local hace diez cambios solo, y un error se retira en menos de un minuto |
| **4 · Cobrar** | Stripe real y oferta cerrada | Un local paga su primera cuota real |
| **5 · Crecer** | Encender módulos de uno en uno: reservas, club, bodega y escaparate | Cada módulo, probado en un local antes de ofrecerlo |
| **6 · Vender** | Captación, WhatsApp y canales | Después del piloto, nunca antes |

Para dar **por terminada la primera versión**, propongo este listón: un local real usa la web, la carta y el QR, paga su cuota y sabe a quién llamar. Los demás módulos son crecimiento, no condición. Lo decide Juan.

## 7. Decisiones tomadas, con su porqué

| Decisión | Por qué |
|---|---|
| Todo nace dormido | Se avanza sin riesgo para la web pública |
| No se espera a Muse (28/12). Sus auditorías se aplican igual | Para no parar el trabajo |
| Desde el 29/12 se fusiona dormido y en verde, sin OK por pieza | Autorización de Juan. **No** cubre cambios en la web pública |
| Hiperrealismo en todo, salvo en el Taller | Orden de Juan |
| Español e inglés en cada pieza, con la imagen de la plataforma | Orden de Juan del 28/12 |
| Las reseñas se tratan igual, buenas o malas | Google prohíbe filtrarlas |
| Los precios los calcula el servidor | No se pueden alterar desde la página |
| El sumiller solo recomienda vinos publicados | No inventa. Si no hay, manda al sumiller de sala |
| La máquina nunca confirma alérgenos | Los firma la cocina |
| La entrada tiene las dos opciones al romperse | Lo eligió Juan |
| Código de otros: entenderlo y rehacerlo | Licencias, y no heredar sus fallos |

## 8. Caminos que no hay que repetir

- **Dos renders de Blender a la vez:** agotan la memoria.
- **`npm install` dentro de una carpeta de trabajo:** vacía el `node_modules` común.
- **Borrar una carpeta de trabajo con el enlace a `node_modules` puesto:** borra el original.
- **Probar con SwiftShader páginas que no usan WebGL:** se atascan (#375).
- **Medir un hueco una sola vez al cargar:** falla si la letra llega tarde. Se usa `ResizeObserver` con `border-box` (#397).
- **Traer a tu rama un PR que aún no está en `main`:** cuando ese PR se fusiona, GitHub ve un choque que no existe y hay que repetir todas las comprobaciones (#402). Mejor esperar a que esté en `main` y traer `main`.
- **Un módulo nuevo del servidor** se añade a `FLAGS` en `server/encendido.mjs` y pregunta con `moduleOn(interruptor, local)`. Si no, falla `tests/encendido-por-local.mjs`.
- **Medir posiciones a mitad de la animación de entrada:** da falsos fallos.
- **Muchos push pequeños a una PR:** cada uno relanza todas las comprobaciones.
- **USDCraft de NVIDIA:** su comida parece de plástico.
- **#255 (dominios):** cerrada sin fusionar. Se rehace con M21, no se rescata.

## 9. Reglas para quien siga

1. Hablar a Juan en español, con frases cortas. Ser crítico y no dar por probado lo que no se ha probado.
2. No tocar Producción, migraciones, secretos, cobros, envíos ni datos reales sin su orden.
3. Todo cambio en la web pública necesita su sí.
4. Todo se suma. Antes de construir, mirar en el código qué existe.
5. Una rama y una PR en borrador por pieza, con su `X_TEST`. Se fusiona de una en una y con todo en verde.
6. Sin `git push --force`, `git stash` a secas ni `git add -A`. No lanzar Actions a mano.
7. El repositorio es público: sin claves, correos, enlaces privados ni capturas de prueba.
8. Toda imagen va a la biblioteca con su procedencia. Higgsfield no tiene créditos y no se compran.
9. Cada pieza: español e inglés, 320 px, teclado, sin movimiento, Chromium y motor de Safari.
10. Al cerrar una pieza, actualizar el documento único y decir a Juan qué debe mirar.

## 10. Relevo a la otra cuenta

Orden de Juan del 29/12: la otra cuenta sigue con todo lo que falta. La ventana anterior deja de construir.

### 10.1 Qué hace falta en esa cuenta

- El repositorio `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA` y `gh` con sesión. La instalación está en el punto 9 del [documento único](PROMPT-MAESTRO-28-12.md).
- Las conexiones de Vercel y de Supabase, si va a ensayar. La de Supabase que se ha usado llega a la base de ensayo y a la de Atención 24/7, **no a Producción**.
- Lo privado no está aquí: el documento de repositorios, el de trabajo común y las notas del canvas. Juan los comparte a mano.
- Una sola ventana trabajando cada vez sobre las mismas piezas.

### 10.2 La cola, en orden

**A. Se puede hacer ya, dormido y en verde**

| Orden | Qué | Terminado cuando |
|---|---|---|
| 1 | **#404, enviar al TPV los pedidos de la web.** Hecho el 29/12: 119 comprobaciones en verde, en `main` (`472e9cca`) y apagado. Detrás va la ronda de reintentos y el correo al dueño, en `servidor/tpv-ronda`, con el sí de Juan al correo | La ronda, en verde y en `main`, apagada y sin programar |
| 2 | **Lo que falte del ensayo de los cinco módulos** (10.3) | Cada módulo, probado con la sesión de un dueño |
| 3 | **Guardar las respuestas de Open Food Facts.** Construido el 29/12, dentro de la bodega desde el móvil, que sigue dormida. Tope de 12 salidas por minuto entre todos los locales. Falta aplicar `product_lookups.sql` (preguntar antes) y el correo de contacto, que da Juan: variable `OFF_CONTACT` | Una segunda lectura del mismo código no sale a la red: probado, 11 comprobaciones |
| 4 | **Dominio propio de un local.** La página no sabe de qué local es, porque lo lee de la dirección | Un dominio de prueba abre su local sin nada en la dirección |
| 5 | **Quitar «ensayo» de las direcciones** de la tienda, los platos para montar y los alérgenos firmados | El cliente no ve esa palabra y todo sigue dormido |
| 6 | **Tarjeta de sellos**, encima de `reward_moves`. No crear otro libro de puntos | Dormida, con el canje comprobado en el servidor |
| 7 | **Sorteo, ruleta y rasca y gana.** Primero el sorteo en el servidor; el dibujo no decide nada | Dormido. No se enciende sin la gestoría |
| 8 | **Recordatorio de reserva**, sin enviar nada de verdad | Probado con un envío simulado |
| 9 | tesseract.js servido desde casa | El lector de cartas no pide nada a jsDelivr |

**Producción después de cada fusión.** 29/12, 11:10 UTC, con la #404 y la #410: desplegada en `1732fda2` y sin `MODULES_BY_RESTAURANT`, así que ningún módulo dormido se enciende. Mirado en las variables de Vercel; la web pública no se ha recorrido.

El 6 y el 7 salen del documento de repositorios de Juan. Código propio, no copiado. Antes de cada una, mirar qué existe.

**B. Hay que preguntar a Juan antes**

- Rehacer los permisos por persona en la base de ensayo. Preparado en `supabase/candidates/restaurant_project_roles_reviewed.up.sql`.
- Aplicar en la base de ensayo la tabla de la #404, `pos_outbound.sql`. Usar la versión que lleva la ronda, que añade dos columnas y tres funciones.
- Encender cualquier módulo en Producción, y en qué local.
- Cualquier cambio en la web pública, como servir las letras desde casa.
- Cualquier migración de Producción.

**C. Espera un dato de Juan.** No se inventa ni se decide

- Qué TPV y qué versión usan los dos locales, y su declaración de VeriFactu.
- Cuentas de Apple y Google para Wallet, y las de WhatsApp e Instagram.
- Nombre, dominio, datos legales, gestoría, oferta y Stripe real.
- Imprenta y caja de desayuno, muro de reseñas y canvas de marketing.

### 10.3 Ensayo de los cinco módulos, 29/12

Hecho en una Preview, con los módulos encendidos por la lista en un solo local de ensayo. En otro local, los cinco salen apagados.

| Módulo | Probado en la web, como cliente | Probado solo en la base | Falta |
|---|---|---|---|
| **Tu fiesta** | Carta, importe calculado por el servidor aunque se mande otro, sala pequeña rechazada, guardar y volver a ver. Otro local no lo ve | | Configurarla desde el Studio |
| **El Libro de tu Celebración** | Código malo rechazado, código bueno abre, foto sin pase rechazada, portada en 390 px | Crear el libro como dueño. Otra persona no puede crear ni ver | Fotos de verdad y el panel del dueño |
| **La entrada** | Reservar, ver la entrada, romperla y repetir sin cambios. Con otra clave o en otro local, no sale | | El otro modo, en el que romperla confirma la reserva, y el dibujo de la entrada en esa página |
| **Pregúntale a tu restaurante** | Sin sesión, o con una falsa, cerrado | Guardar costes y leer, con cero ventas | Verlo con ventas y con la sesión del dueño |
| **Mis fotos** | Encendido solo en su local | El dueño apunta, cambia y quita una foto con el archivo ya subido. Otra persona, no. Nadie la borra del todo | Subir una foto de verdad desde dos aparatos |

- **No se ha entrado con la cuenta del dueño.** Los locales de ensayo son de una cuenta real de Juan. La parte del Studio la prueba Juan, o quien siga con Juan delante.
- **Un aviso.** La primera llamada a `/api/pos` falló una vez: Vercel cortó el arranque de la función («Application initialization timed out»). Las siguientes respondieron bien. Un TPV real tiene que reintentar si le pasa. Conviene mirar cuánto tarda en arrancar.
- Datos ficticios borrados. La variable `MODULES_BY_RESTAURANT` de esa rama está en `0`. Producción no se ha tocado.

### 10.4 Texto para pegar en la otra cuenta

> Continúas el desarrollo de Food Studio, de Juan. Háblale en español, con frases cortas. Sé crítico y honesto: no des por probado lo que no se ha probado.
>
> 1. Abre el repositorio `Juanmaes83/WEB-RESTAURACI-N-PREMIUM-DIN-MICA`, rama `main`, al día.
> 2. Lee enteros `docs/HANDOFF-29-12.md` y `docs/PROMPT-MAESTRO-28-12.md`. Si chocan, manda el segundo. Las reglas están en el punto 9 del primero.
> 3. Mira en GitHub las PR abiertas y dile a Juan en diez líneas cómo está todo.
> 4. Sigue la cola del punto 10.2, bloque A, por orden y de una en una. Una rama y una PR en borrador por pieza, dormida con su `X_TEST`. Tienes permiso para fusionar lo dormido cuando todas las comprobaciones estén en verde.
> 5. Lo del bloque B, pregúntalo antes. Lo del bloque C, no lo decidas tú.
> 6. No toques Producción, migraciones, secretos, cobros, envíos ni datos reales. No enciendas nada en `MODULES_BY_RESTAURANT` sin su sí.
> 7. Después de cada fusión, comprueba que Producción sigue apagada y apúntalo en los documentos.
> 8. Si algo te bloquea, anótalo y pasa a lo siguiente.
