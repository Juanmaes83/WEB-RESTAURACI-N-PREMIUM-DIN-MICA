# M17 · Libro de reservas en la base (21/12/2026) — candidata, sin fusionar

**Estado:** esta PR va sobre #290 (reservas extraídas sin legal). Pasa el libro de reservas del navegador a la base, como M03 y M08. La tabla es **candidata** (`supabase/candidates/`), sin aplicar en ningún entorno. **Sin cobros:** la señal sigue siendo la simulación de #290.

## Qué hace

**`supabase/candidates/restaurant_reservations.sql`**

- **Tabla `restaurant_reservations`:**
  - un solo libro para web, teléfono, sin reserva y marketplace, por local (`location_id`);
  - datos mínimos: nombre o alias y notas para el equipo, **sin teléfono ni correo**.
- **Sin huecos dobles:** una mesa no puede tener dos reservas activas (pendiente, confirmada o sentados) el mismo día a la misma hora. Lo garantiza un índice único parcial de la base. Cancelar o marcar «no vino» libera la mesa; una reserva sin mesa asignada no choca.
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
- `tests/m17-reservas-pg.mjs`: **9/9** sobre las migraciones reales (PGlite). Cubre:
  - sin huecos dobles;
  - la liberación de la mesa al cancelar;
  - los caminos de estado y el historial;
  - las columnas que no se pueden tocar;
  - el aislamiento entre dueños, anónimos y sesiones anónimas;
  - los límites de datos y el borrado en cascada.
- `tests/m17-reservas-ui.mjs`: **6/6** en Chromium, móvil y escritorio. Comprueba:
  - apuntar una reserva;
  - el aviso de mesa ocupada sin llamar a la base;
  - los botones según el estado;
  - el resumen;
  - que no desborda;
  - el aviso si falta la tabla.
- El e2e de Studio sigue en verde; su simulador conoce la tabla nueva.

**Sin probar:**
- **El sandbox de Supabase y la Preview:** necesitan tu permiso, como en #282 y #284.
- **No hay reserva pública:** el cliente aún no reserva desde la web.
- **No hay avisos al cliente** ni lista de espera (C05).
- **No hay prepago real** (C06): necesita lo legal publicado.

**Decisión de Juan:**
1. **Si probamos en el sandbox y la Preview** (sandbox `rvkfzqdyjclfmnxwmuga` y un bypass temporal que se revoca al acabar).
2. **Reserva pública desde la web:**
   - cuántas reservas por franja;
   - duración de la mesa;
   - si se pide teléfono o correo, lo que exige consentimiento.
3. **Avisos al cliente,** cuyo canal está por decidir. WhatsApp, solo el oficial.
4. **Cuándo pasa a `migrations/`.**
