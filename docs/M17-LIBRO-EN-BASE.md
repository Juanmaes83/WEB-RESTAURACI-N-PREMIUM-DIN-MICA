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
