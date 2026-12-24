# M17 · Reservas: extraídas de la rama de reservas sin arrastrar lo legal (21/12/2026)

**Estado:** M17 es de la fase 3. Juan pidió el 21/12 «extrae M17 reservas sin arrastrar legal». La rama `feat/reservations-prepaid-pricing` contenía `feat/legal-cookies-calc` entera. Aquí entra **solo lo de reservas**, en una rama nueva desde `main`, sin fusionar. Las dos ramas de origen **no se tocan**.

## Qué se ha traído y qué no

Vienen de los commits de reservas `145e7cc` y `b514673` (Juan, 18/12):

| Archivo | Qué es | Cómo entra |
|---|---|---|
| `reservations-ledger.js`, `reservations-ledger-ui.js` | Libro de reservas multicanal y multilocal sobre las mesas, la disponibilidad y la cancelación de Class 41 | **Tal cual** |
| `prepayment.js` | Señal antiausencias (fija, por comensal o porcentual), **siempre simulada**: sin `fetch`, sin proveedor, sin tarjeta | **Tal cual** |
| `reservas.html`, `prepago.html` | Páginas de demo (`noindex`), con los datos guardados en el navegador | **Sin legal:** quitados las hojas y scripts de legal y de cookies, los enlaces a privacidad, condiciones, tarifas y calculadora, y el pie con marcadores de razón social. Llevan su propio estilo base |
| `operations.css` | Estilos de las demos | Variables y clases renombradas de `legal-*` a `rb-*`. Además, un arreglo: la casilla de consentimiento salía separada de su texto |
| `reservas-base.css` | Nuevo: solo el estilo genérico que usaban (tipografía, tablas, botones), con prefijo `rb-` | Sin textos legales |
| `tests/operations.mjs` | 9 pruebas del libro, la integración con Class 41, la señal y las páginas | Sin el caso de `tarifas.html`. Ahora **exige que no haya** nada de legal en las páginas |

**No entra:**
- `tarifas.html`: página de precios con marcadores. El precio no está decidido y no se publica.
- Todo `feat/legal-cookies-calc`: aviso legal, privacidad, condiciones, cookies y la calculadora de C12.

El workflow nuevo `m17-reservas.yml` falla si algún archivo de legal aparece en la rama.

## Validado / Sin probar / Decisión de Juan

**Validado en local (21/12):**
- `node --test tests/operations.mjs` 9/9.
- **En Chromium, móvil (390 px) y escritorio, las dos páginas:**
  - se guarda una reserva demo y aparece en el libro;
  - se guarda una señal simulada («No se ha cobrado ni autorizado ningún importe»);
  - sin errores, sin desbordar el ancho y **sin pedir ningún archivo de legal ni de cookies**.

**Sin probar / lo que aún no es:**
- **Es una demo de navegador:** no hay base de datos, sincronización entre dispositivos ni cobro real de la señal.
- Las piezas de C05 (lista de espera por QR con aviso) y C06 (prepago con reglas del local y cobro real) **no están construidas**. Esto es su material de partida.
- No se ha probado en la Preview.

**Decisión de Juan:**
1. **Si estas páginas de demo deben estar en el sitio** al fusionar (`noindex`, sin enlaces desde la portada), o solo en la rama.
2. **Siguiente paso de M17:**
   - pasar el libro a la base (como M03 y M08), con avisos por el canal que se decida;
   - y, para el cobro de la señal, prepago real con Stripe en modo prueba. Eso exige términos y legal publicados, así que no se hace hasta que lo legal esté cerrado.
3. **Qué hacer con las ramas de origen,** que se quedan como están: `feat/legal-cookies-calc` para M16 y la calculadora; `feat/reservations-prepaid-pricing`, ya extraída.

## Dormida en Producción (Lote D, 22/12/2026)

- Interruptor de URL `?reservas=ensayo`, apagado por defecto (`reservas-ensayo.js`, el primer script de `reservas.html` y `prepago.html`).
- Sin él, la página se oculta entera y solo dice «Página de ensayo. No disponible.»; los scripts de la interfaz no arrancan ni tocan el almacenamiento del navegador.
- Encendida, los enlaces entre las dos páginas conservan el interruptor. Comprobado en navegador.
- Sin migración, sin red y sin cobros: todo es simulación local. Lo legal no entra.
- **Queda a la vista:** los archivos existen en la web, sin enlace desde la portada; quien los abra sin el parámetro solo ve el aviso.

## Corrección tras la auditoría de Muse (22/12/2026)

- `?reservas=ensayo` **ya no basta fuera de `localhost`**. En cualquier sitio publicado decide el servidor: `/api/quotes` con `reservas-ensayo-status` responde encendida solo con `RESERVAS_ENSAYO_TEST=1` y **nunca en Producción** (además, en Producción `prepare` ya da 503).
- Mientras el servidor no contesta, la página está oculta y la interfaz no arranca (`reservations-ledger-ui.js` y `prepayment.js` esperan al evento `reservas:ensayo`). Error, respuesta dudosa o sin red → apagada.
- `localhost` sigue encendiéndose solo con la dirección, para el desarrollo y las pruebas.
- Prueba nueva `tests/m17-ensayo.mjs` (16/16): ruta del servidor; localhost; Producción (503), dominio propio, respuesta dudosa y sin red; Preview encendido; respuesta diferida.
- **`RESERVAS_ENSAYO_TEST=1` puesta solo en Preview** el 22/12, por decisión de Juan. **En Producción no hay nada**: allí sigue apagada aunque se ponga `?reservas=ensayo`.

**22/12/2026 · #291 (libro en la base):** `main` traído con conflictos resueltos; el check `paper` falló una vez en `tests/kitchen-public-e2e.mjs` (corregido el 22/12: primero se atribuyó por error a `tests/kitchen-public-pg.mjs`; arreglo en #299) (fallo intermitente de cocina pública registrado en #297, ajeno a #291; 3/3 en verde en local). Juan autoriza este commit para repetir los checks.
