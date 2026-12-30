# Food Studio · Documento único

**Aquí está todo lo que falta. No hay otra lista.** Al día a 30/12/2026.

- Los demás documentos son anexos: explican el detalle o cuentan la historia. Si alguno choca con este, manda este.
- Lo pendiente se apunta, se cambia y se tacha **solo aquí**, en la misma PR que lo resuelve.
- Cada pendiente tiene un código (V1, C3, J5…). Se usa para hablar de él.
- **Dormido** quiere decir: el código está en `main`, solo se enciende en una Preview y el cliente no lo ve.
- El repositorio es público. Aquí no van claves, correos, enlaces privados ni datos de empresa.

## 1. Dónde estamos

**La construcción va muy por delante de la venta.** La web, la carta, el Studio y los pedidos funcionan. Hay 64 módulos en `main` (66 en esta rama, 67 con la segunda parte de Codex) que se pueden encender local a local, y todos están dormidos. Aun así, hoy no se puede vender: falta nombre, legal, cobro real y un primer restaurante.

| Parte | Cómo está | Qué la frena |
|---|---|---|
| Web, carta y Studio | Funcionan | Publicar y volver atrás en un minuto está ensayado, pero sin conectar (V6) |
| Pedir y pagar | Encendido para un solo local de prueba, con Stripe de prueba | Stripe real (V8) |
| Cuota mensual a los locales | Probada en Stripe de prueba | Stripe real y precio (V7, V8) |
| Los módulos por local | Dormidos y con pruebas | Tu sí, su tabla en Producción y una prueba de verdad (apartado 6) |
| TPV y VeriFactu | Devoluciones, parejas de productos y cola de envío, hechas con datos ficticios | Saber qué TPV usa el local (J1) |
| Legal y cookies | Escrito en borrador, en `feat/legal-cookies-calc` | Nueve datos y un abogado (V2, V3) |
| Portada comercial de Food Studio | Hecha y dormida | Hoy la dirección pública abre la web de muestra LÚMINA, que se presenta como «prototipo educativo» (V9) |
| Pruebas reales | **Nada de lo nuevo se ha visto en un móvil, tableta o televisión de verdad** | Alguien con los aparatos (apartado 5) |

**Tres fallos que solo salían en Safari, corregidos el 30/12 antes de fusionar:** en la invitación, lo que el dueño escribía encima se perdía; en «El chef que lee tu mente», las cartas se salían 2 px a 390; y la campana de plata animaba la sombra y cerraba la página en el WebKit de Linux. Para probar Safari sin esperar a GitHub: la imagen oficial de Playwright 1.55 trae el mismo motor.

**Abierto ahora en GitHub, y en este orden (30/12):**

