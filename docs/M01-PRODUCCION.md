# M01 · Cerrar producción: inventario y prueba de humo (20/12/2026)

Ficha M01 del documento madre de Food Studio (fase 1, «Cierre»), que vive fuera de este repo. Este archivo es el **inventario escrito de ajustes de producción** que pide la ficha. No enciende nada: dice qué falta, en qué orden y quién lo hace.

**Hecho cuando** (criterio de la ficha): una persona sin acceso técnico abre la ficha de un local en producción y recorre carta, pedido y club con datos reales; la portada carga sin error; y existe esta lista, revisable por cualquiera.

## 0. Niveles de evidencia

| Nivel | Qué significa aquí |
|---|---|
| **Verificado (20/12)** | Comprobado hoy, con la fuente indicada |
| **Según el repo** | Lo dice el código o la documentación de `main`; no lo he visto en vivo |
| **Sin comprobar** | Requiere acceso al panel de Vercel, Supabase o Stripe; no tengo ese acceso ni debo tocar secretos |

## 1. Foto de hoy

- **Portada de producción:** `https://restaurant-class20-review.vercel.app/` responde **200**, con el título «LÚMINA | Restaurante». *Verificado el 20/12, desde fuera y sin sesión; solo el estado HTTP y el título, no el contenido.* El 18/12 había dado 403.
- **Corrección del 29/12:** la base de Producción **sí existe** desde el 21/12 y es distinta de la de ensayo. La línea siguiente era cierta el 20/12.
- **Base de datos de Producción:** no existe. *Según el repo* (`docs/DOMINIOS-HOSTING.md`, 17/12). Solo hay sandbox: `rvkfzqdyjclfmnxwmuga` (`docs/FICHA-05-SERVIDOR.md`).
- **Comercio, cocina, contacto, Connect y facturación:** apagados por defecto. Sin `COMMERCE_ENABLED=1` responden 503, y en Producción además exigen `COMMERCE_ALLOW_PRODUCTION=1` o `BILLING_ALLOW_PRODUCTION=1`. *Según el código:* `server/commerce-http.mjs` y `server/billing-http.mjs`.
- **Studio con sesión** (editar, publicar, equipo, bandeja de cocina): solo funciona en Preview. *Según el código* (riesgo R0). En Producción solo puede funcionar la web pública de lectura.
- **Plan de Vercel:** **Pro**, decidido por Juan el 20/12. Hobby no permite uso comercial.

## 2. Inventario por cuenta

### 2.1 Supabase · base de datos de Producción

