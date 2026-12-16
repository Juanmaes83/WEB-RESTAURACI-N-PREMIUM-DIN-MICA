# Cobro de pedidos con Stripe Connect

**Estado: código y pruebas listos; apagado por defecto. Falta la prueba real en Preview (pasos del propietario abajo).**

Cada restaurante cobra los pedidos de su web en **su propia cuenta de Stripe** (cargos directos). Plan generado con `stripe_implementation_planner`: plataforma SaaS, **Accounts v2** con configuración `merchant`, Stripe cobra sus comisiones al restaurante y **asume las pérdidas** (Managed Risk), panel completo de Stripe para el restaurante.

## Recorrido

1. **Alta** (Studio → Proyecto → «Cobros de pedidos» → «Conectar con Stripe»): `POST /api/connect` crea la cuenta una sola vez por restaurante (`/v2/core/accounts`, `Stripe-Version: 2026-11-18.preview`, clave de idempotencia por restaurante) y abre el formulario alojado de Stripe (`/v2/core/account_links`). Solo el **dueño** del restaurante (token de Supabase).
2. **Vuelta del formulario** (`?cobros=vuelta`): el servidor lee la cuenta en Stripe; puede cobrar si `configuration.merchant.capabilities.card_payments.status` es `active`.
3. **Pedido**: `POST /api/quotes` (presupuesto) → confirmar → `POST /api/orders` crea el pedido (FS11) y abre Checkout **en la cuenta del restaurante** (`Stripe-Account`) con el importe del servidor. Si el restaurante aún no puede cobrar: 409 `restaurant-not-ready`.
4. **Avisos**: `POST /api/payments/events` recibe el webhook de **cuentas conectadas**, verifica la firma sobre el cuerpo original, **relee** la sesión o el cargo en Stripe y lo traduce al contrato FS11: pago completado → cobrado → un solo evento a cocina; sesión caducada → fallido; `charge.refunded` → devolución (el acumulado de Stripe pasa a incrementos). Un aviso de otra cuenta no tiene efecto.

## Archivos

- `server/connect.mjs` (cliente sin dependencias y servicio), rutas en `server/commerce-http.mjs`, `api/connect.js`, `api/payments/events.js`.
- `supabase/migrations/20261216180000_connect_accounts.sql`: `connect_accounts` (el dueño solo lee si ya puede cobrar; el id de la cuenta no se expone al navegador), `connect_get`, `connect_put`, `orders_payment_target` (solo `service_role`).
- `studio-connect.mjs`: bloque «Cobros de pedidos» del Studio.
- Pruebas: `node tests/connect-pg.mjs` → 9/9 (Stripe simulado, Postgres real con todas las migraciones).

## Pasos del propietario para la prueba real (modo de prueba, gratis)

1. **Stripe → Connect** (entorno de prueba): activar Connect para la plataforma y completar el **perfil de plataforma** (modelo SaaS). En **Connect → Configuración → Marca**, poner nombre «Restaurant Studio» (el formulario alojado lo exige).
2. **Clave restringida** `restaurant-studio-preview`: añadir permisos de escritura de **Accounts v2 / Merchant configuration**, **Account Links** y **Checkout Sessions en cuentas conectadas**. Si Stripe no permite alguno, usar una clave restringida nueva solo para Preview.
3. **Stripe → Desarrolladores → Webhooks → Añadir destino** con ámbito **Cuentas conectadas**, eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired` y `charge.refunded`; URL `…/api/payments/events?x-vercel-protection-bypass=<clave>`. Guardar su `whsec_…` en Vercel (Preview, secreta) como `STRIPE_CONNECT_WEBHOOK_SECRET`.
4. **Vercel (Preview)**: `COMMERCE_ENABLED=1` (Config).
5. Publicar el restaurante en Preview con `modules.storefront.locations` configurado, conectar Stripe desde el Studio con los **datos de prueba** de Stripe, y hacer un pedido con la tarjeta 4242 4242 4242 4242.

## Pendiente

- Pantalla de compra del cliente (pasos de FS10 en la web pública): hoy el recorrido se prueba por la API.
- Alta integrada en el Studio (componente embebido de Connect) en lugar del formulario alojado: mejora de experiencia, mismo servidor.
- Comisión de la plataforma por pedido (`application_fee_amount`): decisión de negocio, hoy 0.
