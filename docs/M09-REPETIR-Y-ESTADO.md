# M09 · Estados del pedido y «repetir mi pedido» (primer tramo, #308, en `main` desde el 23/12/2026, dormido)

**Ficha:** M09 del documento madre (fase 3).

**Qué ya había en `main`** (estudio previo, REA):
- El seguimiento del pedido online (FS13, `seguimiento.html`): estados recibido → preparando → listo, que se actualizan solos cada 20 s, con avisos al móvil opcionales.
- «Mi cuenta» (FS14, `cuenta.html`): pedidos con sus líneas (nombre, cantidad y precio pagado).
- `repeatOrder()` en `commerce/profile.mjs`: sin alérgenos, sin pantalla y sin ruta.

**Lo que faltaba:**
- repetir de verdad desde la cuenta;
- decir el retraso con honestidad, en vez de quedarse en «Preparando»;
- explicar una cancelación (hoy solo sale «Cancelado»).

**Interruptor:**
- `M09_TEST` en el servidor (`POST /api/quotes`, acción `m09-status`), solo si `VERCEL_ENV !== 'production'`.
- Sin él, las dos páginas quedan como estaban. **Sin migraciones.**

## Qué añade

| Pieza | Archivo |
|---|---|
| Reglas puras (repetir, bolsa y estado honesto) | `commerce/repeat-order.mjs` |
| Botón «Repetir» y revisión | `customer-account.mjs`, `cuenta.html` |
| Aviso de retraso y de cancelación | `order-tracking.mjs`, `seguimiento.html` |
| Interruptor | `server/commerce-http.mjs` (`m09-status`) |
| Pruebas | `tests/m09-repetir.mjs` (en `servidor-pedidos.yml`) |

**Repetir mi pedido** (en «Mi cuenta», en cada pedido con líneas guardadas):
- Se revisa con la carta publicada **hoy**, con el mismo catálogo que cobra el servidor (`commerce/catalog.mjs` + `class32-order-model.js`).
- **Precio:** el de hoy. Si ha cambiado, se enseña «antes / hoy» antes de confirmar.
- **No entra en la bolsa, y se dice por qué:**
  - el plato ya no está en la carta, o está oculto;
  - el local lo ha marcado como no disponible;
  - es «a consultar»;
  - es un menú (se elige de nuevo en la carta).
- **Plato con opciones** (tamaño u otras): entra con la opción base y se avisa de elegirla otra vez. No se adivina la opción de la vez anterior.
- **Alérgenos:** los publicados hoy. Si faltan o están «sin confirmar», se avisa de preguntar al equipo. El historial no guarda alérgenos y nunca se usan los de otra vez.
- **«Llevar a la bolsa»:**
  - suma los platos a la bolsa de la carta (la misma clave `restaurant-order:<local>` del Class 32) y abre `/?restaurantSite=<id>`;
  - la carta vuelve a validar la bolsa al abrirse;
  - el precio final lo calcula el servidor al pedir (FS10).

**Estado honesto** (seguimiento):
- **Retraso:** si la hora prevista pasó hace más de 10 minutos y el pedido no está listo (o, a domicilio, no ha llegado), se dice: «Va con retraso… (hace N min)». No se inventa una hora nueva.
- **Sin hora prevista**, no se dice nada.
- **Cancelado:** se explica qué pasa con el pago (devuelto, con su importe, o «si llegaste a pagar, recibirás la devolución») y que llame al restaurante con su referencia.

## Validado / Sin probar / Decisión de Juan

**Validado (en local, 23/12):**
- `tests/m09-repetir.mjs` **9/9**:
  - modelo, con 8 casos de línea;
  - alérgenos;
  - la bolsa usa la misma clave y la carta la acepta con su `sanitize`;
  - retraso y cancelación;
  - interruptor;
  - Chromium a 390 px: cuenta dormida y encendida, seguimiento con retraso y con cancelación.
- Siguen en verde FS13 (5/5 y 7/7) y FS14 (3/3 y 7/7).
- Las pruebas de pantalla de FS13 y FS14 ahora simulan `/api/quotes` apagado.

**Validado en Preview (23/12)**, con detalle en [`ENSAYO-M04-M09-23-12.md`](ENSAYO-M04-M09-23-12.md):
- «Repetir» con la carta publicada real del sandbox (LÚMINA): precios y alérgenos de hoy, y lo que ya no está se dice;
- retraso y cancelación en el seguimiento, con el interruptor real.
- La sesión del cliente y el pedido anterior están simulados: el sandbox no tiene pedidos.

**Dos fallos que encontró el ensayo, arreglados:**
1. Con una carta **sin pedidos desde la web** (`modules.order.enabled: false`), no se ofrece la bolsa; se dice que se pida en el local.
2. Los nombres y alérgenos salen **en el idioma de la carta** (`i18n.es.dishes`), no los datos base en inglés.
- `tests/m09-repetir.mjs` **12/12**.

**Sin probar:**
- con la sesión real de un cliente: el sandbox no tiene pedidos, y el enlace directo está en el documento del ensayo;
- abrir la carta con una bolsa repetida **y el pedido encendido** (LÚMINA lo tiene apagado);
- un cliente real del club.

**Decisión de Juan:**
1. **Consentimiento para el historial.** Hoy el historial lo ve quien entra con su correo verificado (FS14). La ficha dice «con consentimiento». ¿Basta con esa entrada o hace falta un permiso aparte, «guardar mis pedidos para repetirlos»? Un permiso aparte necesita un cambio en la base.
2. **Pedidos desde la mesa.** No hay modo «en mesa» en cocina ni en el pedido. Seguir un pedido hecho en la mesa necesita una migración (modo nuevo) y no entra en este tramo.
3. **Estado por barra o cocina.** Hoy hay un solo estado por pedido. Separarlos también necesita una migración.