| # | Qué | Estado | Quién |
|---|---|---|---|
| 1 | Crear el proyecto de Producción. No usar `rubik-preview` ni `rubik-funding-os-preview` | No existe (según el repo) | **Juan** |
| 2 | Revisar la app externa autorizada el 17/12 con lectura y escritura sobre la organización. Quitarla si no hace falta | Sin comprobar | **Juan** |
| 3 | Aplicar en orden las 17 migraciones de `main` (lista en 2.1.1) | Pendiente; depende del 1 | Claude prepara el orden y la comprobación; **Juan da el OK** y aplica, o autoriza aplicar |
| 4 | Migraciones de PR abiertas: `20261217200000_attention_sync.sql` (#256) y las 8 de dominios (#255) | **No aplicar** hasta fusionar su PR | — |
| 5 | SQL candidato de #257 y #258 (`supabase/candidates/`) | No es migración: no se aplica | — |
| 6 | Auth: protección de contraseñas filtradas, enlace por correo de FS14 con SMTP propio (Resend) | Sin comprobar | **Juan** |
| 7 | Storage: bucket privado de borradores y fotos con URLs firmadas | Sin comprobar | Claude lo comprueba tras el 3 |
| 8 | Prueba de RLS con usuarios de dos locales distintos: uno no ve lo del otro | Hay pruebas en PGlite; falta en Producción | Claude |

#### 2.1.1 Migraciones de `main`, en orden

1. `20261209185643_restaurant_projects_draft_ownership`
2. `20261209190000_restaurant_preview_publications`
3. `20261216130000_billing_saas`
4. `20261216160000_orders_fs11`
5. `20261216170000_quotes_fs10`
6. `20261216180000_connect_accounts`
7. `20261216190000_kitchen_fs12`
8. `20261216200000_staff_team`
9. `20261216210000_pos_ledger_56`
10. `20261216220000_tracking_fs13`
11. `20261216230000_contact_fs17`
12. `20261216240000_owner_summary_fs16`
13. `20261217090000_notifications`
14. `20261217100000_push_subscriptions`
15. `20261217110000_customers_fs14`
16. `20261217120000_rewards_fs15`
17. `20261217130000_site_hosts`

### 2.2 Vercel · variables de Producción

Lista sacada del código de `main` (`server/`, `api/` y `middleware.js`). Las **pone Juan** en el panel: nunca van al repo ni al chat. El estado de cada una está **sin comprobar** (requiere el panel).

| Grupo | Variable | Para qué | Si falta |
|---|---|---|---|
| Base | `SUPABASE_URL` | Base de datos de Producción | **Ver riesgo R1** |
| Base | `SUPABASE_SECRET_KEY` | Solo servidor | 503 |
| Base | `SUPABASE_PUBLISHABLE_KEY` | Clave pública | Fallan las llamadas con sesión |
| Base | `PUBLIC_BASE_URL` (`https://…`) | Enlaces de pago, seguimiento y datos públicos | «PUBLIC_BASE_URL no configurada» |
| Interruptores | `STUDIO_ALLOW_PRODUCTION=1` | Studio con sesión y «Mi cuenta» en Producción (PR #262) | 404: no se puede entrar en Studio |
| Interruptores | `COMMERCE_ENABLED=1` | Enciende compra, cocina, contacto y Connect | 503 («compra desactivada») |
| Interruptores | `COMMERCE_ALLOW_PRODUCTION=1` | Permiso extra en Producción | 503 («no autorizada en producción») |
| Interruptores | `COMMERCE_PRODUCTION_RESTAURANTS` | Locales con compra en Producción: identificadores separados por comas; `*` = todos; vacía = ninguno (PR #264) | 503 («local no habilitado en producción») |
| Interruptores | `MODULES_BY_RESTAURANT` | Módulos encendidos en cada local: `<id>:caja,bol;<id>:sala`. Sin comodín; vacía = ninguno. **Hoy no está puesta** ([`ENCENDIDO-POR-LOCAL.md`](ENCENDIDO-POR-LOCAL.md)) | El módulo responde «apagado» |
| Interruptores | `BILLING_ENABLED`, `BILLING_ALLOW_PRODUCTION`, `BILLING_REQUIRE_MFA` | Cuotas SaaS de Food Studio (Managed Payments, decidido el 16/12) | Facturación apagada |
| Interruptores | `SITE_HOSTS_ENABLED=1`, `PLATFORM_HOSTS` | Web del local en su dominio (`middleware.js`) | Solo funciona `/?restaurantSite=<id>` |
| Pagos | `STRIPE_SECRET_KEY` | Pedidos y Connect. En Preview solo se aceptan claves de prueba | Pago apagado |
| Pagos | `STRIPE_WEBHOOK_SECRET` | Aviso de facturación (`/api/billing/webhook`) | Cuotas sin confirmar |
| Pagos | `STRIPE_CONNECT_WEBHOOK_SECRET` | Avisos de las cuentas conectadas (`/api/payments/events`) | Pedidos pagados sin confirmar |
| Pagos | `STRIPE_API_VERSION` | Versión fijada de la API | Usa la del código |
| Seguimiento | `TRACKING_SECRET` | Enlace firmado de seguimiento (FS13) | 503 («seguimiento no configurado») |
| Correo | `RESEND_API_KEY`, `RESEND_FROM` | Avisos por correo (FS13, FS17). Necesita el dominio verificado en Resend | Sin correos |
| Push | `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Avisos en el navegador | Sin avisos push |
| TPV | `SQUARE_WEBHOOK_SIGNATURE_KEY`, `SQUARE_WEBHOOK_URL` | Solo si un local usa Square | No aplica |
| Google | `GOOGLE_PLACES_API_KEY` | Alta de productores desde Google | Se rellena a mano |
| Preview | `RESTAURANT_SANDBOX_URL`, `RESTAURANT_SANDBOX_PUBLISHABLE_KEY` | **Solo Preview** (`api/restaurant-preview-config.js` las ignora fuera de Preview). No deben existir en Producción | **Ver riesgos R0 y R1** |

### 2.3 Vercel · cuenta y proyecto

| # | Qué | Estado | Quién |
|---|---|---|---|
| 1 | Plan Pro | Decidido el 20/12 | Juan (hecho) |
| 2 | Presupuesto y alertas de gasto. El 16/12 se pausaron 93 proyectos por un tope de 4 $ | Sin comprobar | **Juan** |
| 3 | Rotar el secreto «bypass» y actualizar las URL de los webhooks (Stripe y Atención 24/7) | Pendiente | **Juan** |
| 4 | Protección de despliegues: la portada de Producción debe ser pública y las Preview pueden seguir protegidas | Portada 200 (20/12) | Juan revisa |
| 5 | Dominios de los locales en el proyecto (fase 3 de `docs/DOMINIOS-HOSTING.md`) | Pendiente; #255 lo adelanta en simulado | Tras M02 |

### 2.4 Stripe

| # | Qué | Estado | Quién |
|---|---|---|---|
| 1 | Verificar el negocio. La recomendación del documento madre es verificar ya y cobrar solo con el piloto validado | Sin comprobar | **Juan** |
| 2 | Connect: perfil de plataforma, marca, clave restringida y destino de avisos «Cuentas conectadas» (`docs/CONNECT-COBROS.md`, pasos 1–3) | Pendiente | **Juan** |
| 3 | Prueba real de Connect en **Preview, en modo de prueba** (tarjeta 4242) | Pendiente; depende del 2 | Claude, con Juan |
| 4 | Modo real | **No** hasta que el piloto esté validado y Juan lo diga | Juan |

### 2.5 Correo

| # | Qué | Estado | Quién |
|---|---|---|---|
| 1 | Dominio verificado en Resend (SPF, DKIM y DMARC) y `RESEND_FROM` | Pendiente | **Juan** |
| 2 | SMTP de Supabase Auth con ese dominio, para los enlaces de acceso | Pendiente | **Juan** |

## 3. Riesgos encontrados al hacer el inventario

- **R0 · Studio con sesión solo arranca en Preview (bloqueo principal).** Lo dice el código:
  - `api/restaurant-preview-config.js` devuelve 404 si `VERCEL_ENV` no es `preview`.
  - `restaurant-cloud-preview.js` lo necesita para iniciar sesión, editar, publicar y abrir la bandeja de cocina.
  - Solo la web pública `?restaurantSite=<id>` va por otra vía (`/api/quotes {action:'site'}`).
  - **Consecuencia:** hoy, en Producción, el dueño y su equipo no pueden entrar en Studio. Los pasos 4 y 5 de la prueba de humo no se pueden hacer.
  - **Antídoto: PR #262** (fusionada el 20/12). En Producción la configuración pública sale de `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`, **solo con `STUDIO_ALLOW_PRODUCTION=1`**. Nunca usa el sandbox ni una clave que no sea publicable. Preview no cambia.
- **R1 · Producción podría escribir en el sandbox sin avisar.** Además, `userResolver` (comercio y facturación) toma la URL con prioridad a `SUPABASE_URL` pero la clave con prioridad a `RESTAURANT_SANDBOX_PUBLISHABLE_KEY`: si en Producción quedara la clave del sandbox, las sesiones fallarían. `server/commerce-http.mjs` usa `SUPABASE_URL || RESTAURANT_SANDBOX_URL`. Si en Producción falta `SUPABASE_URL` y sí está `RESTAURANT_SANDBOX_URL`, los pedidos reales irían a la base de pruebas.
  - **Antídoto: PR #263** (fusionada el 20/12). En Producción solo `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`; si faltan o apuntan al sandbox, cada ruta responde «no configurado» sin llamar a nadie. Preview no cambia.
- **R2 · No hay interruptor por local.** `COMMERCE_ALLOW_PRODUCTION` enciende el comercio para todos los locales publicados a la vez, y el encendido «como canario» del documento madre pide nadie → un local → pocos.
  - **Antídoto: PR #264** (fusionada el 20/12). En Producción, el local debe estar además en `COMMERCE_PRODUCTION_RESTAURANTS`; vacía = ninguno. Los avisos firmados de pago no dependen de la lista.
- **R3 · La regla de 12 funciones venía de Hobby.** Con Pro ese límite no aplica. La regla de no crear funciones y reutilizar rutas con `action` se mantiene hasta que Juan diga otra cosa: evita gasto y superficie.
- **R4 · La portada no se había verificado desde fuera hasta hoy.** El 17/12 dio 500 durante unos minutos por el middleware. La regla de comprobar en la Preview de la PR que la portada da 200 antes de fusionar un cambio de middleware sigue vigente.
- **R5 · La web publicada no envía el local al pedir.** El selector de local solo se carga con `?tienda=ensayo`; sin él, `online-checkout.mjs` pide presupuesto sin `locationId` y el servidor responde 422 `location`, aunque el local tenga uno solo (lo comprueba `tests/m01-guion-pg.mjs`).
  - **Consecuencia:** el paso 3 de la prueba de humo no se podía hacer desde la web.
  - **Antídoto: PR #266.** Con un solo local, el servidor usa ese; con varios no adivina (422), y un local indicado nunca se cambia.
  - **Queda fuera:** con varios locales, la web publicada sigue sin poder pedir (no hay selector fuera del modo ensayo). Es otra decisión, después de M01.
- **R6 · No existe el pedido sin pago online.** Todo pedido pasa por Stripe Connect. La prueba de humo usa Stripe en **modo de prueba** (tarjeta 4242), sin cobros reales.

## 4. Orden de encendido

**El guion detallado, con cada variable en orden, está en [`M01-GUION-ENCENDIDO.md`](M01-GUION-ENCENDIDO.md).** Aquí queda el resumen.

En cada paso, la señal para seguir y la de apagar.

1. **Base de datos de Producción** creada y revisados sus accesos (2.1, puntos 1 y 2).
2. **Migraciones** aplicadas en orden y comprobación de RLS con dos locales (2.1, puntos 3 y 8).
   - **Señal para seguir:** todas aplicadas y la prueba de aislamiento en verde.
3. **Variables base** en Producción, con **todos los interruptores apagados**. R0 (#262) y R1 (#263) deben estar fusionadas antes de este paso.
4. **Web pública de solo lectura:** publicar un **local de prueba con datos ficticios** y abrir `/?restaurantSite=<id>` en Producción.
   - **Señal para seguir:** carta visible sin sesión.
   - **Apagado:** despublicar.
5. **Comercio para un único local de prueba.** Necesita R2 (#264, ya en `main`) y `COMMERCE_PRODUCTION_RESTAURANTS` con solo ese local. Pedido con Stripe en modo de prueba (R6); R5 resuelto en #266.
   - **Apagado en 10 segundos:** quitar `COMMERCE_ENABLED` en Vercel.
6. **Club:** alta con consentimiento y un canje que no se duplica.
7. **Dominio propio** (opcional en M01): `SITE_HOSTS_ENABLED=1` con un dominio de prueba.
   - **Apagado:** quitar la variable.

## 5. Prueba de humo (la ejecuta alguien sin acceso técnico)

1. Abrir en el móvil la ficha del local de prueba en Producción.
   - **Esperado:** carga sin error y con la carta del local, no la de demostración.
2. Ver un plato con precio y alérgenos. **Esperado:** los alérgenos aparecen solo si están revisados; si no, «sin confirmar».
3. Hacer un pedido de recogida pagando con la tarjeta de prueba de Stripe (4242…).
   - **Esperado:** número de pedido y enlace de seguimiento.
   - *Comprobado en el código:* no hay pedido sin pago online (R6); desde la web publicada funciona con un solo local (R5, #266).
4. Ver el pedido en la bandeja de cocina de Studio con la sesión del dueño de prueba y pasarlo a «listo». **Esperado:** el seguimiento del cliente cambia de estado.
5. Apuntarse al club con consentimiento y volver a enviar el formulario. **Esperado:** un solo cliente y un solo registro.
6. Repetir el día siguiente. **Esperado:** el mismo resultado, sin tocar nada por detrás.

**Registro:** fecha, quién la hizo, móvil usado, resultado de cada paso y capturas. Sin esto, M01 no está hecho.

## 6. Reparto

**Juan:**
- Crear el proyecto de Producción en Supabase y revisar la app externa.
- Poner las variables de Producción en Vercel.
- Presupuesto y alertas de Vercel.
- Rotar el «bypass».
- Verificar Stripe y hacer los pasos de Connect.
- Dominio de Resend y SMTP.
- El OK para aplicar migraciones y para cada paso de encendido.

**Claude** (cada punto en su rama y PR, sin fusionar sin OK):
- PR de R0 (Studio con sesión en Producción) con su prueba: **#262, fusionada**.
- PR de R1 (no usar nunca el sandbox en Producción) con su prueba: **#263, fusionada**.
- PR de R2 (lista de locales permitidos) con su prueba: **#264, fusionada**.
- Guion de migraciones y comprobación (`scripts/m01-sql-produccion.mjs`, `supabase/checks/m01-produccion.sql`): **hecho, en PR**.
- Local de prueba con datos ficticios (`scripts/m01-local-prueba.mjs`): **hecho, en PR**.
- Guion de encendido, migraciones y local de prueba: **#265, fusionada**.
- PR de R5 (pedido desde la web publicada con un solo local): **#266**.
- Acompañar la prueba de humo y registrar el resultado aquí y en `docs/PLAN-UNIFICADO.md`.

## 7. Registro del encendido y de la prueba de humo (21/12/2026)

### 7.1 Encendido por fases (guion `docs/M01-GUION-ENCENDIDO.md`)

| Fase | Resultado | Evidencia |
|---|---|---|
| A · Base de Producción | `food-studio-production` (`qebhhilp…`), Pro, Frankfurt, Postgres 17 | Panel de Supabase (Juan) |
| B · Migraciones | 17 + 1 (`20261221090000`, permiso de lectura de `service_role`, #267). Comprobación: **9/9 filas ok** | SQL de la comprobación tras cada paso |
| C · Auth | Altas cerradas | Juan |
| D · Variables base | `SUPABASE_*`, `TRACKING_SECRET`, `PUBLIC_BASE_URL` | Vercel (sin descifrar) |
| E · Studio en Producción | `STUDIO_ALLOW_PRODUCTION=1`. El dueño de prueba entra y ve «Casa Prueba M01» | `/api/restaurant-preview-config` → 200 |
| F · Compra de un solo local | `COMMERCE_*` con un solo local permitido. Su presupuesto: 12,00 €. Cualquier otro local → 503 | Llamadas sin sesión |
| G · Stripe (modo de prueba) | Clave restringida `rk_test_…` y webhook de cuentas conectadas. Cuenta conectada v2: `card_payments` **active**, sin requisitos | Stripe y `connect_accounts.charges_enabled = true` |

**Fallos encontrados y corregidos durante el encendido:**
- **#267:** en una base nueva, `service_role` no tenía permiso de lectura en `public`, y Cobros daba 403. Se dio permiso de lectura solo a las columnas necesarias.
- **#268:** Account Links v2 ya no acepta `configurations` (Stripe respondía 400 `invalid_fields`).
- **#269 (abierta):** Stripe activa los cobros segundos después de terminar el alta, y las cuentas v2 no emiten `account.updated`. Studio se quedaba en «Alta pendiente». Se desbloqueó volviendo a abrir la URL de vuelta. La PR hace que el bloque vuelva a preguntar a Stripe.

### 7.2 Prueba de humo (21/12/2026, la hizo Juan)

| Paso | Resultado | Comprobado en la base |
|---|---|---|
| 1 · Portada | Carga sin error | — |
| 2 · Carta | Los 3 platos ficticios, sin alérgenos | — |
| 3 · Pedido de recogida y pago con 4242 | Pedido `R0D5BC5A693` (con cero), 12,00 €, **cobrado** | `orders.payment = captured`; un intento de pago `captured 1200`. **Un solo** aviso de Stripe en `payment_events` (09:16:14 UTC). Sin errores en Vercel |
| 4 · Cocina | Aceptado → en preparación → listo → recogido | `kitchen_orders` `picked_up` v5; **una sola** entrada en cocina; aviso a cocina entregado en 4 s (09:16:14 → 09:16:18) |
| 5 · Club | **No probado:** las altas están cerradas | — |
| 6 · Repetición al día siguiente | **Superado (22/12):** pasos 1 y 2 (Claude, solo lectura) y paso 4 (Juan, solo mirar), con el mismo resultado | Por Juan en la Bandeja: `R0D5BC5A693` sigue en «recogido», sin pedidos nuevos ni duplicados. Claude no pudo consultar la base: el conector no tiene permiso en Producción |

**Repetición del 22/12 (pasos 1 y 2: Claude, navegador de escritorio, solo lectura; paso 4: Juan, con su sesión, solo mirar):**
- **1 · Portada:** carga sin errores de consola. Muestra la demo LÚMINA, como es de esperar en `/`.
- **2 · Carta:** «Casa Prueba M01» con 3 platos ficticios: Arroz de prueba 12,00 €, Ensalada de prueba 8,50 €, Tarta de prueba 4,00 €. Sin alérgenos en pantalla y sin errores de consola. El texto visible no muestra datos de la demo. Los nombres y precios de los 3 se leyeron en los datos que sirve `/api/quotes`; en pantalla se vieron el detalle de Arroz y el de Ensalada.
- **4 · Cocina:** **pasa.** Juan miró la Bandeja de pedidos el 22/12: `R0D5BC5A693` sigue en «recogido», sin pedidos nuevos ni duplicados. No se cambió ningún estado.
- **No se cumple «sin tocar nada»:** tras la prueba del 21/12 (09:16 UTC) hubo 14 despliegues de Producción, con cambios de código (#269, #271–#274 entre otros). Producción sirve `0214b85` (#285, 21/12 20:26 UTC). El 22/12 no había ninguno nuevo al comprobarlo.
- **Visto en la carta, fuera del texto visible:** el primer bloque JSON-LD y las etiquetas `twitter:title` y `twitter:description` siguen diciendo «LÚMINA»; `canonical` apunta a la portada y `og:url` vale `undefined`. La página lleva `noindex`. **No hace fallar el paso 6** (lo visible es correcto); va como arreglo aparte, ver §7.5.
- **Menor:** en el detalle del plato quedan «La historia», «Elaboración» y «Nota del chef» vacíos.

**Otros datos de la prueba:**
- Antes hubo otro pedido (`R324EA91014`) que se quedó sin pagar y ya caducó. No se cobró nada y no llegó a cocina.
- **Diferencia con el guion:** la prueba la hizo Juan, que tiene acceso técnico, no una persona sin él.

### 7.3 Estado de M01

**Encendido para un solo local y con cobro de prueba de punta a punta: comprobado el 21/12.**

**Cerrado el 22/12, también en persistencia** (decisión de Juan): el paso 6 repite los pasos 1, 2 y 4 al día siguiente con el mismo resultado, y el pedido sigue guardado y recogido, sin duplicados.

**Fuera del cierre, a la vista:**
- el paso 5, Club, sigue sin probar porque las altas están cerradas;
- la prueba no la ha repetido una persona sin acceso técnico;
- la persistencia la comprobó Juan en la Bandeja, no una consulta a la base.

**Riesgos que quedan:**
- **Clave de prueba:** Stripe sigue en modo de prueba. Pasar a clave real es otra decisión, fuera de M01.

### 7.4 Arreglos tras la prueba de humo (21/12/2026)

Cada uno salió de un fallo o riesgo visto en el encendido. Todos se fusionaron con OK de Juan y la CI en verde, y llevan una prueba que falla con el código anterior.

| PR | Qué arregla | Comprobado |
|---|---|---|
| #269 | **Cobros se quedaba en «Alta pendiente».** Stripe activa los cobros segundos después del alta y las cuentas v2 no emiten `account.updated`. Ahora Studio vuelve a preguntar a Stripe si la cuenta sigue pendiente | Prueba en Chrome. En Producción se desbloqueó a mano; el reintento solo se verá con el alta de otro local |
| #271 | **La web publicada rellenaba los huecos con la demo LÚMINA** (marca, horario 19:30 — 00:30, `hello@lumina.demo`, Alicante, Santa Pola, pie «Class 06»), también al cambiar de idioma. Ahora lo que el local no ha escrito queda vacío y no se pinta | **En Producción**, en la web de Casa Prueba M01: ningún dato de la demo; título «Casa Prueba M01 \| Restaurante» |
| #272 | **Studio decía «Preview»** en los rótulos de acceso, de 07 · Proyecto, de publicar y en los errores. Ahora «Restaurant Studio» y «Publicar la web». **Además, la cabecera neutra:** el HTML de partida (título, `og:title`, descripción y JSON-LD) decía «LÚMINA… en Alicante», que es lo que ven los buscadores y las vistas previas de enlaces. Ahora «Restaurante» | Pruebas en Chrome |
| #273 | **Los fallos de Stripe no dejaban rastro en Vercel.** Ahora `/api/connect`, el pago del pedido y el webhook escriben una línea JSON con la operación, el estado, el código y el `request-id` de Stripe. El mensaje va recortado, con correos, teléfonos, claves y tokens tapados | Prueba con la forma real de los errores de Stripe. Aún no se ha visto una línea real en Vercel |
| #274 | **Las plantillas LÚMINA y MAREA copian datos inventados al proyecto** (nombre, dirección, horario, correo, cita del chef). Ahora Studio avisa al abrir y pide confirmación al publicar. Cancelar no publica. Es un aviso, no un bloqueo | Prueba e2e en Chrome |

### 7.5 Arreglo aparte: metadatos de la demo en la carta publicada (visto el 22/12)

- **Qué pasa:** en la carta de Casa Prueba M01 (`?restaurantSite=…`), el primer bloque JSON-LD y `twitter:title` / `twitter:description` siguen diciendo «LÚMINA»; `og:url` vale `undefined` y `canonical` apunta a la portada. Al compartir el enlace, la vista previa puede salir con la marca de la demo. La pestaña dice «LÚMINA» un instante al cargar.
- **Por qué no lo cubrió #272:** #272 neutralizó el título, `og:title`, la descripción y un JSON-LD del HTML de partida; quedan estas etiquetas.
- **Estado:** pendiente, en su propia PR. No bloquea M01.

**Siguen sin cubrir (de §7.4):**
- las fotos de las plantillas;
- las secciones vacías siguen mostrando su título (por ejemplo, «01 / Filosofía»);
- los botones «Reservar» de la web publicada no se han comprobado para el local.
