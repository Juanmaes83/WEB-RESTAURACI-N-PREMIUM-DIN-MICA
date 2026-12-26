# M03 · QR dinámico por mesa y local (adelantado en rama, 21/12/2026)

**Decisión de Juan (21/12):** «Adelanta M03 en rama sin fusionar». M03 es de la fase 2; la puerta de la fase 1 (M01, M02, M16) sigue abierta. Por eso esta rama **no se fusiona** y la migración es **candidata** (`supabase/candidates/`), no aplicada a Producción. Base de la piedra C04 («QR que no se reimprime nunca»).

## Qué hace

- **Un QR por mesa** (u hoja A4). El papel lleva `/q.html?c=<código>&r=<local>`. El código lo genera la base (16 caracteres hexadecimales, desde el 22/12) y no cambia nunca.
- **El destino se cambia desde Studio**, para todo el local o para una mesa: la carta, «Dejar opinión» (`opinion.html`) o el club (`cuenta.html`). Destinos cerrados: siempre páginas propias del local, nunca una dirección libre (sin redirecciones abiertas).
- **Destino seguro:** si la API falla, tarda más de 4 s, el código no existe, es de otro local o la respuesta no es un destino propio del mismo local, `q.html` abre **la carta del local**. Nunca una página muerta. `location.replace`: el salto no queda en el historial.
- **Registro de escaneos:** cada resolución guarda local, mesa, destino y hora, sin datos del cliente. El panel muestra los escaneos de los últimos 30 días por mesa.
- **Sin borrar desde el panel:** un QR impreso debe seguir funcionando. Si se borra el local, se borra todo en cascada.

| Pieza | Archivo |
|---|---|
| Tablas `restaurant_qr_codes`, `restaurant_qr_settings`, `restaurant_qr_scans`, RLS del dueño y `restaurant_qr_resolve` (solo `service_role`) | `supabase/candidates/restaurant_qr_codes.sql` |
| Resolución: `POST /api/quotes {restaurantId, action:'qr', code}` (sin funciones nuevas de Vercel) | `server/qr.mjs`, `server/commerce-http.mjs` |
| Página de salto | `q.html`, `qr-landing.mjs` |
| Panel «QR de mesa» en Studio (con la sesión del dueño) | `studio-qr.mjs`, una línea en `restaurant-cloud-preview.js` |
| Pruebas y workflow | `tests/m03-qr-pg.mjs`, `tests/m03-qr-ui.mjs`, `.github/workflows/m03-qr.yml` |

## Validado / CI verde sin probar / Decisión de Juan

**Validado (local, 21/12):**
- `m03-qr-pg` 9/9 sobre las migraciones reales en PGlite: el dueño crea y cambia solo lo suyo; no elige el código; otro dueño y anónimo no ven nada; destino mesa → local → carta; valores fuera de lista rechazados; el «upsert» del panel funciona y no puede mover el ajuste a otro local; cada resolución deja un escaneo y nadie puede escribirlos; la resolución es solo de `service_role`; código raro o desconocido no deja escaneo; código de otro local o local sin publicar → 404; la ruta está apagada sin `COMMERCE_ENABLED` y responde `no-store`; cascada al borrar el local.
- `m03-qr-ui` 14/14: salto correcto; siete fallos distintos (503, 502, 404, otro local, dominio ajeno, `//` ajeno, red) y tiempo agotado → carta; código mal formado → carta sin preguntar; local no válido → aviso sin salto; `q.html` en escritorio y móvil salta y no queda en el historial; panel: crear mesa, destino del local y de la mesa, escaneos de 30 días, PNG descargable con la dirección fija, sin botón de borrar, y aviso si el entorno no tiene las tablas.

- `restaurant-cloud-preview-e2e` (Studio completo con el servidor simulado): el simulador ahora conoce `restaurant_qr_*` (solo lectura, sin mesas). Sin eso fallaba la CI `preview` del primer commit.

