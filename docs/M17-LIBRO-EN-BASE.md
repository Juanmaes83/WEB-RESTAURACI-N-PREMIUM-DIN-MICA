# M17 · Libro de reservas en la base (21/12/2026) — candidata, sin fusionar

**Estado:** esta PR va sobre #290 (reservas extraídas sin legal). Pasa el libro de reservas del navegador a la base, como M03 y M08. La tabla es **candidata** (`supabase/candidates/`), sin aplicar en ningún entorno. **Sin cobros:** la señal sigue siendo la simulación de #290.

## Qué hace

**`supabase/candidates/restaurant_reservations.sql`**

- **Tabla `restaurant_reservations`:**
  - un solo libro para web, teléfono, sin reserva y marketplace, por local (`location_id`);
  - datos mínimos: nombre o alias y notas para el equipo, **sin teléfono ni correo**.
- **Sin huecos dobles, mesa de 90 minutos** (decisión de Juan, 21/12):
  - dos reservas activas (pendiente, confirmada o sentados) de la misma mesa no pueden solaparse;
  - funciona también pasada la medianoche (23:30 bloquea la 00:30 del día siguiente);
  - lo comprueba el trigger con un candado por mesa (`pg_advisory_xact_lock`), para que dos altas simultáneas no se cuelen;
  - el índice único parcial queda como segunda red para la misma hora exacta.
  - Cancelar o marcar «no vino» libera la mesa; una reserva sin mesa asignada no choca.
- **Estados solo por caminos válidos,** comprobados en la base:
  - pendiente → confirmada o cancelada;
  - confirmada → sentados, cancelada o no vino;
  - sentados → completada.
  - Una reserva nace pendiente o confirmada.
- **Historial automático** de cada cambio de estado (`restaurant_reservation_events`), escrito por la base, no a mano.
- **Permisos:**
  - solo el dueño del local, con sesión no anónima, ve y escribe su libro;
  - después solo puede cambiar el estado y las notas;
  - la referencia la pone la base.

**`studio-reservations.mjs`:** panel «Reservas» en Studio, montado en `restaurant-cloud-preview.js`.
- Elegir día, resumen (reservas, cubiertos, pendientes, no vino), lista por hora con los botones de los estados permitidos, y formulario para apuntar.
- Avisa de la mesa ocupada antes de llamar a la base.
- Si la tabla no existe en el entorno, dice «aún no está activado» y no rompe Studio.

## Validado / Sin probar / Decisión de Juan

**Validado en local (21/12):**
- `tests/m17-reservas-pg.mjs`: **11/11** sobre las migraciones reales (PGlite). Cubre:
  - sin huecos dobles y los 90 minutos: solape rechazado, justo al acabar aceptado, cruce de medianoche;
  - una segunda alta solapada en otra transacción, rechazada. PGlite tiene una sola conexión: la concurrencia real la protege el candado, **sin probar en paralelo**;
  - la liberación de la mesa al cancelar;
  - los caminos de estado y el historial;
  - las columnas que no se pueden tocar;
  - el aislamiento entre dueños, anónimos y sesiones anónimas;
  - los límites de datos y el borrado en cascada.
- `tests/m17-reservas-ui.mjs`: **7/7** en Chromium, móvil y escritorio. Comprueba:
  - apuntar una reserva;
  - el aviso de mesa ocupada sin llamar a la base;
  - los botones según el estado;
  - el resumen;
  - que no desborda;
  - el aviso si falta la tabla.
- El e2e de Studio sigue en verde; su simulador conoce la tabla nueva.

**Ensayo en el sandbox y la Preview (21/12, con permiso de Juan):** Preview `1403d14`, sandbox `rvkfzqdyjclfmnxwmuga`.
- **Preview:**
  - Studio carga sin errores en móvil y escritorio y monta el panel;
  - `reservas.html` y `prepago.html` funcionan y no piden ningún archivo de legal.
- **API real sin sesión:** leer, escribir y ver el historial dan 401 (`permission denied`).
- **Postgres real con la identidad del dueño:**
  - la referencia sigue el formato `R-XXXXXXXX`;
  - historial `confirmed>seated>completed` y `pending>confirmed`.
- **Rechazos que deben rechazarse (10/10):**
  - doble reserva;
  - confirmada → pendiente;
  - cambiar el cliente;
  - escribir el historial a mano;
  - otro usuario ve 0, actualiza 0 y no puede escribir;
  - una sesión anónima ve 0.
  - Además, cancelar libera la mesa.
- **Defecto encontrado y corregido:** sin sesión, el panel decía «aún no está activado». Ahora un 401 o 403 dice «No tienes permiso…». Prueba de interfaz 7/7.
- **Limpieza:** tablas y funciones borradas; el sandbox vuelve a su línea base (3 proyectos y 1 publicación). Bypass `YDem…` revocado (302).

