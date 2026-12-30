# M06 · Club: clientes que vuelven (en rama, 21/12/2026)

**Estado:** M06 es de la fase 3. Se adelanta en rama, sin fusionar, por la indicación de Juan del 21/12 («sigue con fichas»). Es la pieza 5 de la piedra C08: «panel de repetición, no de altas». La función de la base es candidata (`supabase/candidates/club_repeat.sql`) y no se ha aplicado en ningún sitio.

## Qué hace
- **En Studio, panel «Clientes»,** debajo del resumen de puntos, una línea nueva. Por ejemplo: «Clientes que vuelven: 2 de 4 con visita han repetido · 1 de 3 (33 %) volvieron en 30 días · a 60 días, aún sin datos.»
- **Qué cuenta:**
  - **Miembro:** cliente del local con perfil en «Mi cuenta» (FS14), la puerta del club (FS15).
  - **Visita:** pedido del miembro recogido o entregado y cobrado. Uno devuelto entero no cuenta.
  - **Vuelve a 30 / 60 días:** de los miembros cuya primera visita fue hace al menos 30 / 60 días, cuántos volvieron en los 30 / 60 días siguientes. Si aún no hay nadie con esa antigüedad, se dice («aún sin datos») en lugar de dar un 0 %.
- **Solo recuentos,** sin datos personales. La ve quien ya ve el panel de Clientes (permiso `customers.read`); cocina no.
- **Si la función no está aplicada,** el panel sigue exactamente igual que hoy, sin esa línea.
- No cambia tablas ni datos: es solo de lectura y no necesita funciones nuevas de Vercel.

| Pieza | Archivo |
|---|---|
| Función `club_repeat(local)`, solo para `service_role` | `supabase/candidates/club_repeat.sql` |
| La ruta del club añade `repeat` | `server/customers.mjs` |
| Texto del panel (`repeatText`) | `studio-customers.mjs` |
| Pruebas | `tests/m06-repeat-pg.mjs`, un caso en `tests/studio-kitchen-ui.mjs` y `.github/workflows/servidor-pedidos.yml` |

## Validado / Sin probar / Decisión de Juan

**Validado en local (21/12):**
- `m06-repeat-pg` 8/8, en PGlite con las migraciones reales y el flujo real de pedido, cobro y cocina:
  - cuentan los miembros con visita y los que repiten;
  - no cuentan un pedido sin terminar, uno devuelto entero ni el de alguien que no es miembro;
  - las ventanas de 30 y 60 días se cuentan desde la primera visita;
  - otro local da todo a cero;
  - la función es solo de `service_role`;
  - el encargado recibe el dato y cocina recibe 403;
  - sin la función, el panel no falla.
- `studio-kitchen-ui` 13/13, en Chromium: la línea aparece con datos y desaparece si no los hay.
- Sin cambios: FS14 8/8, FS15 6/6 y Studio completo (e2e).

**Sin probar:**
- en la Preview contra el sandbox, que necesitaría aplicar la candidata y un bypass con permiso de Juan;
- con datos de un local real.

