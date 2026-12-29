# Dominio y hosting en marca blanca

**Estado:** fase 0 hecha en modo de prueba (17/12/2026). Fases 1–5 pendientes. Decisión del dueño: **seguimos en Vercel Pro** (Hobby no permite uso comercial).

**Qué es:** el profesional compra su dominio y el hosting desde Studio, con nuestro margen. La plataforma compra el dominio al registrador (DonDominio, saldo prepago), lo apunta a nuestra infraestructura (un solo proyecto de Vercel para todas las webs) y Vercel emite el SSL. La renovación del dominio va ligada a la suscripción de Stripe.

## Inspección (16/12/2026)
- **No es Next.js:** es una web estática con `api/*.js` y no había middleware. Las rutas van como `action` en funciones existentes.
- **La «tabla de webs»** es `restaurant_projects` (borrador) y `restaurant_preview_publications` (publicada).
- **Bloqueo:** las webs publicadas solo se veían en Preview y con sesión, y en Producción no hay base de datos. Por eso existe la fase 0.
- **Stripe:** ya tenemos dos webhooks (`api/billing/webhook.js` y `api/payments/events.js`). Los avisos de dominios entrarán por uno de ellos, separados por `metadata.module='domains'`.

## Fases
| Fase | Contenido | Estado |
|---|---|---|
| 0 | Web publicada visible en público (solo la versión publicada) y enrutado por dominio, en modo de prueba | ✅ 17/12/2026 |
| 1 | Tablas aditivas `domain_contacts`, `domains`, `provisioning_logs` (RLS; enlace a `restaurant_projects`) | pendiente |
| 2 | Servicios `server/domains/`: proveedor simulado por defecto, DonDominio y la API de dominios de Vercel; margen solo en el servidor; sin premium; reintentos por pasos | pendiente |
| 3 | Buscar, pagar y aprovisionar: acciones en funciones existentes y aviso de Stripe sin duplicados; `ENABLE_DOMAIN_PROVISIONING=false` por defecto | pendiente |
| 4 | Renovación y baja ligadas a la suscripción; alerta de saldo; comprobación de SSL | pendiente |
| 5 | Pruebas en modo simulado y apagado en 10 segundos | pendiente |

## Lo que pone el dueño (más adelante)
- Cuenta de revendedor en DonDominio con saldo y alerta de saldo mínimo.
- Precios y márgenes por extensión.
- Condiciones de contratación: el titular es el profesional, con su NIF (obligatorio en `.es`).
- Correo corporativo como extra (DonDominio, Google Workspace o Zoho).

## Fase 0 · hecha (modo de prueba)
**Web pública:** `/?restaurantSite=<id del restaurante>`.
- Carga la **última versión publicada** sin pedir sesión, en solo lectura y sin Studio.
- Las fotos del bucket privado se sirven con URLs firmadas de 1 hora, y solo las de ese restaurante.
- Sin publicar: muestra «Esta web todavía no está publicada».
- Código: `restaurant-cloud-preview.js` (modo `site`) y `server/site.mjs` (`POST /api/quotes {action:'site'}`; no es una función nueva).

**Enrutado por dominio** (`middleware.js` y `server/site-host.mjs`, Routing Middleware de Vercel):
- Solo actúa en `/` y `/index.html`, y está **apagado salvo `SITE_HOSTS_ENABLED=1`**.
- `localhost`, `*.vercel.app` y `PLATFORM_HOSTS` (lista separada por comas) pasan siempre sin consultar nada.
- Otro dominio se busca en `site_for_host` y se reescribe por dentro a `/?restaurantSite=<id>`; el cliente sigue viendo su dominio.
- Si el dominio es desconocido, la web no está publicada o hay un fallo, pasa sin cambios.

**Cómo sabe la página de qué local es (29/12/2026).** La reescritura es interna: el navegador solo ve el dominio, y la página buscaba el identificador en la dirección. Con un dominio de cliente habría salido la portada de la plataforma. Ahora:
- La respuesta lleva una cookie técnica, `fs_local`, solo con el identificador del local. Dura un día y se renueva en cada visita. `restaurant-cloud-preview.js` la lee si la dirección no dice nada.
- **En el dominio de un local manda su local.** Un enlace con `?restaurantSite=`, suyo o de otro, va a la dirección limpia. Antes, con el de otro se veía otra web dentro de su dominio.
- Un dominio que deja de ser de alguien borra la cookie. Un fallo de la base, no: quien ya había entrado sigue viendo su local.
- La plataforma no cambia: ni cookie, ni consultas.

Pruebas: `tests/dominio-propio-e2e.mjs` (7, Chrome, con un servidor delante que usa la misma función) y `tests/site-public-pg.mjs`.