1. **Acciones, 20 fichas (#456).** **Fusionada el 30/12, dormida** (`558eaeba`). Las PR #425 a #447 son sus piezas sueltas: ya van dentro.
2. **Juegos con tu carta (C35), con las piezas de Codex (#457 a #471).** **Fusionada el 30/12, dormida** (`79257485`, #473). Nueve juegos, con el visto bueno visual de Juan.
3. **E1, un evento con un solo enlace.** Juan rechazó el primer diseño. El segundo tiene su visto bueno visual (30/12). Se fusiona dormida, en verde y detrás de la #473.
4. **C9, pedir desde la mesa.** Construida y con el visto bueno visual. Va detrás de la E1.
5. **#474 (Memory Maker y EX13), auditada y apta:** se integra dormida detrás de #473. **Sin auditar:** #475 (Bodas B01, hecha sobre el diseño antiguo de la E1).
6. **Las otras seis piezas de Codex (EX06 y EX08 a EX12).** Entregadas y revisadas. Necesitan datos de otros módulos: club, fotos, recuerdos, celebraciones y eventos. **Auditadas el 30/12. Cuatro conectadas y dormidas** (EX06, EX08, EX11 y EX12) en `experiencias/segunda-parte`, aún sin PR. Visto bueno visual de Juan a las cuatro, en imágenes (30/12). EX09 y EX10 repiten el tocadiscos y se guardan sin conectar. Informe: ver [`AUDITORIA-CODEX-SEGUNDA-PARTE.md`](AUDITORIA-CODEX-SEGUNDA-PARTE.md).

**Auditoría doble.** Juan recorre todo en la Preview `review/escaparates-todo`; Claude hace la suya con Playwright. Luego se comparan y se decide qué se mejora.

**Encendido solo en la Preview de revisión, con permiso de Juan (30/12):** próximas noches, juegos del club y pedir desde la mesa. Las noches y los juegos se abren. Pedir desde la mesa se enciende, pero el local de prueba todavía no está listo para cobrar ahí y la página manda llamar al camarero.

**¿Está bloqueado el proyecto? No.** Faltan datos de Juan y ahora no puede darlos (29/12). Frenan la venta, no la construcción. El reparto completo está en el apartado 4.4.

## 2. Qué es «terminado»

Hay tres metas. Conviene no mezclarlas.

| Meta | Terminada cuando | Dónde está lo que falta |
|---|---|---|
| **1 · Primera venta** | Un restaurante real usa la web, la carta y el QR, paga su primera cuota y sabe a quién llamar | Apartado 3 |
| **2 · Todo lo construido, entregado** | Cada módulo dormido se ha probado en un local de verdad y se puede ofrecer | Apartados 4, 5 y 6 |
| **3 · El plan grande, completo** | Las 70 fichas del plan original están hechas o descartadas | Apartado 7 |

**Propuesta de Claude:** dar el producto por lanzado con la meta 1. La 2 se hace módulo a módulo, con clientes. La 3 se decide ficha a ficha, según lo que pidan los locales. Lo confirma Juan (J8).

## 3. Meta 1: lo que falta para la primera venta

En este orden. **[J]** lo hace Juan. **[C]** lo hace Claude. **[J→C]** Juan decide y Claude lo ejecuta.

| Código | Qué falta | Quién | Terminado cuando |
|---|---|---|---|
| **V1** | Nombre y dominio. Hoy conviven Food Studio, Restaurant Studio y Rubik. Mirar en la OEPM y la EUIPO que la marca esté libre | J | El dominio está comprado a su nombre |
| **V2** | Los nueve datos legales: marca, dominio, titular, NIF, domicilio, correo, teléfono, juzgados y plazo de responsabilidad | J | Claude los puede poner en `legal-config.js` |
| **V3** | Abogado: revisar los textos y preparar el contrato de tratamiento de datos para cada local (RGPD, artículo 28) | J | Los textos tienen su visto bueno |
| **V4** | Publicar lo legal y el aviso de cookies. Antes, servir las letras desde casa: hoy Google recibe la dirección de cada visitante | J→C | Las páginas están publicadas sin «borrador» y la web no pide letras fuera |
| **V5** | Local piloto: conformidad por escrito, alérgenos firmados por su cocina, de 3 a 5 fotos de su carta y sus propias imágenes | J | Hay un local con nombre y fecha de inicio |
| **V6** | Publicar y volver atrás. Conectar lo ensayado en #196 y aplicar en Producción lo que necesite | J→C | Un error se retira en menos de un minuto, y diez cambios seguidos salen iguales en web, QR y carta impresa |
| **V7** | Oferta: precio, IVA, permanencia y qué entra en cada plan. Hoy, 29, 49 y 79 € al mes, provisional. Borrador en `M10-COMPARATIVA-Y-OFERTA.md` | J | Hay una tabla de precios que se puede enseñar |
| **V8** | Stripe real: cuenta verificada, claves pegadas por Juan en Vercel, productos y precios, avisos, reintentos de impago y la cuenta de cobro del local | J→C | Un local paga su primera cuota de verdad |
| **V9** | Portada comercial en la dirección pública, en vez de la web de muestra. Pasar la web, los correos, Stripe y los QR al dominio nuevo | J→C | Quien abre el dominio entiende qué se vende y a qué precio |
| **V10** | Correo del dominio, verificado en Resend y en los accesos de Supabase | J→C | Los avisos y los enlaces de acceso llegan desde la marca |
| **V11** | Soporte: quién atiende, en qué horario y a qué teléfono. Hoja de una página para el local y una hora de formación | J y C | El local sabe a quién llamar |
| **V12** | Seguridad: repositorio privado, renovar el acceso de paso de Vercel, protección de contraseñas filtradas en Supabase y revisar la aplicación externa autorizada el 17/12 | J | Los cuatro puntos, hechos |
| **V13** | Licencias: preguntar por escrito a GSAP si nuestro uso está permitido, y confirmar o cambiar las fotos de ejemplo de LÚMINA | J | Hay respuesta escrita |
| **V14** | Copia y restauración de Producción, ensayada con el local piloto | J→C | Se recupera un local sin tocar a otro |
| **V15** | Encender la cabecera propia de cada local. **Construida y dormida** (#415, 29/12): el enlace de un local sale del servidor con su nombre, sin nada de la muestra, y «Reservar» enseña su teléfono en vez de un formulario que no envía nada. Interruptor: `SITE_HEAD_ENABLED` | J→C | Con el sí de Juan, se comparte un enlace real por WhatsApp y salen su nombre y su foto |
| ~~**V16**~~ | **Hecho y en la web desde el 29/12 (#416), con el sí de Juan.** Lo que el dueño escribe en el Studio del ordenador sale en la web, alérgenos incluidos | J lo mira | Juan cambia un texto y lo ve en la web |
| **V17** | **Al borrar un cliente su cuenta, sus movimientos de puntos se quedan en la base.** Visto el 29/12 al hacer C5. El arreglo está escrito y probado en `supabase/candidates/club_borrado.sql`, sin aplicar en ningún sitio | J→C | Aplicado en ensayo y en Producción: borrar la cuenta borra también sus puntos y sus sellos |

**Qué se puede adelantar sin esperar:** en una Preview, V4 y V9. V6 y V14, con una base en memoria primero y en la de ensayo cuando se pueda llegar a ella (J3). Lo demás empieza por V1.

El paso a paso de lo legal, Stripe, el dominio y WhatsApp está en [`CHECKLIST-LANZAMIENTO-23-12.md`](CHECKLIST-LANZAMIENTO-23-12.md).

## 4. Lo que falta por construir

### 4.1 Claude puede hacerlo ya, dormido

Por orden y de una en una.

| Código | Qué | Cómo está | Terminado cuando |
|---|---|---|---|
| ~~C1~~ | Ronda de reintentos y correo al dueño (TPV) | **Hecho el 29/12:** #411, en `main` | Apagada y sin programar. Programarla es P6 |
| ~~C2~~ | Guardar las respuestas de Open Food Facts | **Hecho el 29/12:** #412, en `main` | Funciona cuando su tabla esté aplicada (P1). El contacto de empresa es J4 |
| ~~C3~~ | Dominio propio de un local | **Hecho el 29/12:** #414, en `main` | Dormido. Falta probarlo con un dominio de verdad (R11) |
| ~~C4~~ | Quitar la palabra «ensayo» de la tienda, los platos para montar y los alérgenos firmados | **Hecho el 29/12:** #418, en `main`, dormido (`TIENDA_TEST`). La portada aún no enlaza a la tienda: se decide con el primer local | El cliente no ve esa palabra y todo sigue dormido |
| **C5** | **Tarjeta de sellos. Fusionada y dormida** (29/12, #419), encima del libro de puntos que ya existe (`reward_moves`). Ver `TARJETA-DE-SELLOS.md` | Visto bueno visual de Juan, en imágenes (30/12). Falta: V17 y una prueba con dos móviles de verdad | El canje se comprueba en el servidor: hecho |
| **C6** | **Sorteo, ruleta y rasca y gana. Aprobados por Juan y dormidos** (29/12, `JUEGOS_TEST`). El servidor sortea; el dibujo no decide nada. Ver [`JUEGOS-DEL-CLUB.md`](JUEGOS-DEL-CLUB.md) | Falta: el visto bueno de la gestoría y aplicar su tabla en la base de ensayo | Dormido. No se enciende sin la gestoría |
| **C7** | **Recordatorio de reserva y señal por no presentarse, simulados. Aprobado por Juan, fusionado y dormido** (30/12, #449, `RECORDATORIO_TEST`). El cliente también puede cancelar su reserva. Ver [`RECORDATORIO-DE-RESERVA.md`](RECORDATORIO-DE-RESERVA.md) | Para enviar de verdad: elegir canal, J3 y M16 | Cancelar una reserva quita su recordatorio: hecho y probado |
| ~~C8~~ | Lector de cartas (tesseract.js) servido desde casa. **Hecho el 30/12:** #450, en `main`, dormido. También lee la etiqueta de la botella. Si se corta la red a mitad, ahora avisa; antes se quedaba pensando | Falta probarlo con una foto hecha con un móvil de verdad | No pide nada a jsDelivr |
| **C9** | **Pedir desde la mesa y pagar en el móvil. En rama y dormida** (30/12, `mesa/pedir-y-pagar`, `PEDIR_MESA_TEST`). Juan decidió el 30/12 que se paga al pedir; no se suma a la cuenta. Sin tablas nuevas. Ver [`PEDIR-DESDE-LA-MESA.md`](PEDIR-DESDE-LA-MESA.md) | Visto bueno visual de Juan el 30/12. Falta una prueba en un móvil de verdad. De momento solo con un local, y sin platos con tamaños o extras | El pedido llega a cocina con su mesa: hecho y probado |
| **C10** | Franja horaria, entrega y canje de puntos en el pago | Sin empezar | El importe lo calcula el servidor |
| **C11** | **Compartir un plato como imagen. Aprobado por Juan y dormido** (30/12, #452, `COMPARTIR_PLATO_TEST`). El cliente toca «Compartir» en la ficha y sale una imagen para historias o WhatsApp, con la marca del local. Sin precio, y con «Imagen orientativa» si la foto no es suya. Ver [`COMPARTIR-UN-PLATO.md`](COMPARTIR-UN-PLATO.md) | Falta probarla en un móvil de verdad | Sale una imagen lista desde el móvil |
| ~~**C12**~~ | ~~Mirar cuánto tarda en arrancar `/api/pos`~~ | **Hecho** (30/12). Un solo corte en siete días. Nuestro código carga en unos 50 ms: no parece la causa, y Vercel no da más detalle. Un TPV puede reintentar sin duplicar, y está escrito cómo en [`INTERFAZ-TPV-56.md`](INTERFAZ-TPV-56.md) | Se conoce la causa, o un TPV puede reintentar sin duplicar |
| **C13** | **Traducción pendiente. Aprobada por Juan y dormida** (30/12, #454, `TRADUCCIONES_TEST`). En «Español e inglés» sale lo que ha cambiado en español y no tiene su inglés al día, con su casilla. Al cambiar un texto en otra sección, avisa ahí mismo. No borra ni traduce nada. Ver [`TRADUCCION-PENDIENTE.md`](TRADUCCION-PENDIENTE.md) | El Studio del móvil no avisa todavía | El dueño sabe qué le falta por traducir |
| **C14** | Repasar los textos de muestra que quedan en el código: «Demo académica», «después del sol», el teléfono de ejemplo y «prototipo educativo» | Visto el 29/12 | Ningún local puede publicar un texto de LÚMINA. Cambia la web: pide el sí |
| **C15** | **Todo conectado. Fusionado y dormido** (29/12, #420, `ACCESOS_TEST`). La web del local enlaza a sus servicios, y el Studio ordena el negocio en secciones. Ver [`TODO-CONECTADO.md`](TODO-CONECTADO.md) | Visto bueno visual de Juan, en imágenes (30/12). Falta: probarlo en la página de ensayo | Un comensal llega a todo lo que está listo, y vuelve |
| **C22** | **Ordenar el Studio. Fases 0 y 1 fusionadas y dormidas** (29/12, #421, `STUDIO_ORDEN_TEST`; necesita C15). De 59 secciones sueltas a 6 zonas, con nombres que se entienden y una galería de efectos. Le siguen C23 (abajo), C16 y C24 (textos por dentro) | Ver [`STUDIO-ORDEN.md`](STUDIO-ORDEN.md). Visto bueno visual de Juan, en imágenes (30/12). Falta: recorrerlo en ensayo (parada D14 y siguientes de la guía) | Las 59 a 3 pulsaciones o menos, el censo cuadra (no falta ni se repite nada) y sin jerga |
| **C23** | **Studio fase 2: juntar. Fusionada y dormida** (29/12, #423, el mismo `STUDIO_ORDEN_TEST`). Cada parte de «Pedido» sale sola en su pestaña, nada se pierde a medias, «Día a día» y «Clientes» a todo el ancho, aviso si el contacto no cuadra y paso de «Vinos» al móvil | Ver [`STUDIO-ORDEN.md`](STUDIO-ORDEN.md). Visto bueno visual de Juan, en imágenes (30/12). **«Quién ve qué» no se ha hecho**: hoy en el Studio de ordenador solo entra el dueño. Abrirlo al equipo pide un cambio en la base de datos, con permiso de Juan | No se pierde nada a medias al cambiar de pestaña: probado tecleando en cada grupo |
| **C16** | **Studio fase 3: que se lea. Aprobada por Juan, fusionada y dormida** (29/12, #424, `STUDIO_LEGIBLE_TEST`). Seis tamaños de letra, un gris que se lee y botones de 44 px. Antes, el 42 % de los textos medía menos de 12 px; ahora, ninguno | Ver [`STUDIO-LEGIBLE.md`](STUDIO-LEGIBLE.md). Nada pendiente | Cero textos por debajo de 12 px y de 4,5 de contraste |
| **C24** | **Studio fase 4: que hable claro. Aprobada por Juan, fusionada y dormida** (29/12, #433, `STUDIO_PALABRAS_TEST`). Ni una palabra de programador, todo en español e inglés, y cada casilla con su nombre. Solo cambia lo que se ve: lo que se guarda es idéntico | Ver [`STUDIO-PALABRAS.md`](STUDIO-PALABRAS.md). Siguen solo en español los nombres de las 875 fotos de la biblioteca y el Studio del móvil | Alguien de fuera lo entiende sin preguntar |
| **C17** | **Studio fase 5: tu marca en todas partes. Aprobada por Juan y dormida** (29/12, #439, `MARCA_TEST`). Los colores, el logo y la letra del local en reservar, espera, cuenta, tienda, sumiller, QR, sellos y envases. Es un servicio que se vende | Ver [`TU-MARCA.md`](TU-MARCA.md). Falta el bloque en el Studio del móvil | Cada local se reconoce sin leer su nombre, y siempre se lee |
| **C18** | **Studio fase 6: las reglas de la casa. Hecha** (29/12). Una guía con todo lo aprobado y una prueba de segundos que corre en cada PR. No cambia nada que se vea | Ver [`REGLAS-DE-LA-CASA.md`](REGLAS-DE-LA-CASA.md) | Una pieza sin zona, con jerga, sin inglés o con letra pequeña no pasa |
| **C19** | **Manual de marca del local en una hoja A4. Aprobado por Juan y dormido** (29/12, con C17) | Falta una prueba en papel | Se imprime bien |
| **C20** | `opinion.html` y `espera.html` se salen 26 px en un móvil de 320. Fallo de antes, visto el 29/12 | Páginas ya publicadas: pide el sí | Caben a 320 px |
| **C21** | Un enlace a un local que no existe enseña LÚMINA sin avisar. Y la portada dice «LÚMINA» si el dueño solo cambia el nombre (con C14). Ver [`AUDITORIA-CLAUDE-29-12.md`](AUDITORIA-CLAUDE-29-12.md) | Cambia la web: pide el sí | Ningún cliente ve la marca de otro |
| **C25** | **Cupones.** **Aprobada por Juan y dormida** (30/12, #455, `CUPONES_TEST`). En «Clientes»: código, cuánto descuenta y, si quiere, mínimo, fechas, usos y platos fuera. El servidor lo aplica al publicar la web. No deja crear uno que ponga el pedido a cero. Ver [`CUPONES.md`](CUPONES.md) | Se usa en la tienda, que sigue dormida | El dueño crea un cupón en menos de un minuto y el servidor lo aplica: probado |
| **C30** | **Acciones** (AR01–AR20): promociones, sorteos y concursos. **Diseño aprobado y fusión autorizada por Juan** (30/12, #456). Ver [`AUDITORIA-ACCIONES.md`](AUDITORIA-ACCIONES.md) | Se fusiona dormida, en verde. Para usarla: gestoría, bases legales y sus tablas | Todo en main, apagado, sin perder nada de ninguna parte |
| **C31** | **Carta que reacciona** (encargo «Instagram y X» del 29/12). **Aprobada por Juan y dormida** (30/12, `CARTA_REACCIONA_TEST`): lo agotado deja de pedirse sin recargar, y la ficha ofrece otro plato con su precio y sus alérgenos. Ver [`CARTA-QUE-REACCIONA.md`](CARTA-QUE-REACCIONA.md) | Rondas y dividir la cuenta van con la C9. Que baste con marcarlo, sin publicar, necesita la base | El cliente ve lo que se acaba y otra opción: probado |
| **C32** | **Informe gratuito del local** (mismo encargo). **Aprobado por Juan y dormido** (30/12, `INFORME_LOCAL_TEST`): herramienta de visita con lo que se ve en Google y lo que contesta la IA. Ver [`INFORME-LOCAL.md`](INFORME-LOCAL.md) | Pedirlo desde la portada necesita correo y privacidad; avisar de reseñas nuevas, la conexión con Google | Informe de ejemplo, cada dato con fuente y fecha, y hueco donde falte: probado |
| **C33** | **Confirmar asistencia en un enlace** (mismo encargo). **Aprobado por Juan y dormido** (30/12, `CELEBRACIONES_TEST`): el invitado dice si viene, con cuántos y sus alergias, y el local lo ve en Fiestas. Ver [`INVITACIONES.md`](INVITACIONES.md) | Falta aplicar la tabla en la base de ensayo | El invitado confirma y el local lo ve en el Studio |
| **C34** | **Grupos y eventos — La casa llena**, en cinco lotes. **E1 construida** (30/12): un evento, un enlace y un QR, con plantillas y menú | E1: verde y fusión dormida. E2 a E5 necesitan su sí. Ver [`GRUPOS-Y-EVENTOS.md`](GRUPOS-Y-EVENTOS.md) | Un evento de prueba completo con un solo enlace |
| **C35** | **Experiencias de Codex (EX01–EX12), conectadas a la carta** (decisión de Juan, 30/12). Cada una vale como juego y de verdad: lleva a platos y menús reales, con precio y alérgenos. Ver [`JUEGOS-CON-TU-CARTA.md`](JUEGOS-CON-TU-CARTA.md) | **Primera parte construida y dormida** (`EXPERIENCIAS_TEST`): nueve juegos con seis piezas (EX01 a EX05 y EX07), en la web, en el QR de la mesa y en el Studio. Visto bueno visual de Juan (30/12). Falta: un móvil real y la segunda parte (EX06 y EX08 a EX12), con su diseño aprobado por Juan en imágenes (30/12) y sin auditar. EX09 necesita que Juan aclare de dónde viene la música | Las doce dentro, apagadas, cada una con su sitio en el Studio |
| **C36** | **Segunda generación de Codex (EX13–EX36)**, con Memory Maker y Table Connect (misión de Juan, 30/12). Codex construye en `labs/`; Claude audita e integra. Acuerdos: [`COORDINACION-EX13-EX36.md`](COORDINACION-EX13-EX36.md) | Memory Maker y EX13, «La portada de tu noche» (#474): **auditada, APTO PARA INTEGRACIÓN** en `60c464eb` ([auditoría](AUDITORIA-EX13.md)). **Conectada y dormida** en `experiencias/ex13-integrada`, detrás de la C9. Un cierre que fallaba, corregido (ver la auditoría). Visto bueno visual de Juan a las tres portadas (30/12). Table Connect espera una sola sesión de mesa, común con la C9 | Cada pieza, auditada con su SHA e integrada dormida |
| **C37** | Rescatar dos pruebas que solo están en ramas: permisos con sesiones anónimas (`codex/02-sesiones-revocacion`) y que restaurar un local no toque a otro (`codex/03-consistencia-copia`) | Vistas el 30/12 al comparar las ramas | Corren en `main` |
| **C38** | **El club cuenta poco.** Quien se apunta por el QR no suma puntos, y no se cuentan visitas: por eso «Marcado a Fuego» es solo una vista previa | Sin empezar. Con la base en memoria se puede hacer dormido | Un socio del QR ve subir sus puntos y sus visitas |
| **C39** | Lo que queda de M09: estado separado de barra y cocina, y permiso para guardar el historial | El permiso lo decide Juan con el abogado | El cliente ve cada parte de su pedido |
| **C40** | Terminar Acciones: conexión real con redes, reloj de la cola, borrado por plazo y freno a altas y mensajes abusivos | El freno y el borrado se pueden hacer ya. Redes y reloj, con J5 y su sí | Se puede abrir la participación al público |
| **C41** | **Bodas: 86 ideas.** En el recuento del plan, 33 tenían base, 1 en ensayo y 52 no existían. #477 y #479 piden cambios; #475 y #476 están superadas | Codex corrige. Juan decide si se cierran #475 y #476, y qué ideas entran. Lista en el [mapa](MAPA-INTEGRACION-30-12.md) | Cada idea, hecha o descartada |
| **C42** | EX14 a EX36, Table Connect y LAB01 a LAB05 | Sin construir. Las hace Codex; Claude audita e integra | Cada pieza, integrada o descartada |
| **C43** | QR propio de cada plato (ficha 08). Hoy hay QR de carta y de mesa | Sin empezar | El QR de un plato lo abre, y no caduca al cambiar el precio |
| **C26** | **Publicar en redes y WhatsApp desde el Studio** (pedido por Juan el 29/12). Una sola sección en «Clientes», en cuatro piezas: ver [`PLAN-STUDIO.md`](PLAN-STUDIO.md), «Publicar en redes» | **Piezas A, B y C fusionadas y dormidas** (29/12, #422, `PUBLICAR_REDES_TEST`): ver [`PUBLICAR-EN-REDES.md`](PUBLICAR-EN-REDES.md). Visto bueno visual de Juan, en imágenes (30/12). Falta: la pieza D (publicar solo), que pide cuentas de empresa (J5) | El dueño prepara una publicación con su foto o su vídeo, la deja en el calendario y la publica sin salir a buscar el archivo |
| **C27** | **Que «Publicar» no confunda.** El botón negro de arriba publica la web. Con las redes al lado, tiene que decirlo: «Publicar mi web» | **Hecho y fusionado** (#422), dentro del Studio por zonas, dormido (29/12) | Nadie publica la web creyendo que sube un vídeo |
| **EX13** | **La portada de tu noche, y el motor Memory Maker** (30/12). El cliente pone su foto y sale en la portada de la revista del restaurante, en historia (1080 × 1920) y publicación (1080 × 1350). El motor sirve para otras piezas (EX15, EX29) | **Construida y sin conectar a nada**, en PR en borrador (rama `experiencias/ex13-portada`). Probada en Chromium y WebKit. Falta: el visto bueno visual de Juan, un móvil real y conectarla a `experiencias.html` con `EXPERIENCIAS_TEST`. Cómo: [`labs/portada-noche/README.md`](../labs/portada-noche/README.md) | El cliente se lleva su portada, y su foto no sale del móvil |
| ~~C28~~ | Comprobaciones que se quedaban esperando. **Hecho el 30/12:** #451, en `main`. Las 113 que faltaban tienen límite. De paso, las 50 fotos del orden del Studio quedaron apuntadas en el catálogo de la biblioteca | «class7-editorial-flow» no se despierta sola: su cambio no se ha probado en GitHub | Una réplica lenta no corta ninguna comprobación |
| **C29** | **Bajar lo viejo que no cumple las reglas** (sale de C18). Está contado y congelado: no puede crecer. Lo que más importa al cliente: 38 archivos que se mueven sin mirar si la persona ha pedido menos movimiento, 27 que piden la letra a Google (con C14) y 475 letras pequeñas en la web (con C20) | Por tandas. Lo que cambie la web pública, con el sí de Juan | La lista de `node tests/reglas.mjs` baja y no sube |

### 4.2 Necesita el sí de Juan antes

| Código | Qué | Por qué se pregunta |
|---|---|---|
| **P1** | Aplicar en la **base de ensayo** `pos_outbound.sql` y `product_lookups.sql` | **Con su sí del 29/12. Sin aplicar:** la cuenta de Supabase conectada ahora no llega a esa base |
| **P2** | Rehacer en la base de ensayo los permisos por persona (`restaurant_project_roles_reviewed.up.sql`) | La que hay es del 21/12 y no conoce los nombres nuevos de foto |
| **P3** | Encender cada módulo en Producción, y en qué local | Lo ve un cliente |
| **P4** | Cada migración de Producción, también la de la música propia del tocadiscos | Toca datos reales |
| **P5** | Cualquier cambio en la web pública | Lo ve un cliente |
| **P6** | Programar la ronda del TPV en Vercel | Manda correos y puede tener coste |
| **P7** | Bajar el gasto de comprobaciones y borrar las 315 ramas ya fusionadas (`DEUDA-26-12.md`) | Cambia las comprobaciones de todas las PR, y borra ramas |
| **P8** | **La ficha del plato da un salto en el móvil.** Al abrir un plato, la foto vuela 0,8 s sin reservar su hueco. Al aterrizar empuja el texto unos 270 px, y un toque hecho en ese momento cae en otro sitio. Es de antes, no de Acciones. Arreglo: reservar el hueco desde el principio (`class6-product.js` y `app-v4.js`) | Cambia la web pública |

### 4.3 Espera un dato o una decisión de Juan

| Código | Qué | Propuesta de Claude |
|---|---|---|
| **J1** | Qué TPV y qué versión usan los dos locales, si tienen la declaración de VeriFactu y si su contrato incluye conexión con otras aplicaciones | Preguntarlo esta semana. Sin esto no se escribe el conector |
| **J2** | Quién emite el tique de lo que se paga en la web si el local no tiene un TPV adaptado | Que la gestoría lo diga antes de cobrar pedidos reales |
| **J3** | Conectar la cuenta de Supabase que tiene la base de ensayo | Desbloquea P1 y P2 |
| **J4** | Correo de empresa para identificarnos ante Open Food Facts | El del dominio nuevo |
| **J5** | WhatsApp e Instagram de empresa, para Atención 24/7 (M12) y los canales (M19) | Después del piloto |
| **J6** | Cuentas de Apple y Google para la tarjeta en el móvil (Wallet) | Después de la tarjeta de sellos |
| **J7** | Muro de reseñas, PDF para imprenta, caja de desayuno, y si The Table y «Monta tu plato» entran en el Studio | Decidirlo con el primer local |
| **J8** | Si «lanzado» es la meta 1 | Sí |
| **J9** | Canvas de marketing: zona y tipo de local. Va en privado, nunca aquí | Después de V1 |
| **J10** | Fotos por tipo de local para los ejemplos. Hoy varios comparten las mismas | Con las fotos del piloto |
| **J11** | Mesa que pide ayuda (M08): cómo se entera el camarero. Hoy es un panel que se refresca cada 15 segundos | Sonido en el Studio del móvil |
| **J12** | Continuidad de E2 a E5, Codex EX09 y EX10, y si el asistente del equipo (FS19) se hace | E2 y E3, sí. EX09 y EX10, guardadas. FS19, tras el piloto |

### 4.4 Qué avanza sin Juan y qué lo espera

| Claude puede seguir ya | Espera a Juan | Qué hace falta |
|---|---|---|
| Fusionar Acciones, juegos con la carta, E1 y C9; segunda parte de Codex; C29 | Primera venta: V1, V7 a V10 | Nombre y dominio |
| V4 y V9, terminadas en una Preview. La rama legal es del 18/12 y le faltan más de mil cambios de `main`: hay que rehacerla encima, no fusionarla | Publicar lo legal: V2, V3 | Titular, NIF, domicilio y contacto. Un abogado |
| V6 y V14 (la vuelta atrás está escrita en `restaurant_public_release.sql`, pero ningún archivo del servidor la usa aún), ensayadas con una base en memoria | Probar en un local: V5 y casi todo el apartado 5 | Un local piloto |
| Manual de una página para el local (V11) | Conector del TPV: J1 | Qué TPV y qué versión usan los dos locales |
| R9 y R10: Firefox y las páginas sin datos | Tablas en la base de ensayo: P1 y P2 | Conectar en Claude la cuenta de Supabase dueña de esa base (J3) |

Cuando la columna de la izquierda se acabe, el proyecto sí estará parado por estos datos. Hoy no.

## 5. Lo que hay que probar de verdad

Ninguna prueba automática sustituye esto.

| Código | Prueba | Quién |
|---|---|---|
| **R1** | Las piezas nuevas en iPhone, Android, tableta y televisión. Están juntas en `revision.html`, rama `review/escaparates-todo` | Juan |
| **R2** | Un pedido de principio a fin, con la caja y con el bol | Juan y Claude |
| **R3** | El QR de mesa y el de la caja, leídos con un móvil. La hoja A4, impresa. Una etiqueta NFC con un Android | Juan |
| **R4** | Tu bodega con 30 botellas, y con el Excel y la carta de vinos de un local | Juan |
| **R5** | El lector de cartas con cartas reales, y fotos HEIC de iPhone | Juan |
| **R6** | Los paneles del Studio con la sesión de un dueño. Incluye los cinco módulos ensayados el 29/12: Tu fiesta, Celebraciones, La entrada, Pregúntale y Mis fotos | Juan delante, Claude guía |
| **R7** | Permisos y fotos desde dos aparatos con dos personas | Juan y Claude |
| **R8** | El club en Producción, cuando se abran las altas | Juan y Claude |
| **R9** | Firefox y un lector de pantalla | Claude lo primero, Juan lo segundo |
| **R10** | Las páginas que sin datos solo enseñan un aviso. Lista en `REVISION-VISUAL-29-12.md` | Claude |
| **R11** | Un dominio de verdad apuntando a un local | Tras V1 |

## 6. Meta 2: entregar cada módulo dormido

La lista completa de módulos, con su interruptor y su tabla, está en los puntos 3.2 y 3.3 de [`HANDOFF-29-12.md`](HANDOFF-29-12.md). Para entregar uno a un local, siempre los mismos cinco pasos:

1. Probarlo en un aparato de verdad (apartado 5).
2. Llevar su tabla a Producción, si la necesita, con el sí de Juan.
3. Admitir el local en `COMMERCE_PRODUCTION_RESTAURANTS`.
4. Nombrar el módulo y el local en `MODULES_BY_RESTAURANT`, con el sí de Juan. Detalle en [`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md).
5. Comprobar que ese local lo ve y otro no.

**Orden propuesto**, de más útil a menos para un restaurante que empieza:

1. QR por mesa, alta desde la foto de la carta y alérgenos firmados.
2. Reservas, lista de espera y mesa que pide ayuda.
3. Club, volver a invitar, opiniones y repetir pedido.
4. Studio móvil, Tu bodega y Mis fotos.
5. Resumen semanal y Pregúntale a tu restaurante.
6. Escaparate: uno o dos por local, no todos.
7. Celebraciones y Tu fiesta.
8. TPV: en cuanto se sepa cuál (J1).

Seis interruptores más no van por local: Atención 24/7, portada comercial, páginas de reservas de ensayo, servicios «En desarrollo», Taller y hoja de visita.

## 7. Meta 3: el plan grande

Son las 70 fichas de [`AUDITORIA-PILOTO.md`](AUDITORIA-PILOTO.md), del 17/12. **Revisadas otra vez contra el código el 30/12:** 36 hechas (a la vista, dormidas o en la cola), 12 a medias, 21 sin construir y 1 descartada. Una por una, junto con piedras, olas, fases, bloques y ramas, en el [mapa de integración](MAPA-INTEGRACION-30-12.md). La tabla de abajo es lo que sigue sin una pieza propia.

| Grupo | Fichas | Propuesta |
|---|---|---|
| Accesibilidad | 19 braille y 20 lengua de signos | Con un local que lo pida y personas que lo usen |
| Sala | 23 llegada con asignación de mesa, 30 recuerdo de la degustación, 36 guía privada, 38 terraza y tiempo, 39 ritmo de cocina, 42 extras, 44 entradas de eventos, 60 pagar a medias y propina, y 63 vista desde la mesa | Tras el piloto |
| Cocina y costes | 57 compras y mermas, 58 coste por plato, 59 previsión, 66 seguridad alimentaria, 67 sensores y 68 turnos y fichaje | La 58, la primera: es la que más dinero ahorra a un local. Necesita el TPV |
| Vender más | 34 campañas, 43 bonos regalo, 47 ficha de Google, 49 boletines, 51 referidos y M11 captación | Los bonos, después de la gestoría. M11, tras el piloto |
| Automatizar | 55 flujos internos, 62 música en sala, 64 asistente (FS19) y 65 voz para reservas | Sin decidir |
| Facturar nosotros | 70 TPV y facturación propios | **No por ahora.** Se eligió conectar con el TPV adaptado del local |
| Aparcado por Juan | 61 sonido ambiente, buscador de modelos de NVIDIA, El Hilo de Humo y El Escaparate que Obedece | No se toca sin que lo pida |
| Conexiones de buscadores | Search Console, Bing e IndexNow | Necesitan el dominio (V1) |

## 8. El orden, en una línea

**V1 nombre → V2 y V3 legal → V5 local piloto → V6 publicar y retirar → V4 y V9 web comercial → V7 y V8 cobrar → módulos de uno en uno.**

Mientras Juan resuelve V1, V2, V5 y J1, Claude termina lo abierto (apartado 1), y prepara V4, V6, V9 y V14 en ensayo. **Lo que hoy retrasa la primera venta no es código: son V1, V2, V5 y J1.**

## 9. Reglas

1. Hablar a Juan en español y con frases cortas. No dar por probado lo que no se ha probado.
2. No tocar Producción, sus migraciones, secretos, cobros, envíos ni datos reales sin su orden. No encender nada sin su sí.
3. Lo dormido se fusiona sin otra pregunta cuando **todas** las comprobaciones están en verde. Lo que cambia la web pública necesita su sí.
4. Una rama y una PR en borrador por pieza, con su `X_TEST` en `server/encendido.mjs`. Un solo push completo.
5. Todo se suma. Antes de construir, mirar en el código qué existe.
6. Sin `git push --force`, `git stash` a secas, `git add -A` ni Actions lanzadas a mano. Nunca `npm install` dentro de una carpeta de trabajo.
7. Código de otros: entenderlo, mirar su licencia y rehacerlo propio (REA + SCULPT). Sin licencia no se copia. Sus fallos no se repiten.
8. Hiperrealismo en todo, salvo en el Taller. Toda imagen va a la biblioteca con su procedencia. Higgsfield no tiene créditos y no se compran.
9. Cada pieza: español e inglés, 320 px, teclado, botones de 44 px, movimiento reducido, Chromium y motor de Safari.
10. Tras cada fusión, comprobar que Producción sigue apagada y apuntarlo en el apartado 11.
11. Si algo bloquea, anotarlo aquí y pasar a lo siguiente.

**Bases de datos.** La de **ensayo** es la única en la que se aplica una tabla candidata, con el sí de Juan. La de **Producción** existe desde el 21/12 y no se toca. Antes de aplicar nada se comprueba en cuál se está.

## 10. Para seguir desde otra cuenta

1. Abrir `main` al día y leer este documento.
2. Mirar en GitHub las PR abiertas.
3. Decir a Juan en diez líneas cómo está todo.
4. Seguir por «Abierto ahora en GitHub» (apartado 1) y el resto del apartado 4.1.
5. Hay un texto listo para pegar en [`PROMPT-CONTINUAR-30-12.md`](PROMPT-CONTINUAR-30-12.md).

| Si necesitas… | Anexo |
|---|---|
| Qué hay hecho, módulo a módulo, y los fallos que no hay que repetir | [`HANDOFF-29-12.md`](HANDOFF-29-12.md), puntos 3, 7 y 8 |
| Instalar, trabajar una pieza, guardar imágenes, aspecto de la plataforma | [`PROMPT-MAESTRO-28-12.md`](PROMPT-MAESTRO-28-12.md), puntos 4 a 9 |
| Qué está integrado y qué no: piedras, olas, fases, bloques, fichas y ramas | [`MAPA-INTEGRACION-30-12.md`](MAPA-INTEGRACION-30-12.md) |
| Encender un módulo en un local | [`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md) |
| Producción, variables y pruebas del 21/12 | [`M01-PRODUCCION.md`](M01-PRODUCCION.md) |
| Legal, Stripe, dominio y WhatsApp paso a paso | [`CHECKLIST-LANZAMIENTO-23-12.md`](CHECKLIST-LANZAMIENTO-23-12.md) |
| TPV | [`ENVIO-TPV.md`](ENVIO-TPV.md), [`PAREJAS-TPV.md`](PAREJAS-TPV.md) e [`INTERFAZ-TPV-56.md`](INTERFAZ-TPV-56.md) |
| Dominios de los locales | [`DOMINIOS-HOSTING.md`](DOMINIOS-HOSTING.md) |
| Licencias | [`LICENCIAS-Y-ORIGEN.md`](LICENCIAS-Y-ORIGEN.md) |
| Auditorías de Muse y órdenes de Juan | [`BUZON-MUSE.md`](BUZON-MUSE.md) |

## 11. Registro

Lo más nuevo, arriba. Una línea por cambio.

| Fecha | Qué | Producción después |
|---|---|---|
| 30/12 | #473 (`79257485`), C35, juegos con tu carta. Dormida y con el sí de Juan. 234 comprobaciones en verde | 16:28 UTC, versión `79257485`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #456 (`558eaeba`), C30, Acciones: las 20 fichas (AR01 a AR20). Dormida y con el sí de Juan. 226 comprobaciones en verde | 14:53 UTC, versión `558eaeba`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #472 (`cec0be6e`), C33, confirmar asistencia en un enlace. Dormida y con el sí de Juan. 94 comprobaciones en verde | 12:10 UTC, versión `cec0be6e`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #468 (`69577d8d`), C32, informe gratuito del local. Dormida y con el sí de Juan. 73 comprobaciones en verde | 11:48 UTC, versión `69577d8d`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #462 (`bb55affd`), C31, la carta que reacciona. Dormida y con el sí de Juan. 206 comprobaciones en verde | 11:35 UTC, versión `bb55affd`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #455 (`e954f924`), C25, cupones en el Studio. Dormida y con el sí de Juan. 202 comprobaciones en verde; una se repitió con su permiso, porque GitHub falló al guardar un archivo | 11:05 UTC, versión `e954f924`: responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #454 (`a69dcc33`), C13, traducción pendiente en el Studio. Dormida y con el sí de Juan. 202 comprobaciones en verde | 09:33 UTC, versión `a69dcc33`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #452 (`770ae4f4`), C11, compartir un plato como imagen. Dormida y con el sí de Juan. 200 comprobaciones en verde | 09:25 UTC, versión `770ae4f4`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #449 (`0b0e6f8d`), C7, recordatorio de reserva simulado. Dormida y con el sí de Juan. 194 comprobaciones en verde | 08:54 UTC, versión `0b0e6f8d`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #453 (`db2ef24a`), C12, un TPV puede reintentar sin duplicar. Solo documentos. 4 comprobaciones en verde | 07:51 UTC, versión `db2ef24a`: lista, responde y sin errores en la última hora. Entre las 100 variables que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` en Producción |
| 30/12 | #451 (`6642ab8b`), C28, límite de tiempo en 113 comprobaciones y 50 fotos del Studio en el catálogo. 181 comprobaciones en verde, Safari incluido | 07:03 UTC, versión `6642ab8b`: lista, responde y sin errores en la última hora. Ningún `X_TEST` ni `MODULES_BY_RESTAURANT` entre las 100 variables más nuevas, que son las que enseña Vercel |
| 30/12 | #450 (`97afeab4`), C8, el lector de cartas servido desde casa. Dormida. 23 comprobaciones en verde, Safari incluido (las de los archivos que cambian). De paso, avisa si se corta la red; antes se quedaba pensando | 03:27 UTC, versión `97afeab4`: lista, responde y sin errores en la última hora. Ningún `X_TEST` ni `MODULES_BY_RESTAURANT` entre las 100 variables más nuevas, que son las que enseña Vercel |
| 30/12 | #448 (`a9f353a8`), C6, ruleta, rasca y gana y sorteo. Dormida y con el sí de Juan. 193 comprobaciones en verde. Antes se corrigió un desplegable que en Safari salía demasiado bajo | 02:51 UTC, versión `a9f353a8`: lista, responde y sin errores en la última hora. Entre las variables de Producción que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` (Vercel recorta la lista: se ven las 100 más nuevas) |
| 30/12 | #441 (`558c1de3`), Studio fase 6, las reglas de la casa con guía y prueba. Con el sí de Juan. 45 comprobaciones en verde (las de los 19 archivos que cambian). De paso, dos pruebas dejan de depender de la velocidad del equipo y de la hora | 23:08 UTC del 29/12, versión `558c1de3`: lista, responde y sin errores en la última hora. Entre las variables de Producción que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` (Vercel recorta la lista: se ven las 100 más nuevas de 147). |
| 29/12 | #439 (`bce656d7`), Studio fase 5, tu marca en todas partes y manual A4. Dormida y con el sí de Juan. 220 comprobaciones en verde | 22:50 UTC, versión `bce656d7`: lista, responde y sin errores en la última hora. Entre las variables de Producción que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` (Vercel recorta la lista: se ven las 100 más nuevas de 147). |
| 29/12 | #433 (`d62d3417`), Studio fase 4, el Studio habla claro. Dormida y con el sí de Juan. 188 comprobaciones en verde | 22:25 UTC, versión `d62d3417`: lista, responde y sin errores en la última hora. Entre las variables de Producción que devuelve Vercel no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT` (Vercel recorta la lista: se ven las 100 más nuevas de 147). |
| 29/12 | #420 (`f729c879`), todo conectado, y con ella #419, la tarjeta de sellos. Las dos dormidas y con el sí de Juan. 167 comprobaciones en verde | 16:22 UTC, versión `f729c879`: lista y responde. Entre las variables de Producción que se ven no hay ningún `X_TEST` ni `MODULES_BY_RESTAURANT`; Vercel deja fuera de la lista 43 de 143, así que no es una comprobación completa. La web no se ha recorrido |
| 29/12 | #418 (`3fda1eb9`), la tienda con su dirección (C4, dormida) y un arreglo real de «Mis fotos» en el Studio, con el sí de Juan. Antes se comprobó que no se pierde ninguna foto ni descripción | 12:35 UTC, versión `3fda1eb9`: lista. Ningún interruptor aparece entre las variables de Producción que devuelve Vercel. La web no se ha recorrido |
| 29/12 | #416 (`39d976ac`), los textos del Studio del ordenador se ven en la web (V16), con el sí de Juan; y #417 (`089cc734`), este documento | 12:04 UTC, versión `39d976ac`: lista, la portada responde y lleva el código nuevo. Ningún interruptor aparece entre las variables de Producción que devuelve Vercel. La web no se ha recorrido |
| 29/12 | #415 (`58ece50c`), la web de cada local con su nombre, dormida | 11:50 UTC, versión `58ece50c`: lista y responde. La ruta nueva contesta 405, así que V15 está dormida. La web no se ha recorrido |
| 29/12 | #414 (`695c197e`), dominio propio de un local, dormido | 11:41 UTC, versión `695c197e`: lista y responde. Ni `MODULES_BY_RESTAURANT` ni `SITE_HOSTS_ENABLED` aparecen entre las variables de Producción que devuelve Vercel. La web no se ha recorrido |
| 29/12 | #413 (`4ab4a167`), este documento; #411 (`04d2944d`), la ronda del TPV; y #412 (`41101218`), guardar las respuestas de Open Food Facts. Las tres con todas sus comprobaciones en verde | 11:28 UTC, versión `41101218`: la portada responde. `MODULES_BY_RESTAURANT` no aparece entre las variables de Producción que devuelve Vercel. La web no se ha recorrido |
| 29/12 | Se crea este documento. Junta lo pendiente de `HANDOFF-29-12`, `PROMPT-MAESTRO-28-12`, la lista de lanzamiento, la deuda y la auditoría de las 70 fichas | No cambia nada |
| 29/12 | #404 (`472e9cca`), envío de pedidos al TPV, y #410 (`1732fda2`), una prueba de la carta en Safari | 11:19 UTC: la portada responde. `MODULES_BY_RESTAURANT` no aparece entre las variables de Producción que devuelve Vercel. La web no se ha recorrido |
| 29/12 | #407, un fallo de Mis fotos en Safari | La web pública lleva el arreglo, con el sí de Juan |

Antes del 29/12: punto 3.4 de `HANDOFF-29-12.md` y punto 0 de `PROMPT-MAESTRO-28-12.md`.