**Validado en la Preview conectada al sandbox (21/12, con permiso de Juan):** Preview `4fedbe0` (`restaurant-class20-review-pmsabuv5p-…`) y LÚMINA del sandbox. La candidata se aplicó tal cual, con una mesa de prueba.
- Sin destino → la carta de LÚMINA, en escritorio y en móvil. El botón «atrás» no vuelve al salto.
- Destino de la mesa «opinión» → `opinion.html` en los dos, sin reimprimir.
- Destino del local «club», con la mesa sin destino → `cuenta.html`.
- Código desconocido → 404 y la carta.
- La API responde siempre `Cache-Control: no-store`.
- Escaneos registrados: 2 por cada destino.
- **Defecto encontrado y corregido:** una petición con el código bueno y el id de otro local se rechazaba (404) pero dejaba un escaneo. Ahora `restaurant_qr_resolve(código, local)` no resuelve ni registra si el local no coincide. Probado en PGlite. La versión corregida no se ha vuelto a ensayar en el sandbox.
- Limpieza: tablas y función quitadas del sandbox (quedan 3 proyectos y 1 publicación, como antes) y bypass revocado (302). Se aplicó con `execute_sql`, sin registro de migración.

**Sin probar:** el panel con una sesión real de Studio (no tengo sesión de dueño en el sandbox); leer el QR impreso con varios móviles; volumen de escaneos (sin límite de frecuencia: un escaneo falso repetido infla el contador).

**Decisión de Juan:**
1. Cuándo pasa la candidata a `supabase/migrations/` (tras cerrar la fase 1).
2. Si añadir destinos de promoción con caducidad (hoy no: exigiría una lista de direcciones permitidas).
3. Si la mesa debe viajar al destino (p. ej. para M08, «mesa que pide ayuda»).
4. Límite de frecuencia del registro de escaneos.

## Lote B (22/12/2026): tope del registro, retirar sin borrar y código de 16 hex

- **Código de 16 hexadecimales** (64 bits), puesto por la base. La página de salto y el servidor rechazan cualquier otro formato.
- **Tope del registro de escaneos:** como mucho 30 por código cada 10 minutos y 5000 por local al día. Pasado el tope, o si el registro falla, el QR **abre igual**: solo deja de anotarse el escaneo (`logged:false`). Probado con un fallo forzado del registro.
- **Retirar mesa sin borrar:** `retired_at`. La mesa sale de la lista y se ve en «Mesas retiradas». Su papel sigue abriendo, pero siempre la carta del local; su nombre queda libre y se puede recuperar si no hay otra activa con el mismo nombre.
- **Dormida (decisión de Juan, 22/12):** interruptor de servidor `RESTAURANT_QR_TEST=1`, apagado por defecto y **nunca en Producción** (`VERCEL_ENV=production` lo ignora). Sin él:
  - `POST /api/quotes {action:'qr'}` responde 404 `qr` y no toca la base: `q.html` abre la carta del local;
  - `{action:'qr-status'}` responde `enabled:false` y Studio **no monta** el panel «QR de mesa» (ni pide nada a `restaurant_qr_*`);
  - la migración sigue solo como candidata (`supabase/candidates/restaurant_qr_codes.sql`): fusionar no aplica nada.
- **Queda a la vista al fusionar:** el archivo `q.html` existe en la web, sin enlace desde ningún sitio y sin códigos impresos; quien lo abra a mano va a la carta del local (o a «código no válido» sin local).
- **Sin probar:** la concurrencia real del tope (PGlite es una sola conexión) y la Preview con este commit.

**22/12/2026 · fusión por lotes:** `main` traído antes de fusionar; el check «humo» se canceló a los 15 min instalando Chromium (lentitud del servidor de paquetes de Ubuntu en GitHub, sin fallo de código). Juan autoriza este commit para repetir los checks.

## Tramo 26/12/2026: hoja A4 de QR y escaneos por mesa (dormido)

Rama `m03/hoja-y-escaneos`, PR en borrador. **No se fusiona sin la auditoría de Muse y el OK de Juan.** Sigue dormido con `RESTAURANT_QR_TEST`: sin el interruptor, Studio no monta el panel y nada de esto se ve. No toca `q.html`, ni el club, ni la candidata SQL.

