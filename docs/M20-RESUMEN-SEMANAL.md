# M20 · Tu semana: resumen de valor solo con lo registrado (en rama, 21/12/2026)

**Estado:** M20 es de la fase 4. Se adelanta en rama, sin fusionar («sigue con fichas», 21/12). Es la pieza 1 de la piedra C12, «informe de valor, no panel de funciones». La función de la base es candidata (`supabase/candidates/owner_week.sql`) y no se ha aplicado en ningún sitio. **No incluye la calculadora**: la de la rama de legal se decide aparte, con tu OK al texto y a los supuestos.

## Qué hace
- **En Studio, «Resumen del día»** (solo el dueño, como hasta ahora), debajo del día, aparece **«Tu semana»**: los 7 días que terminan en el día elegido, frente a los 7 anteriores.
- **Filas,** cada una con la columna «De dónde sale»:
  - pedidos online cobrados;
  - neto cobrado (menos devoluciones) y pedidos devueltos enteros;
  - para recoger y a domicilio;
  - clientes identificados y cuántos repiten (ya habían pedido antes; un pedido anterior devuelto entero no cuenta);
  - canjes del club;
  - presupuestos pedidos, que se rotulan «no son ventas».
- **Nada estimado.** Si en las dos semanas no hay actividad, dice «Sin actividad registrada» en lugar de pintar ceros.
- **Fuera por ahora,** porque aún no se registra en `main`:
  - reservas, huecos, lista de espera y reseñas (M17, M07);
  - escaneos del QR (M03, #282).
  - Se añadirán cuando su módulo registre de verdad.
- **Si la función no está aplicada,** el resumen del día sigue igual y la semana dice «aún no está disponible en este entorno».

| Pieza | Archivo |
|---|---|
| Función `owner_week(local, día final)`, solo para `service_role` | `supabase/candidates/owner_week.sql` |
| Acción `week` en `POST /api/pos` (solo el dueño, como `summary`) | `server/pos.mjs`, `server/commerce-http.mjs` |
| Tabla «Tu semana» (`weekRows`, `weekEmpty`) | `studio-summary.mjs` |
| Pruebas | `tests/m20-week-pg.mjs`, un caso en `tests/studio-kitchen-ui.mjs` y `.github/workflows/servidor-pedidos.yml` |

## Validado / Sin probar / Decisión de Juan

**Validado en local (21/12):**
- `m20-week-pg` 7/7, en PGlite con las migraciones reales y el flujo real de pedido, cobro y cocina:
  - las cifras de esta semana y de la anterior, con sus fechas;
  - un pedido devuelto entero resta del neto y no sirve para «repetir»;
  - un anónimo no cuenta como identificado;
  - otro local da todo a cero;
  - la función es solo de `service_role`;
  - una fecha mal formada da 422 y, sin la función, 503 sin error.
- `studio-kitchen-ui` 13/13, en Chromium:
  - la tabla y sus orígenes;
  - el cambio de día recalcula la semana;
  - sin actividad no pinta ceros;
  - sin la función, lo dice.
- Sin cambios: FS16 5/5 y 6/6, y Studio completo (e2e).

**Sin probar:**
- la Preview contra el sandbox, que necesitaría la candidata y un bypass con tu permiso;
- con datos de un local real: C12 exige números propios del piloto (M02).

**Decisión de Juan:**
1. **Si la semana va de lunes a domingo** o, como ahora, son los 7 días que terminan en el día elegido.
2. **Si se compara siempre con la semana anterior,** o también con la misma semana del mes pasado.
3. **La calculadora de C12,** que está en la rama de legal: cuándo se separa y con qué texto y supuestos.

## Dormida en Producción (Lote D, 22/12/2026)

- Interruptor de servidor `WEEK_SUMMARY_TEST=1`, apagado por defecto y nunca en Producción (`weekEnabled` en `server/pos.mjs`).
- Apagado, la acción `week` de `/api/pos` responde 404 sin tocar la base y en Studio no se pinta nada (ni el aviso «aún no está disponible»). El resumen del día sigue igual.
- Migración solo candidata (`supabase/candidates/owner_week.sql`); no se aplica en Producción.
- `m20-week-pg` 8/8; `studio-kitchen-ui` 13/13 (incluye el caso dormido).
