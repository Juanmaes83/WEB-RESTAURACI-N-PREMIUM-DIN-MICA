# C05 · Lista de espera por QR con aviso (21/12/2026) — en rama, sin fusionar

**Estado:** es la piedra C05, dentro de M17. Juan la pidió el 21/12 («C05, C06 y C10–C12 en borrador esta noche, sin fusionar»).
- La tabla es **candidata** (`supabase/candidates/restaurant_waitlist.sql`), sin aplicar en ningún entorno.
- No se vende ni se enseña como funcionando: la piedra exige que antes estén cerradas la producción (M01), el piloto (M02) y lo legal (M16).

## Qué hace

**El cliente** (`espera.html?r=<local>`, desde el QR de la puerta):
- se apunta con nombre o alias y personas, **sin teléfono ni correo**;
- ve su posición aproximada («Hay 2 grupos delante de ti»), sin ninguna hora prometida;
- cuando le ofrecen mesa, lo ve en la misma página (que se consulta cada 15 s): «¡Tu mesa está lista! Mesa 4», con los minutos de gracia en cuenta atrás y los botones «Voy» y «Ya no vengo»;
- si recarga o reintenta, no se duplica: el navegador guarda su clave.

**El equipo** (panel «Lista de espera» en Studio):
- abre o cierra la lista (cerrada por defecto);
- fija los minutos de gracia (2–30) y el grupo máximo (1–20);
- ve la cola con personas y minutos de espera;
- ofrece una mesa a una persona;
- marca «sentado» o «no vino» en un toque;
- cuenta las **mesas rellenadas hoy desde la lista**.

**Base (candidata):**
- un apunte activo por clave del navegador;
- **una mesa ofrecida a una sola persona a la vez** (índice único parcial);
- estados solo por caminos válidos;
- la gracia la calcula la base;
- RLS: solo el dueño ve su lista;
- el público entra solo por las funciones `security definer`, que ejecuta `service_role` a través de `POST /api/quotes` (acciones `wait`, `waitStatus` y `waitAnswer`), **sin funciones nuevas en Vercel**;
- como mucho 60 esperando.

## Validado / Sin probar / Decisión de Juan

**Validado en local (21/12):**
- `tests/c05-espera-pg.mjs`: **12/12** sobre las migraciones reales (PGlite). Cubre:
  - cerrada por defecto;
  - el reintento no duplica;
  - la oferta única;
  - gracia, «voy» y «no vino»;
  - caminos de estado;
  - la medición;
  - el aislamiento;
  - la cola llena;
  - la ruta HTTP;
  - la cascada.
- `tests/c05-espera-ui.mjs`: **4/4** en Chromium. Recorre el flujo completo con dos clientes y el panel:
  - recargar no duplica;
  - la misma mesa no se ofrece a dos personas;
  - «no vino» libera la mesa;
  - «ya no vengo» saca de la lista;
  - sin errores y sin desbordar en móvil.
- El e2e de Studio sigue en verde.

**Sin probar / lo que no es:**
- **El aviso solo llega si el cliente tiene la página abierta.** No hay SMS, correo, WhatsApp ni notificación push. Un canal real exige consentimiento y lo legal publicado (M16).
- **No hay sandbox ni Preview.** Igual que en #284 y #291, necesitan el permiso de Juan.
- **Una cola falsa desde una foto del QR** solo se limita con el tope de 60 y con el cierre de la lista; no se ha resuelto.
- **No está unida a las reservas de M17** (#291). La mesa ofrecida es texto libre: no bloquea el libro de reservas.

**Decisión de Juan:**
1. **Canal de aviso real** (cuál, con qué consentimiento y coste). WhatsApp, solo el oficial.
2. **Reglas por defecto:** minutos de gracia (hoy 5), grupo máximo (hoy 8) y tope de la cola (hoy 60).
3. **Si la mesa ofrecida debe ocupar el libro de reservas de M17** (los 90 minutos).
4. **Ensayo en el sandbox y la Preview.**

## Dormida en Producción (Lote D, 22/12/2026)

- Interruptor de servidor `WAITLIST_TEST=1`, apagado por defecto y nunca en Producción (`waitlistEnabled` en `server/waitlist.mjs`; acción `espera-status` de `/api/quotes`).
- Apagada: `wait`, `waitStatus` y `waitAnswer` responden 404 sin tocar la base; `espera.html` dice «La lista de espera no está disponible ahora» sin formulario y sin guardar nada; Studio no monta el panel.
- En Producción, además, `prepare()` corta antes (local no habilitado → 503).
- Funciones solo candidatas (`supabase/candidates/restaurant_waitlist.sql`). Trae main (Lote A) sin conflictos.
- **Queda a la vista:** `espera.html` existe en la web, sin enlaces; sin el interruptor solo enseña el aviso.
- `c05-espera-pg` 12/12, `c05-espera-ui` 5/5, `restaurant-cloud-preview-e2e` en verde.

## Arreglo tras el ensayo en Preview (22/12/2026)

- En la Preview del ensayo (`ensayo/dormidas-22-12`, sandbox) la página de espera pintaba un «null» suelto bajo la explicación cuando no había mensaje.
- Causa: `replaceChildren` recibía `null` y lo convertía en texto. Ahora el mensaje solo entra si existe.
- `c05-espera-ui` comprueba que no aparece: falla sin el arreglo y pasa con él (5/5).