**Sin probar:** un dominio real en Vercel, y el motor de Safari. Las direcciones `*.vercel.app` cuentan siempre como plataforma, así que en una Preview solo se comprueba que nada cambia.

**Falta para vender dominios:**
- La vuelta del pago, los correos y el seguimiento usan `PUBLIC_BASE_URL`: el cliente acaba en el dominio de la plataforma. Funciona, pero cambia de marca a mitad del pedido.
- Las demás páginas (reservar, cuenta, opinión, mesa) llevan el local en su propia dirección.
- El texto legal del local debe nombrar esta cookie técnica.
- Con las cookies bloqueadas del todo, saldría la portada de la plataforma.

## La web de cada local, con su nombre y sin la muestra (V15, 29/12/2026) · dormida
Interruptor: `SITE_HEAD_ENABLED=1`. Sin él, todo sigue como estaba.

**El fallo.** `index.html` es uno para todos, y al publicar `scripts/seo-geo-materialize-public.cjs` le escribe la muestra. WhatsApp, las redes y muchos buscadores no ejecutan JavaScript: veían «LÚMINA» en la web de cualquier restaurante. La prueba que había miraba el archivo del repositorio, que es neutro, y por eso no lo veía.

**La cabecera.** Con el interruptor, `middleware.js` pide por dentro `GET /api/quotes?pagina=<local>` (`server/site-page.mjs`). Devuelve la misma página con el título, la descripción, la vista previa, los datos y los textos del local. El visitante sigue viendo su dirección.
- Lo que el local no ha escrito sale vacío. Si no está publicado, no está admitido o la base falla, la página sale neutra.
- Los buscadores solo pueden guardarla en el dominio propio del local, en Producción y si el local no dice que no. El dominio se comprueba en la base.
- La red la guarda un minuto y puede servir la anterior hasta cinco más. Un cambio recién publicado tarda eso en verse en la vista previa.
- La foto de la vista previa va firmada y caduca en una hora. Una red que vuelva más tarde a por ella puede encontrarla caducada.

**Dentro de la página** (`site-limpia.js`, que solo viaja en esa respuesta):
- «Reservar» abría el formulario de la muestra: no envía nada y dice «Solicitud preparada». Ahora, sin enlace de reservas ni módulo Reservas, enseña el teléfono y el correo del local. Si no hay ninguno, no hay botón.
- Una sección sin nada del local no enseña solo su título. La sala, el producto y el chef de la muestra no salen como suyos.
- Sin portada propia, sale el nombre del restaurante.

Prueba: `tests/cabecera-local-e2e.mjs`, 18 casos. **Sin probar:** compartir un enlace de verdad en WhatsApp, y una web real con muchos módulos encendidos a la vez.

**Base de datos:** migración `20261217130000_site_hosts.sql`, aplicada en el sandbox.
- `restaurant_site_hosts` guarda el dominio en minúsculas y sin `www`, en modo `test` o `live`.
- `site_for_host` y `site_publication` solo las puede ejecutar el servidor.

**Pruebas:** `tests/site-public-pg.mjs` (8 comprobaciones, Postgres real) y `tests/site-public-ui.mjs` (Chrome), en el CI «servidor-pedidos».

**Antes de Producción, pendiente:**
- Base de datos de Producción.
- `COMMERCE_ALLOW_PRODUCTION` o separar el permiso de «web pública» del de comercio.
- Poner `PLATFORM_HOSTS` y `SITE_HOSTS_ENABLED=1`.
- Añadir los dominios al proyecto de Vercel (fase 3).

**Apagado en 10 segundos:** quitar `SITE_HOSTS_ENABLED` en Vercel.

**Arreglo de pruebas incluido en esta PR:** varias pruebas del servidor (`connect-pg`, FS09, FS13, FS15 y FS16) mezclaban su reloj fijo del 16/12/2026 con la hora real y empezaron a fallar esa noche. Ahora no dependen del día: comprobado ejecutándolas con el reloj adelantado 2 y 40 días.

**Incidente (17/12/2026, 00:20):** el primer `middleware.js` importaba `server/site-host.mjs`. Vercel lo compila a CommonJS, ese import falló y **la portada dio error 500 en Producción y en la Preview** (`MIDDLEWARE_INVOCATION_FAILED`) durante unos minutos.
- Se volvió atrás en Producción a #251 (vuelta atrás de Vercel) y se rehízo el middleware **autocontenido**. Una prueba comprueba que no importa nada y que coincide con `server/site-host.mjs`.
- **Regla desde ahora:** todo cambio de middleware se comprueba en la Preview de la PR (portada con 200) antes de fusionar.
- **Tras fusionar:** deshacer la vuelta atrás en Vercel para que Producción vuelva a seguir a `main`.
