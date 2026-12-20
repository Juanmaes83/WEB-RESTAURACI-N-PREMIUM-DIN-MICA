# M01 · Guion de encendido de Producción, paso a paso (20/12/2026)

Este guion es para **Juan**. Se sigue en orden y con este documento delante. Complementa el inventario de [`M01-PRODUCCION.md`](M01-PRODUCCION.md).

**Antes de empezar, en `main` (20/12):**
- R0 (#262): Studio en Producción, solo con permiso.
- R1 (#263): nunca usar el sandbox en Producción.
- R2 (#264): encendido por locales.

**Reglas del guion:**
- Cada fase tiene una **comprobación**. Si no sale como se describe, **se para** y se avisa antes de seguir.
- Cada fase se puede **apagar** sola, quitando la variable o las variables de esa fase.
- Las variables de Vercel van **solo en el entorno Production**. Preview no se toca.
- Ningún secreto va al chat, al repo ni a un documento: solo a los paneles de Supabase, Vercel y Stripe, y a tu gestor de contraseñas.
- **No hay cobros reales.** Stripe va en **modo de prueba** durante todo M01. Pasar a modo real es una decisión aparte, después del piloto.

## Resumen del orden

| Fase | Dónde | Qué queda encendido al terminar |
|---|---|---|
| 0 | Tú | Decisiones previas |
| A | Supabase | Accesos revisados y proyecto de Producción creado y vacío |
| B | Supabase | Migraciones aplicadas y comprobadas |
| C | Supabase | Inicio de sesión configurado y local de prueba publicado |
| D | Vercel | Variables base. **Todo apagado** |
| E | Vercel | Studio con sesión en Producción |
| F | Vercel | Web pública y presupuesto **solo del local de prueba** |
| G | Stripe y Vercel | Cobro en **modo de prueba** del local de prueba |
| H | Navegador | Prueba de humo: cierre de M01 |

---

## Fase 0 · Decisiones antes de crear nada

1. **Plan de Supabase.**
   - Free: el proyecto se pausa tras días sin uso y no tiene copias diarias.
   - Pro: unos 25 $ al mes, no se pausa y tiene copias diarias.
   - Para una web que va a usar un local real, lo recomendable es **Pro**. Decides tú.
2. **Región:** Unión Europea, por ejemplo **Frankfurt (eu-central-1)**. No se puede cambiar después.
3. **Stripe en modo de prueba** para cerrar M01. Recomendado y sin riesgo.
4. **Altas abiertas en Supabase Auth**: «Allow new users to sign up» activado.
   - «Mi cuenta» (club) da de alta a los clientes con un enlace por correo, así que lo necesita.
   - Efecto: cualquiera con un correo puede crear una cuenta y, con ella, borradores propios en Studio. Solo los suyos, nunca los de otro local.
   - Si no lo quieres todavía, déjalo desactivado. Entonces la parte de club de la prueba de humo se queda pendiente.

## Fase A · Supabase: accesos y proyecto

**A1. Revisar la app externa autorizada el 17/12** antes de crear nada.
- Dónde: Supabase → tu organización → **Settings → OAuth Apps / Integrations** (el nombre puede variar).
- Esa autorización tenía lectura y escritura sobre la organización. Si no reconoces la app, **revócala**.
- El conector de Supabase que usa Claude también aparece ahí. Si lo revocas, Claude no podrá leer el sandbox, y no pasa nada.

**A2. Crear el proyecto** con *New project*:
- Nombre: `food-studio-produccion`.
- Contraseña de la base de datos: larga y generada. Guárdala **solo** en tu gestor de contraseñas.
- Región y plan: los de la fase 0.

**A3. Apuntar en tu gestor de contraseñas**, nunca en el chat:
- *Project URL*, del estilo `https://<ref>.supabase.co`. Está en **Settings → Data API**, o en *Connect*.
- *Publishable key* `sb_publishable_…`, en **Settings → API Keys**.
- *Secret key* `sb_secret_…`, en **Settings → API Keys**. Es secreta: solo para Vercel.

**Comprobación:** el proyecto aparece como *Healthy* y **Table Editor** no tiene tablas en `public`.

## Fase B · Migraciones (las 17 de `main`)

**B1. Generar el archivo** en tu PC, desde la carpeta del repo actualizada con `main`:

```powershell
node scripts/m01-sql-produccion.mjs --salida=..\m01-migraciones-produccion.sql
```

- Sale un solo archivo **fuera del repo**, que no se sube.
- Contiene las 17 migraciones en orden, dentro de **una transacción**.
- Si la base ya tiene tablas de Food Studio, **se niega a hacer nada**.
- Deja apuntada cada migración en `supabase_migrations.schema_migrations`, como haría la herramienta oficial de Supabase.

**B2. Aplicarlo:**
1. Supabase → **SQL Editor** → *New query*.
2. Abre el archivo con el Bloc de notas, copia **todo** y pégalo.
3. Pulsa **Run**.

**Comprobación:** abajo sale una tabla de **8 filas** y todas tienen `ok = true`:

| Comprobación | Esperado |
|---|---|
| migraciones apuntadas | `17 · última 20261217130000` |
| tablas clave presentes | `5 de 5` |
| todas las tablas con RLS | vacío |
| ninguna tabla abierta a anon | vacío |
| ninguna función ejecutable por anon | vacío |
| solo publicar es ejecutable con sesión | `restaurant_publish_preview` |
| funciones privilegiadas con search_path fijo | vacío |
| almacén de fotos privado | `1 privado de 1` |

**Si algo sale en rojo o con error:** no se ha aplicado nada, porque todo va en una transacción. Para y mándame el texto del error.

Puedes repetir la comprobación cuando quieras pegando `supabase/checks/m01-produccion.sql`. Solo lee.

## Fase C · Inicio de sesión y local de prueba

**C0. Supabase → Authentication → URL Configuration:**
- *Site URL*: `https://restaurant-class20-review.vercel.app`
- *Redirect URLs*: añade `https://restaurant-class20-review.vercel.app/**`

**C0b. Authentication → Sign In / Providers:**
- **Email** activado, con **Confirm email** activado.
- **Anonymous sign-ins** desactivado.
- «Allow new users to sign up» según tu decisión de la fase 0.
- Si tu plan lo permite: **Authentication → Attack Protection → Leaked password protection** activado.

**Correo:** el correo de Supabase de serie **solo envía a miembros de tu organización** y con un límite por hora.
- Para la prueba de humo, el cliente de prueba debe ser un correo de un miembro de tu organización de Supabase.
- El SMTP propio (Resend) queda para después de M01, en el apartado 2.5 de M01-PRODUCCION.

**C1. Crear el dueño de prueba:**
- **Authentication → Users → Add user → Create new user**.
- Un correo tuyo que solo uses para pruebas, una contraseña generada, y **Auto Confirm User** marcado.
- Studio entra con correo y contraseña.

**C2. Crear y publicar el local de prueba.** En tu PC, con el correo de C1:

```powershell
node scripts/m01-local-prueba.mjs --dueno=TU-CORREO-DE-PRUEBA --salida=..\m01-local-prueba.sql
```

Luego pega el archivo en **SQL Editor** y pulsa **Run**.
- Crea «**Casa Prueba M01**» con 3 platos inventados que dicen que son ficticios. Sin alérgenos: no se inventa ninguno.
- Tiene 1 local de recogida, «Casa Prueba · Centro», abierto todo el día, y pedido online.
- Lo **publica** con la misma función que usa Studio, como ese dueño.
- Si lo repites, se niega y no duplica.

**Comprobación:** sale una fila con `local_de_prueba` (un identificador), `version = 1` y `version_publicada = 1`.
- **Apunta ese identificador.** En este guion lo llamamos `<ID>`.
- No es secreto, pero tampoco hace falta publicarlo.

## Fase D · Vercel: variables base, con todo apagado

Ve a Vercel → proyecto → **Settings → Environment Variables**. Cada variable va **solo en Production**, y las secretas como *Sensitive*.

**D0. Comprobar que en Production NO existen** `RESTAURANT_SANDBOX_URL` ni `RESTAURANT_SANDBOX_PUBLISHABLE_KEY`. Si existen, quítalas de Production. En Preview se quedan.

| # | Variable | Valor | Secreta |
|---|---|---|---|
| D1 | `SUPABASE_URL` | Project URL de A3 | No |
| D2 | `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` de A3 | No |
| D3 | `SUPABASE_SECRET_KEY` | `sb_secret_…` de A3 | **Sí** |
| D4 | `PUBLIC_BASE_URL` | `https://restaurant-class20-review.vercel.app` | No |
| D5 | `TRACKING_SECRET` | Generado con el comando de abajo | **Sí** |

Para generar `TRACKING_SECRET`, pega lo que salga directamente en Vercel:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

**D6. Desplegar de nuevo:** **Deployments** → el último de *Production* → **⋯ → Redeploy**. Las variables solo se aplican a despliegues nuevos.

**Comprobación (todo debe seguir apagado):**
- La portada da 200 y se ve igual que antes.
- `https://restaurant-class20-review.vercel.app/api/restaurant-preview-config` responde `{"error":"Studio no está habilitado en producción"}`.

**Apagado:** quitar D1–D5 y desplegar de nuevo.

## Fase E · Studio con sesión en Producción

**E1.** Añade `STUDIO_ALLOW_PRODUCTION` = `1` en Production y despliega de nuevo.

**Comprobación:**
- `…/api/restaurant-preview-config` devuelve la URL de **Producción**, nunca la del sandbox, y una clave `sb_publishable_…`.
- Abre `https://restaurant-class20-review.vercel.app/?cloud=1` y entra con el dueño de prueba de C1. Debe aparecer «**Casa Prueba M01**».
- Ábrelo: se ve la carta ficticia.

**Apagado:** quitar `STUDIO_ALLOW_PRODUCTION` y desplegar de nuevo.

## Fase F · Web pública y presupuesto, solo del local de prueba

Añade, en este orden y en Production:

| # | Variable | Valor |
|---|---|---|
| F1 | `COMMERCE_ENABLED` | `1` |
| F2 | `COMMERCE_ALLOW_PRODUCTION` | `1` |
| F3 | `COMMERCE_PRODUCTION_RESTAURANTS` | `<ID>`, **solo ese** |

Después, despliega de nuevo.

**Comprobación:**
- `https://restaurant-class20-review.vercel.app/?restaurantSite=<ID>` muestra la carta de Casa Prueba M01 **sin iniciar sesión**, desde el móvil y en una ventana privada.
- Cualquier otro local responde «local no habilitado en producción».

**Apagado:** quitar F3, que deja todos los locales fuera, o F1, que apaga todo el comercio. Después, desplegar de nuevo.

## Fase G · Cobro en modo de prueba de Stripe

Todo en Stripe con el interruptor **«Modo de prueba»** activado:
1. **Connect** activado y perfil de plataforma completo. Marca: «Restaurant Studio».
2. **Clave restringida** de **prueba** `rk_test_…`, con los permisos de `docs/CONNECT-COBROS.md`, paso 2.
3. **Desarrolladores → Webhooks → Añadir destino**, en modo de prueba:
   - Ámbito: **Cuentas conectadas**.
   - URL: `https://restaurant-class20-review.vercel.app/api/payments/events`. Producción es pública, así que no lleva clave de bypass.
   - Eventos: los 5 de CONNECT-COBROS, paso 3.

En Vercel, en Production:

| # | Variable | Valor | Secreta |
|---|---|---|---|
| G1 | `STRIPE_SECRET_KEY` | `rk_test_…` | **Sí** |
| G2 | `STRIPE_CONNECT_WEBHOOK_SECRET` | `whsec_…` del destino de prueba | **Sí** |

Después, despliega de nuevo.

**Comprobación:**
- En Studio (`?cloud=1`), Casa Prueba M01 → panel **Cobros** → conectar con los **datos de prueba** que ofrece Stripe.
- Al volver, el panel dice que la cuenta ya puede cobrar.

**Apagado:** quitar G1, con lo que los pagos online quedan desactivados, y desplegar de nuevo.

> **Bloqueo R5, antes del pedido.**
> Hoy la web publicada **no envía el local elegido** al pedir: el selector de local solo aparece con `?tienda=ensayo`. El servidor responde 422 `location` aunque solo haya un local. Lo comprueba `tests/m01-guion-pg.mjs`.
> Hasta arreglar R5, el pedido de la prueba de humo no se puede hacer desde la web. El arreglo propuesto, en una PR aparte, es que el servidor use el único local cuando no se elige ninguno.

## Fase H · Prueba de humo: cierre de M01

**Quién la hace:** una persona **sin acceso técnico**, con su móvil, en una ventana privada. Tú apuntas.

1. **Portada:** `https://restaurant-class20-review.vercel.app/` carga sin error.
2. **Carta:** `/?restaurantSite=<ID>` muestra Casa Prueba M01 con sus 3 platos y precios.
   - No aparece ningún alérgeno inventado.
   - Dice que los platos son ficticios.
3. **Pedido de recogida** (necesita R5):
   - Añade «Arroz de prueba».
   - En «Ver el total» deben salir **12,00 €**.
   - Paga con la tarjeta de prueba `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC.
   - **Esperado:** vuelve a la página de seguimiento con el número de pedido.
4. **Cocina:** en Studio (`?cloud=1`) → **Bandeja de pedidos**, el pedido aparece. Pásalo a «listo».
   - **Esperado:** el seguimiento del paso 3 cambia de estado.
5. **Club** (si las altas están abiertas):
   - Abre `/cuenta.html?r=<ID>` y pide el enlace con un correo de un miembro de la organización.
   - Entra con el enlace y debe verse el pedido.
   - Pide el enlace dos veces. **Esperado:** un solo cliente.
6. **Al día siguiente,** repite los pasos 1, 2 y 4 sin tocar nada. Mismo resultado.

**Registro:** fecha, quién, móvil, resultado de cada paso y capturas. Va en `docs/M01-PRODUCCION.md` y en el registro del documento madre.

**M01 está hecho cuando** pasan los pasos 1–6. Si alguno falla, se anota, se apaga la fase correspondiente y no se sigue.

## Tabla final de variables de Production (en este orden)

| Fase | Variable | Tipo |
|---|---|---|
| D | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Configuración |
| D | `SUPABASE_SECRET_KEY`, `TRACKING_SECRET` | Secreta |
| D | `PUBLIC_BASE_URL` | Configuración |
| E | `STUDIO_ALLOW_PRODUCTION=1` | Interruptor |
| F | `COMMERCE_ENABLED=1`, `COMMERCE_ALLOW_PRODUCTION=1` | Interruptor |
| F | `COMMERCE_PRODUCTION_RESTAURANTS=<ID>` | Interruptor por local |
| G | `STRIPE_SECRET_KEY` (`rk_test_…`), `STRIPE_CONNECT_WEBHOOK_SECRET` | Secreta, modo de prueba |

**No van en M01:**
- facturación de cuotas: `BILLING_*`;
- dominios propios: `SITE_HOSTS_ENABLED`, `PLATFORM_HOSTS`;
- correo: `RESEND_*`;
- avisos push: `VAPID_*`;
- TPV: `SQUARE_*`;
- Google: `GOOGLE_PLACES_API_KEY`.

Cada una tiene su propia decisión.

## Qué está comprobado y qué no

**Comprobado el 20/12, en PGlite con las migraciones reales:**
- el SQL de migraciones y el del local de prueba;
- la comprobación de 8 filas;
- que repetir no duplica;
- la publicación con los disparadores activos;
- el presupuesto de 12,00 €;
- el dueño como staff.

Lo cubre `tests/m01-guion-pg.mjs`. Los permisos esperados coinciden con los del sandbox, consultado en modo de solo lectura.

**Aislamiento entre locales** (un dueño no ve ni toca lo de otro): lo prueban, con estas mismas migraciones, `site-public-pg`, `facts-247-pg`, `connect-pg`, `fs10-quote-pg`, `fs11-orders-pg` y `fs17-contact-pg`, en cada PR. En la base real se comprueba con la estructura (las 8 filas: RLS en todas las tablas y nada abierto a anon), no con dos locales reales: M01 enciende uno solo.

**Clave de Stripe:** Producción acepta claves de prueba (`rk_test_…`) y reales; Preview solo de prueba (`server/commerce-http.mjs`). Pasar a clave real es otra decisión, fuera de M01.

**Alérgenos:** la revisión humana (M02, #258) aún no está en `main`. Por eso el local de prueba no lleva ninguno.

**Sin comprobar hasta que lo hagas tú:**
- el editor SQL de Supabase real con este archivo;
- los paneles de Auth, Vercel y Stripe;
- el recorrido en el navegador de las fases E–H.