**Sin probar:**
- **Studio con sesión real de dueño en la Preview:** no inicio sesión con cuentas reales. La parte del dueño se probó en el Postgres real con su identidad.
- **No hay reserva pública:** el cliente aún no reserva desde la web.
- **No hay avisos al cliente** ni lista de espera (C05).
- **No hay prepago real** (C06): necesita lo legal publicado.

**Decisión de Juan:**
1. ~~Ensayo en el sandbox y la Preview~~: hecho el 21/12. La regla de 90 minutos es posterior y **no se ha ensayado en el sandbox**.
2. **Reserva pública desde la web:**
   - cuántas reservas por franja;
   - ~~duración de la mesa~~: **90 minutos** (21/12);
   - si se pide teléfono o correo, lo que exige consentimiento.
3. **Avisos al cliente,** cuyo canal está por decidir. WhatsApp, solo el oficial.
4. **Cuándo pasa a `migrations/`.**

## Dormido en Producción (Lote D, 22/12/2026)

- Interruptor de servidor `RESERVATIONS_BOOK_TEST=1`, apagado por defecto y nunca en Producción (`reservationsBookEnabled` en `server/commerce-http.mjs`, acción `reservations-status` de `/api/kitchen`, con sesión).
- Studio pregunta antes de montar el panel «Reservas»; ante cualquier duda (apagado, 401, error de red) no lo monta. Ya no aparece el aviso «aún no está activado».
- El interruptor gobierna la interfaz; los datos los protege la base (RLS de la candidata). La tabla es candidata y no se aplica en Producción.
- Trae #290 dormida (`?reservas=ensayo`) y main (Lote A), sin conflictos.
- `m17-reservas-ui` 8/8, `m17-reservas-pg` 11/11, `operations` 10/10, `restaurant-cloud-preview-e2e` en verde.

## Reserva pública desde la web (26/12/2026) — dormida, en borrador, sin fusionar

**Estado:** rama `m17/reserva-publica`, PR en borrador. El cliente pide mesa desde la web del local contra el libro de reservas en la base. La base sigue siendo **candidata**, sin aplicar en ningún entorno. **Sin prepago, sin Stripe, sin texto legal y sin avisos.**

### Qué hace

**`supabase/candidates/restaurant_reservations_public.sql`** (va después de `restaurant_reservations.sql`):
- **Franjas del local** (`restaurant_reservation_settings`), una fila por local, que solo toca su dueño (RLS):
  - cerrado por defecto;
  - franjas por defecto 13:30, 14:00, 14:30, 20:30, 21:00 y 21:30;
  - **cupo por franja por defecto: 2** (cuántas reservas pueden coincidir);
  - grupo máximo 6 y 30 días de antelación.
- **Reutiliza la regla del libro:** una reserva ocupa **90 minutos**. Una franja admite una reserva más solo si coinciden menos reservas activas que el cupo:
  - activas = pendiente, confirmada o sentados, de cualquier canal (el teléfono también cuenta);
  - el solape es el mismo que el del trigger del libro, también pasada la medianoche (23:30 cuenta para la 00:30 del día siguiente);
  - un candado por local impide que dos solicitudes a la vez superen el cupo.
- **La reserva nace «pendiente»** en el mismo libro, canal «web» y sin mesa. El local la confirma en el panel «Reservas». Los caminos de estado y el historial son los del libro.
- **Contacto** (`restaurant_reservation_requests`), aparte del libro, que sigue sin teléfono ni correo:
  - nombre y **un** teléfono o correo;
  - consentimiento explícito con alcance fijo `aviso-de-esta-reserva` y su fecha;
  - lo ve solo el dueño y nadie lo escribe a mano;
  - **se borra cuando la reserva termina** (cancelada, completada o no vino); queda la fecha del consentimiento.
- **Idempotente:** cada solicitud lleva una clave del navegador, única por local. Reintentar o pulsar dos veces devuelve la misma reserva, aunque cambien los datos.
- **Funciones solo para el servidor** (`service_role`): `restaurant_reservation_slots`, `restaurant_reservation_book` y `restaurant_reservation_lookup`. Ni anónimo ni sesión de dueño pueden llamarlas.
- La hora de «hoy» es la de Madrid: no se reservan días pasados, ni horas ya pasadas de hoy, ni más allá de la antelación.

**`server/reservas-publicas.mjs`** y `/api/quotes`:
- acciones `reserva-status`, `reservaSlots`, `reservaBook` y `reservaLookup`;
- valida la clave, el día, la franja, las personas, el nombre, el contacto (decide si es teléfono o correo y lo normaliza) y que el consentimiento sea `true`;
- **no llama a nadie**: ningún aviso, ningún proveedor.