**Lo que falta de C08 y no está aquí:**
- **Alta en un escaneo desde el QR de la mesa:** depende de M03 (#282, ya fusionada). Hecho en rama y dormido el 26/12: ver «Tramo 2» al final.
- **Avisos con consentimiento:** dependen de #256.
- **Hoja de precio y guion de venta:** dependen del precio de Juan.

**Decisión de Juan:**
1. **Qué es «volver»:** hoy, otra visita en los 30 / 60 días siguientes a la primera, contando solo pedidos. Con la mesa de M08 o una visita sin pedido no se puede saber todavía.
2. **Si se enseña el porcentaje con pocos clientes,** porque con 3 miembros un 33 % dice poco. Hoy se enseña siempre junto a «x de y».

## Dormida en Producción (Lote D, 22/12/2026)

- Interruptor de servidor `CLUB_REPEAT_TEST=1`, apagado por defecto y nunca en Producción (`repeatEnabled` en `server/customers.mjs`).
- Apagado, el servidor ni llama a `club_repeat` y el panel de clientes queda exactamente como hoy (`repeat: null`, línea vacía).
- Migración solo candidata (`supabase/candidates/club_repeat.sql`); no se aplica en Producción.
- `m06-repeat-pg` 9/9 (incluye «dormida»: 0 llamadas a la función); `studio-kitchen-ui` 13/13.

## Tramo 2 · Alta al club en un escaneo desde el QR de la mesa (en rama, dormida, 26/12/2026)

**Estado:** en la rama `m06/alta-desde-qr`, PR en borrador. No se fusiona sin la auditoría de Muse y el OK de Juan. La base es solo candidata (`supabase/candidates/club_qr_join.sql`) y no se ha aplicado en ningún sitio. Este tramo no envía ningún mensaje.

### Qué hace
- **En la página de salto del QR (`q.html`),** antes de abrir el destino de la mesa, ofrece «Únete al club del local» en un solo paso:
  - **nombre o apodo** (obligatorio, hasta 40 letras);
  - **correo o teléfono** (opcional);
  - **una casilla aparte** para recibir novedades y ofertas. Sale **sin marcar** y **desactivada** mientras no haya contacto. Si se borra el contacto, se desmarca sola;
  - **«Unirme»** y **«Ahora no»**. Las dos acaban en el destino de siempre de la mesa (carta, opinión, club o pantalla de mesa).
- **Al unirse** se enseña el **código de socio** (12 caracteres, en grupos de 4) y queda guardado en el navegador. El siguiente escaneo desde ese navegador salta directo, como hoy.
- **«Ahora no»** no vuelve a preguntar en 30 días en ese navegador.
- **Sin consentimiento** el alta vale igual: el miembro existe y se reconoce por su código. Con la casilla marcada a mano, el permiso queda registrado con la versión del texto que se enseñó (`m06-qr-borrador-1`). **No se envía nada**, ni con permiso.
- **Idempotente:**
  - el reintento de la misma alta (corte de red, recarga, doble clic) lleva el mismo identificador de petición y devuelve el mismo socio;
  - el mismo contacto (sin importar mayúsculas, espacios o el prefijo +34) no crea otro socio ni cambia el que había. El contacto nunca se devuelve.
- **Solo desde un QR de ese mismo local**, publicado. Una mesa retirada sigue sirviendo, como en M03. Tope de 300 altas por local y día.
- **Salir del club:** la función `club_qr_forget(local, código)` borra al socio y su registro de permiso. Aún no tiene botón ni ruta.

| Pieza | Archivo |
|---|---|
| Tablas `club_qr_members` y `club_qr_consent_log`, funciones `club_qr_join` y `club_qr_forget`, solo `service_role` | `supabase/candidates/club_qr_join.sql` (depende de `restaurant_qr_codes.sql`) |
| Interruptor `clubJoinEnabled`, servicio `clubJoinService` y versión del texto | `server/customers.mjs` |
| La respuesta del salto lleva `club:{join:true}`; ruta `POST /api/quotes {action:'club-join'}` (sin funciones nuevas de Vercel) | `server/commerce-http.mjs` |
| Formulario (se carga solo si el servidor lo ofrece) | `club-join-qr.mjs`, enganche en `qr-landing.mjs`; `q.html` no cambia |
| Pruebas y workflow | `tests/m06-alta-qr-pg.mjs`, `tests/m06-alta-qr-ui.mjs`, `.github/workflows/m06-alta-qr.yml` |

### Dormida
- Interruptor de servidor nuevo **`CLUB_ALTA_QR_TEST=1`**, apagado por defecto. **Nunca en Producción:** `VERCEL_ENV=production` lo ignora.
- Hace falta además el QR encendido (`RESTAURANT_QR_TEST=1`) y las dos candidatas aplicadas.
- **Apagado:**
  - la respuesta del salto es exactamente la de hoy (mismos campos, sin `club`);
  - `q.html` salta igual y **ni descarga** `club-join-qr.mjs`;
  - `club-join` responde 404 sin tocar la base.
- Si la candidata no está aplicada, la ruta responde 503 y el salto sigue al destino.

### Decisiones tomadas (para revisar)
- **Datos mínimos: solo el nombre.** El contacto es opcional. Para los puntos basta un identificador, y el código de socio guardado en el navegador lo es. El contacto solo hace falta para no perder el club al cambiar de móvil y para comunicaciones, que exigen permiso aparte. Pedir menos cumple la minimización de datos y quita fricción en la mesa.
- **El permiso solo se admite con contacto.** Sin contacto no hay a dónde escribir; el servidor lo rechaza (422).
- **Solo un `true` explícito cuenta como permiso.** `"true"`, `1` o «sí» se guardan como «no».
- **Si el contacto ya existe, no se toca nada:** ni el nombre ni el permiso. Así nadie puede apuntar a otro, ni cambiarle el permiso, escribiendo su correo.

### Validado en local (26/12)
- `m06-alta-qr-pg` 12/12, en PGlite con las migraciones reales y las candidatas de M03 y M06:
  - alta solo con nombre;
  - reintento: el mismo socio, sin duplicar el registro del permiso;
  - mismo contacto normalizado: no hay otro socio y no se cambia el que había;
  - permiso: solo `true`, solo con contacto y con la versión del texto;
  - QR de otro local, desconocido o local sin publicar → 404 sin crear nada;
  - datos mal formados → 422 sin llamar a la base;
  - tope diario → 429;
  - salir del club;
  - solo `service_role`;
  - dormida: 0 llamadas a la base, también con el interruptor en Producción;
  - candidata sin aplicar → 503;
  - la ruta, apagada y encendida, con `no-store`.
- `m06-alta-qr-ui` 17/17, en Chromium contra la ruta real y la base en memoria:
  - apagado: salto como hoy, sin formulario ni módulo;
  - encendido, en escritorio y en móvil: casilla sin marcar y desactivada sin contacto, hueco de M16 señalado, código guardado, «Seguir» al destino sin dejar el salto en el historial, y el socio que vuelve salta directo;
  - corte de red tras el alta y doble clic: una sola petición y, al reintentar, el mismo identificador y el mismo socio;
  - mismo contacto desde otro móvil: no hay otro socio;
  - permiso marcado a mano: registrado con su versión;
  - «Ahora no»: no vuelve a preguntar.
- Sin cambios: M03 `m03-qr-pg` 12/12 y `m03-qr-ui` 17/17, M06 `m06-repeat-pg` 9/9, M08 11/11 y 18/18, M15 7/7, M18 11/11, FS14 8/8 y FS15 6/6.

### Sin probar
- En una Preview contra el sandbox. Haría falta aplicar las candidatas de M03 y M06 con permiso de Juan. Por eso no se ha creado la variable de Preview: sin las tablas no se vería nada.
- La concurrencia real de dos altas iguales a la vez (PGlite usa una sola conexión; la función lo cubre con las restricciones únicas).
- Con móviles reales y con el almacenamiento del navegador bloqueado (el código queda solo en memoria durante la visita).

### Lo que no hace todavía
- **Los puntos de estos socios.** Hoy los puntos salen de los pedidos de clientes con «Mi cuenta» (FS14). Desde C38, dormido, el socio suma **visitas** sin cuenta y puede pasarlas a «Mi cuenta», donde ya gana puntos ([`SOCIOS-DEL-QR.md`](SOCIOS-DEL-QR.md)). La oferta sigue sin prometer puntos.
- **Contarlos en «Clientes que vuelven»** (`club_repeat` solo cuenta los perfiles de FS14).
- ~~Botón para salir del club y ruta para `club_qr_forget`.~~ Hecho en C38: está en su tarjeta de sellos.
- **Verificar el contacto** antes de cualquier envío (doble confirmación). Sin eso no debe salir ningún mensaje, aunque haya permiso.

### Bloqueos y decisiones de Juan
1. **Qué datos pedir:** solo el nombre, con el contacto opcional (propuesta), o hacer obligatorio el contacto.
2. **Texto de la casilla:** hoy «Quiero recibir novedades y ofertas de este local en ese contacto.» Si cambia, sube la versión (`CLUB_CONSENT_VERSION` en `server/customers.mjs`).
3. **Legal (bloqueo, M16):** falta la información de privacidad del alta, quién es el responsable (el local o la plataforma) y la nota sobre lo que se guarda en el navegador (código de socio y «ahora no»). En su sitio hay un hueco señalado, «Información de privacidad: pendiente de M16», sin texto legal en borrador.
4. **Si se dice que un contacto ya es socio.** Hoy se dice («Ese contacto ya está en el club»). Es honesto, pero deja comprobar si un correo es socio.
5. **El tope de 300 altas al día por local** y los 30 días sin volver a preguntar tras «Ahora no».
6. Cuándo pasa la candidata a `supabase/migrations/`, junto con la de M03.

