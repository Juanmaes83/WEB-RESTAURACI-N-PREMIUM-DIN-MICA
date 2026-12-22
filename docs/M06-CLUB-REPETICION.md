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
- **Alta en un escaneo desde el QR de la mesa:** depende de M03 (#282).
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
