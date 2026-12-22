# Ensayo de lo dormido en Preview y sandbox (22/12/2026, tarde)

**Qué es:** encender en una Preview aislada lo que el 22/12 quedó dormido en `main` (lotes B, C y D) y probarlo contra el sandbox con datos ficticios. Pedido en la tarea de esta sesión («enciende y prueba en Preview/sandbox todo lo que está dormido»). **Producción no se tocó.** Ninguna migración pasó a `supabase/migrations/`.

## Cómo se hizo (para repetirlo)

1. Rama `ensayo/dormidas-22-12` desde `main` (`d0aa347`), sin PR. Push de la rama: GitHub Actions no corre (solo `main` y PR).
2. Interruptores **solo para esa rama** en Preview: `RESTAURANT_QR_TEST`, `WAITLIST_TEST`, `VISITA_TEST`, `RESERVATIONS_BOOK_TEST`, `CLUB_REPEAT_TEST`, `REACTIVATION_TEST`, `WEEK_SUMMARY_TEST` = `1`. `RESERVAS_ENSAYO_TEST` ya estaba en Preview.
3. Candidatas aplicadas tal cual al sandbox `rvkfzqdyjclfmnxwmuga`, con `execute_sql` y sin registro de migración: `restaurant_qr_codes`, `restaurant_table_calls`, `restaurant_waitlist`, `restaurant_reservations`, `club_repeat`, `customers_reactivation` y `owner_week`.
4. Datos ficticios creados **con la identidad del dueño de prueba** (RLS activa): dos mesas («Mesa ensayo 22-12» con destino `mesa`, «Mesa ensayo opinion» con destino `opinion`), lista de espera abierta y una reserva «Ensayo ficticio A».
5. Preview `900407e` (`restaurant-class20-review-b3xjsc30i-…`), con enlace de acceso temporal de Vercel (caduca a las 23 h).
6. `node tests/ensayo-dormidas-preview.mjs <enlace> <local> <código mesa> <código opinión>`: capturas en `output/ensayo-dormidas/`.

## Validado (Preview + sandbox, 22/12)

**Público, por HTTP real y Chromium (23/23):**
- Los cuatro interruptores responden `enabled:true` solo en esa Preview.
- **M03:** el QR impreso resuelve su destino actual (`mesa`) y anota el escaneo (5 escaneos registrados). El mismo código con otro local da 404.
- **M08:** «Llamar al camarero» dos veces: la primera crea (201), la segunda no duplica (200, `fresh:false`). La mesa ve su único aviso.
- **C05:** apuntarse dos veces con la misma clave del navegador da el mismo apunte.
- Páginas `q.html` → `mesa.html`, `q.html` → `opinion.html`, `espera.html`, `visita.html`, `reservas.html` y `prepago.html` (con `?reservas=ensayo`): sin errores de página y sin desbordar, a 390 y 1280 px.

**Dueño, en el Postgres real del sandbox con su identidad:**
- **M08:** aviso `enviado → en_camino` con hora; volver atrás se rechaza. El cliente lo ve en `mesa.html`: «En camino: el camarero viene a la mesa».
- **C05:** ofrecer «Mesa 4» fija la gracia en la base; volver a «esperando» se rechaza. El cliente lo ve en `espera.html`: «¡Tu mesa está lista! Mesa 4 … Tienes 4:31 para presentarte».
- **M17:** la regla de 90 minutos rechaza otra reserva de «Mesa 9» una hora después (**primer ensayo en el sandbox de esa regla**). Historial `confirmed>seated>completed` escrito por la base.
- **Aislamiento:** otro usuario ficticio ve 0 filas en mesas, escaneos, avisos, cola, ajustes de cola y reservas.
- **M06, M18 y M20:** `club_repeat`, `customers_reactivation` y `owner_week` se ejecutan en el Postgres real. Ni `anon` ni `authenticated` pueden llamarlas (solo `service_role`).

## Defecto encontrado y corregido

- `espera.html` pintaba un «null» suelto bajo la explicación (captura `output/ensayo-dormidas/espera-390.png`). Causa: `replaceChildren` recibía `null` sin mensaje.
- Arreglo en **#300** (borrador): el mensaje solo entra si existe. `c05-espera-ui` lo comprueba; falla sin el arreglo y pasa con él (5/5).

## Sin probar

- **Paneles de Studio con sesión de dueño** (QR y NFC, avisos de mesa, lista de espera, libro de reservas, club que vuelve, volver a invitar, resumen semanal, Herramientas comerciales e informe M05): las rutas piden sesión. No inicio sesión con cuentas reales; la parte del dueño se probó en Postgres con su identidad.
- **M06, M18 y M20 con datos:** el sandbox no tiene pedidos cobrados, así que devuelven ceros. Con datos solo están probadas en PGlite (CI).
- **NFC (M15)** y la hoja impresa: necesitan el panel con sesión y papel.
- Escaneos desde móviles reales.

## Limpieza (hecha)

- Sandbox: tablas y funciones del ensayo borradas. Vuelve a su línea base: 3 proyectos y 1 publicación; 0 tablas y 0 funciones de las candidatas.
- Vercel: los 7 interruptores de la rama quedan a `0`, con la nota «borrar» (la herramienta no permite borrarlos). **Juan:** borrarlos en el panel de Vercel cuando quiera.
- La Preview `900407e` sigue existiendo con los interruptores de su build, pero sin tablas detrás: sus rutas fallan sin datos. El enlace de acceso caduca el 23/12.

## Decisión de Juan

1. Si quiere ver los paneles de Studio: se repite el ensayo (pasos 2–6, unos minutos) y Juan solo inicia sesión en la Preview con la cuenta dueña de prueba del sandbox.
2. Borrar las 7 variables a `0` de la rama `ensayo/dormidas-22-12` y la propia rama.
3. Fusionar #300 tras la auditoría de Muse.