**Qué añade (todo en `studio-qr.mjs`):**
- **Hoja A4 para imprimir:** botón «Hoja A4 para imprimir (N mesas)» en el panel «QR de mesa». Abre en otra pestaña una hoja con **todas las mesas activas** (las retiradas no). Cuadrícula de 3 × 4 (12 por hoja), el nombre de la mesa bajo cada código, márgenes de 12 mm, `@page` A4 y `@media print` (la barra de ayuda no se imprime). Cada QR es un SVG nítido hecho en el navegador con `vendor/qrcode-generator.js`, el mismo que el PNG del panel: **sin servicios externos**. Lleva la misma dirección fija que el PNG y la etiqueta NFC (`/q.html?c=<código>&r=<local>`). El nombre de la mesa se escapa (no se puede inyectar HTML). Si el navegador bloquea la pestaña, el aviso lo dice y queda el enlace «Abrir la hoja A4».
- **Escaneos por mesa en 7 y 30 días:** del registro que ya existe (`restaurant_qr_scans`, sin datos de quien escanea). La consulta pide ahora también la hora (`select=code,scanned_at`, la más reciente primero). Cada mesa muestra «5 escaneos en 30 días · 2 en 7 días». **Sin datos dice «aún sin escaneos», nunca un 0.** Las mesas retiradas muestran lo mismo, más «abre la carta». Si se llega al tope de 10 000 filas leídas, las cifras llevan «al menos» y una nota lo explica.
- **Se cuentan los escaneos anotados.** Por encima del tope del registro (30 por código cada 10 minutos, 5000 por local al día) el QR abre igual pero no se anota (Lote B), así que la cifra puede quedarse corta. Es lo mismo que pasaba con el contador de 30 días.

| Pieza | Archivo |
|---|---|
| Hoja A4 (`sheetHtml`, `sheetItems`, `qrSvg`) y escaneos (`scanWindows`, `scanText`) | `studio-qr.mjs` |
| Prueba e2e (PGlite + Chromium) | `tests/m03-hoja-escaneos-e2e.mjs` |
| Workflow propio | `.github/workflows/m03-hoja-escaneos.yml` |

**Comprobado en local (26/12):**
- `m03-hoja-escaneos-e2e` 13/13. Postgres real en memoria (PGlite) con las migraciones y la candidata. El panel corre en Chromium y lee la base con la RLS del dueño (un traductor PostgREST mínimo, solo de lectura).
  - Base: el dueño lee la hora de sus escaneos; otro dueño ve 0 filas de ese local; anónimo, rechazado.
  - Cifras con datos sembrados (2 hace 1 día, 3 hace 10 días, 1 hace 40 días): «5 escaneos en 30 días · 2 en 7 días». Mesa sin escaneos: «aún sin escaneos». No aparece ningún «0 escaneos».
  - Hoja: solo las 3 mesas activas, en orden, con su nombre; nada inyectado con un nombre `<img …>`. Cada QR codifica la dirección fija de su mesa (el dibujo coincide con el generado aparte con esa dirección).
  - Impresión: barra oculta, PDF de 1 hoja A4 (595 × 842 puntos) con 3 mesas; QR de unos 42 mm. Con 13 mesas: 2 hojas, 12 en la primera.
  - Pestaña bloqueada: aviso y enlace que abre la hoja.
  - Móvil (390 px): cifras y botón visibles.
  - Interruptor con el servidor de verdad (`/api/quotes`, `qr-status`): **apagado → `enabled:false` y Studio no monta nada ni pide `restaurant_qr_*`**; en Producción, aunque lleve el interruptor, tampoco; encendido en Preview, sí.
- Las pruebas existentes siguen en verde: `m03-qr-pg` 12/12, `m03-qr-ui` 17/17, `m15-nfc-ui` 7/7, `m07-caritas` 13/13, `m08-mesa-ui` 18/18.
- Vista de la hoja revisada en captura (escritorio, 13 mesas, nombre largo en dos líneas).

**No comprobado:**
- La Preview. El panel necesita una sesión de dueño y las tablas `restaurant_qr_*`, que no están en ninguna base (la candidata no se aplica). Por eso no se ha creado la variable `RESTAURANT_QR_TEST` de Preview para esta rama: con ella el panel solo diría «aún no están activados en este entorno».
- Imprimir en una impresora real y leer los QR impresos con varios móviles.
- El diálogo de impresión de Safari y Firefox (probado solo Chromium; el CSS es estándar).
- Locales con más de 10 000 escaneos en 30 días (el caso «al menos» se prueba solo con la función, no con la base).

**Decisiones de Juan (abiertas, no se deciden aquí):**
1. Cuándo pasa la candidata a `supabase/migrations/`.
2. Promociones con caducidad como destino.
3. Si la mesa debe viajar al destino.
4. Si la hoja A4 debe llevar el nombre o el logo del local, o un texto de llamada («Escanea para ver la carta»). Hoy no: el destino cambia y el texto podría mentir.