**`reservar.html` + `reservar.mjs`** (`reservar.html?r=<local>&n=<nombre>`, `noindex`):
- día, personas, franjas libres (las completas se ven tachadas), nombre, teléfono o correo y la casilla de consentimiento, sin marcar;
- la clave se guarda **antes** de enviar: tras un fallo de red, «Pedir mesa» reintenta sin duplicar;
- tras enviar: referencia y estado. **No se manda ningún aviso:** el cliente vuelve a la página y ve si está confirmada;
- **hueco «Información sobre privacidad: pendiente (M16)»**, sin enlaces ni texto legal. La página está apagada en Producción.

**`studio-reservas-publicas.mjs`**, panel «Reservas desde la web» del Studio:
- abrir o cerrar la reserva en línea;
- franjas, cupo por franja, grupo máximo y días de antelación;
- el enlace de la página, para ponerlo como enlace de reservas del botón «Reservar» de la web;
- el contacto de cada solicitud, «solo para avisar de esta reserva».

**Dormido:** interruptor de servidor nuevo `RESERVAS_PUBLICAS_TEST=1`, nunca en Producción (`reservasPublicasEnabled`; `VERCEL_ENV=production` lo ignora).
- Apagado, la página solo dice «Las reservas en línea no están disponibles ahora» y no pide franjas; las rutas dan 404.
- El Studio pregunta (`reservas-publicas-status` en `/api/kitchen`, con sesión) y no monta el panel.
- La web pública no cambia: ningún archivo de la web enlaza la página nueva. El dueño decide poner el enlace en su botón «Reservar».

### Comprobado / No comprobado / Decisión de Juan

**Comprobado en local (26/12):**
- `tests/m17-reserva-publica-pg.mjs` **14/14** (PGlite sobre las migraciones reales y las dos candidatas):
  - cerrado por defecto y local sin publicar;
  - los valores por defecto y la RLS de las franjas;
  - nace pendiente, canal web, sin contacto en el libro y con historial;
  - **idempotencia**: reintento, doble clic simultáneo y clave de otro local;
  - **cupo lleno**, también con reservas de teléfono;
  - **solape de 90 minutos** con cupo 1, y cancelar libera;
  - **medianoche** en los dos sentidos;
  - dos clientes a la vez por la última plaza: entra uno;
  - entradas malas (sin consentimiento, contacto raro, grupo grande, franja no abierta, fuera de plazo, hora pasada);
  - contacto: solo el dueño, borrado al terminar;
  - funciones solo para el servidor;
  - la ruta, apagada, en Producción y encendida.
- `tests/m17-reserva-publica-ui.mjs` **6/6** en Chromium, móvil y escritorio, **contra Postgres de verdad (PGlite)** detrás de la ruta real `/api/quotes`:
  - apagado: aviso, ninguna petición de franjas, 404 y sin panel;
  - encendido:
    - el dueño pone cupo 1 y abre;
    - el cliente pide mesa; sin la casilla no sale nada;
    - una respuesta perdida y el reintento con doble clic dejan **una sola** reserva;
    - otro cliente ve 20:30 y 21:00 completas y 22:00 libre;
    - la reserva sale **«Pendiente»** en el panel «Reservas»; el dueño la confirma y el cliente lo ve al volver;
  - sin desbordes ni errores;
  - ninguna palabra de legal, Stripe ni WhatsApp.
- Las M17 existentes siguen en verde: `m17-reservas-pg` 11/11, `m17-reservas-ui` 8/8, `m17-ensayo` y `operations`.

**No comprobado:**
- **Nada en una base real:** ni el sandbox ni la Preview tienen las candidatas. En la Preview, con el interruptor encendido, la página carga pero las franjas no.
- **El Studio con sesión real de dueño.**
- **Concurrencia real con varias conexiones:** PGlite tiene una sola. La protege el candado por local, como en el libro.
- **El botón «Reservar» de la web no se ha tocado:** el dueño pone el enlace a mano (`visit.bookingUrl`).
- **Avisos al cliente:** no hay ninguno.

**Decisión de Juan:**
1. **Cupo por defecto: 2** reservas a la vez por franja (contando 90 minutos y todos los canales). Franjas por defecto: 13:30–14:30 y 20:30–21:30; grupo máximo, 6; antelación, 30 días. ¿Valen?
2. **Contacto que se pide:** nombre y **un** teléfono o correo, con la casilla obligatoria para enviar. M16 debe decir si la casilla puede ser condición para reservar, o si el contacto se guarda para gestionar la reserva y la casilla queda solo para el aviso.
3. **Canal de avisos:** **ninguno en este tramo.** Correo, SMS o WhatsApp **oficial** (WhatsApp Business), por decidir; el consentimiento ya queda guardado con su alcance.
4. **Si el botón «Reservar» de la web lleva aquí por sí solo** cuando el módulo esté encendido, o lo sigue poniendo el dueño.
5. **Cuándo pasan las dos candidatas a `migrations/`**, y un ensayo en el sandbox antes.
