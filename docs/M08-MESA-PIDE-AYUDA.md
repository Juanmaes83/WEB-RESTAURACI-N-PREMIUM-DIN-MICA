# M08 · Mesa que pide ayuda (en rama, 21/12/2026)

**Estado:** M08 es de la fase 3. Se adelanta en rama, **apilada sobre M03 (#282)** y sin fusionar, siguiendo la indicación de Juan del 21/12 («sigue con fichas»). Es parte de la piedra C04. La migración es candidata (`supabase/candidates/restaurant_table_calls.sql`, que requiere la de M03) y no se ha aplicado en ningún sitio.

## Qué hace

- **Nuevo destino del QR: «Pantalla de mesa».** Se elige en Studio como cualquier otro destino de M03. Desde esa pantalla el cliente puede:
  - ver la carta;
  - llamar al camarero;
  - pedir la cuenta;
  - dejar su opinión.

  Es el único destino que lleva el código de la mesa en la URL (`/mesa.html?r=<local>&c=<código>`): sin él no se sabe qué mesa llama.
- **Sin registro y sin duplicados:**
  - al pulsar, el cliente ve «Aviso enviado»;
  - si pulsa otra vez, no se crea otro aviso: se le recuerda cuánto lleva esperando;
  - la base garantiza que haya un solo aviso abierto por mesa y tipo.
- **Un único recordatorio, sin spam.** Si lleva más de 3 minutos sin atender, la segunda pulsación lo marca «Reiterado» una sola vez, y en el panel sube al principio.
- **Estado en el móvil:**
  - «En camino» cuando el personal lo marca;
  - se refresca cada 10 s mientras haya avisos abiertos y la pestaña esté visible.
- **Panel «Avisos de mesa» en Studio:**
  - avisos abiertos, primero los reiterados y después los más antiguos;
  - botones «En camino» y «Atendido»; los estados solo avanzan y la hora de cada paso la pone la base;
  - debajo, los tiempos de respuesta de hoy por tipo y por mesa (mediana, desde el aviso hasta «en camino»).
- **Sin datos del cliente.** Ni chat, ni propinas, ni comandas (fuera de alcance según C04).

| Pieza | Archivo |
|---|---|
| Tabla `restaurant_table_calls`, disparador de estados, RLS del dueño, `restaurant_table_call` y `restaurant_table_status` (solo `service_role`), destino «mesa» | `supabase/candidates/restaurant_table_calls.sql` |
| Rutas `POST /api/quotes` con `action:'call'` y `action:'table'` (sin funciones nuevas) | `server/table-calls.mjs`, `server/commerce-http.mjs` |
| Destino «mesa» en el QR | `server/qr.mjs`, `qr-landing.mjs`, `studio-qr.mjs` |
| Pantalla de mesa | `mesa.html`, `mesa-screen.mjs` |
| Panel del personal | `studio-table-calls.mjs`, y una línea en `restaurant-cloud-preview.js` |
| Pruebas | `tests/m08-mesa-pg.mjs`, `tests/m08-mesa-ui.mjs`, el simulador de `tests/restaurant-cloud-preview-e2e.mjs` y `.github/workflows/m03-qr.yml` |

## Validado / Sin probar / Decisión de Juan

**Validado (en local, 21/12):**
- `m08-mesa-pg` 10/10, con PGlite sobre las migraciones reales más las candidatas de M03 y M08:
  - el destino «mesa» lleva el código;
  - un solo aviso por tipo; el recordatorio llega a los 3 minutos y una sola vez;
  - mesa de otro local, local sin publicar, tipo raro o código mal formado no crean nada;
  - estado para el móvil;
  - el dueño avanza sus avisos con la hora de cada paso y no puede ir hacia atrás, cambiar otros campos ni insertar;
  - otro dueño y anónimo no ven nada; las funciones son solo de `service_role`;
  - se puede volver a llamar tras «Atendido»;
  - la ruta responde 201/200/422/404 con `no-store`;
  - al borrar el local se borra todo en cascada.
- `m08-mesa-ui` 14/14, con Chromium en escritorio y móvil:
  - pantalla de mesa: aviso, repetición con espera y recordatorio, «En camino», enlaces y código no válido;
  - el salto del QR solo sigue «mesa» con un código bien formado;
  - panel: orden, «En camino» y «Atendido», resumen del día y entorno sin tablas.
- Sin cambios: `m03-qr-pg` 9/9, `m03-qr-ui` 14/14, Studio completo (e2e) y `site-public-pg`.

**Validado en la Preview conectada al sandbox (21/12, con permiso de Juan):** Preview `a50bd4e` (`restaurant-class20-review-fdk61mf68-…`) y LÚMINA del sandbox. Las candidatas de M03 y M08 se aplicaron tal cual, con una mesa de prueba con destino «mesa». Desde un móvil (Chromium, 390 px):
- **Salto:** el QR (`q.html`) lleva a `mesa.html?r=…&c=…` con el nombre de la mesa, y deja 1 escaneo con destino «mesa».
- **Avisos:** la primera pulsación da «Aviso enviado»; la segunda, «Ya está pedido». En la base hay **una sola fila**.
- **Recordatorio:** con el aviso de hace 4 minutos, una nueva pulsación muestra «…llevas 4 minutos esperando. Lo hemos vuelto a avisar.»
- **Personal, con RLS real de Supabase** (rol `authenticated` y el id del dueño, por SQL):
  - otro usuario ve 0 avisos y actualiza 0;
  - el dueño pasa el aviso a «en camino» (con hora) y el móvil muestra «En camino: el camarero viene a la mesa.»;
  - después lo marca «atendido», con las horas en orden, y la mesa queda sin avisos abiertos.
- **API directa:**
  - 201 al crear y 200 al repetir (el mismo aviso);
  - 404 con otro local y 422 con un tipo raro.
- **Limpieza:** tablas y funciones quitadas del sandbox (quedan 3 proyectos y 1 publicación) y bypass revocado (302).

**Sin probar:**
- el panel de Studio con la sesión real del dueño (los permisos se comprobaron por SQL con su id, no desde el navegador);
- un servicio real con personal mirando el panel.

El panel se refresca cada 15 s: no es tiempo real ni hace sonar nada.

**Decisión de Juan:**
1. **Canal de aviso para sala.** C04 exige un canal que el personal mire de verdad. Hoy es el panel de Studio, refrescado cada 15 s. ¿Hace falta un sonido, una notificación o una pantalla de sala?
2. **Tiempo del recordatorio:** 3 minutos, fijo en la base.
3. **Límite de frecuencia.** Quien tenga la foto del QR puede llamar desde fuera del local, aunque solo deja un aviso abierto por tipo.
4. **El código de la mesa en la URL** del destino «mesa». Ya figuraba como decisión pendiente de M03.

## Dormida en Producción (Lote B, 22/12/2026)

- Mismo interruptor que M03: `RESTAURANT_QR_TEST=1`, apagado por defecto y **nunca en Producción**.
- Sin él, `POST /api/quotes` con `action:'call'` o `'table'` responde 404 `qr` sin tocar la base. `mesa.html` lleva a la carta del local (en el primer momento se ven los botones, sin que se envíe nada). Studio no monta el panel de avisos.
- Migraciones solo candidatas (`restaurant_qr_codes`, `restaurant_table_calls`): fusionar no aplica nada.
- Una mesa retirada (M03) no llama.
- Pruebas: `m08-mesa-pg` 11/11 (apagado y Producción no llaman ni escriben), `m08-mesa-ui` 15/15 (dormida va a la carta) y el e2e de Studio (sin panel).
