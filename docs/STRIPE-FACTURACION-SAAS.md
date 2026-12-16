# Stripe · Facturación del SaaS a los restaurantes (16/12/2026)

## Plan (generado con `stripe_implementation_planner`, modo de prueba)

Cuenta de la plataforma: `acct_1UnFLh5odAZluPeZ` (**solo modo de prueba**). Productos pedidos: Billing, Connect e Invoicing.

| Pieza | Decisión | Estado |
|---|---|---|
| Cobro del SaaS a cada restaurante | Billing con **Checkout alojado**, prueba gratuita de 14 días con tarjeta, portal de cliente y recobro automático | **Código en esta rama** |
| IVA | Stripe Tax: precios sin IVA (`exclusive`) y `txcd_10103001` (SaaS para empresas), confirmado por el propietario | Configurado en la cuenta |
| Cobros del restaurante a sus clientes | Connect **SaaS con cargos directos**: cuentas **Accounts v2** con `configuration.merchant`, onboarding integrado y Dashboard completo. Precios, fraude y pérdidas los gestiona Stripe. Comisión opcional con `application_fee_amount` | Siguiente PR (FS11 y fichas 41, 43, 44, 45) |
| Servicios puntuales (campañas, diseño) | Invoicing desde el Dashboard con plantilla de marca, página de pago alojada con recordatorios y transferencia SEPA. Sincronización por webhooks | Sin código: se puede usar ya desde el Dashboard |

## Catálogo en modo de prueba

| Producto | Precio mensual (sin IVA) | Price |
|---|---|---|
| `rubik-plan-basico` · Restaurant Studio · Básico | 49 € | `price_1UnFo65odAZluPeZMlHD7pQU` |
| `rubik-plan-pro` · Restaurant Studio · Pro | 99 € | `price_1UnFo65odAZluPeZtJrjaTDm` |
| `rubik-plan-premium` · Restaurant Studio · Premium | 199 € | `price_1UnFo75odAZluPeZMexdvL5X` |

El código busca el precio vigente con el `default_price` del producto: para cambiar un precio basta con crear uno nuevo y marcarlo por defecto.

## Código

- `server/stripe-rest.mjs`: cliente REST mínimo **sin dependencias** (el repositorio no tiene `package.json`). Envía Idempotency-Key en cada escritura y no fija una versión de API inventada (usa `STRIPE_API_VERSION` si se configura). Verifica la firma del webhook sobre el cuerpo original, con HMAC, tolerancia de 300 s y comparación en tiempo constante. Se puede sustituir por el SDK oficial sin cambiar `billing.mjs`.
- `server/billing.mjs`: `startCheckout`, `openPortal` y `handleEvent`. Cada operación se guarda antes de llamar a Stripe y se reenvía con los mismos parámetros. En los webhooks, la suscripción se vuelve a leer de Stripe, se comprueba la referencia propia y el producto, y el evento se marca procesado en la misma operación. Si el registro aún no está listo, responde 500 para que Stripe reintente.
- `server/session.mjs`: verifica la cookie `rs_session`. La emisión, con inicio de sesión y segundo factor, corresponde a la ficha 05. Solo el propietario o el responsable pueden contratar.
- `server/billing-http.mjs` y `api/billing/{checkout,portal,webhook}.js`: **apagados por defecto**. Responden 503 sin `BILLING_ENABLED=1`, sin una clave `sk_` o `rk_` (fuera de Production, solo de prueba: `_test_`) o **sin almacenamiento duradero**, que hoy no existe (llega con la ficha 05). En Production exigen además `BILLING_ALLOW_PRODUCTION=1`.
- `supabase/candidates/billing-saas.sql`: tablas y la función `billing_apply` (evento y estado en una transacción). **Sin aplicar.**

## Pruebas

- `node tests/billing-stripe.mjs` → 11/11 con Stripe simulado: petición reintentada, reintento tras completar, webhook duplicado, webhook antiguo tras uno nuevo, webhook antes de terminar el guardado, desajustes, firma, sesión y cliente REST.
- **Verificación real en modo de prueba:** se creó con el MCP de Stripe una sesión de Checkout con exactamente los parámetros que genera el código. Stripe la aceptó: `mode=subscription`, 14 días de prueba, `automatic_tax` activado, `client_reference_id` y metadatos propios.

## Observado en la cuenta (por decidir)

- **Managed Payments aparece activado** en la sesión de Checkout (`managed_payments.enabled: true`). En ese modo Stripe actúa como vendedor oficial: asume el IVA y el fraude de las ventas del SaaS. El plan se generó con el modelo clásico y Stripe Tax. Hay que decidir cuál se quiere antes de cobrar de verdad.
- Adaptive Pricing está activado (precio local para compradores de otros países).

## Lo que tiene que hacer el propietario (nunca pegar claves en el chat)

1. En Vercel, **solo en Preview**, añadir las variables:
   - `STRIPE_SECRET_KEY`: clave **restringida** de prueba `rk_test_…` con Checkout Sessions (escritura), Products y Prices (lectura), Subscriptions (lectura) y Customer portal (escritura);
   - `SESSION_SECRET`: 32 o más caracteres aleatorios;
   - `PUBLIC_BASE_URL`: la URL https de Preview;
   - `BILLING_ENABLED=1`.
2. En el Dashboard de Stripe (modo de prueba), crear un endpoint de webhook apuntando a `<PUBLIC_BASE_URL>/api/billing/webhook` con los eventos siguientes, y guardar su secreto en `STRIPE_WEBHOOK_SECRET`:
   - `checkout.session.completed`;
   - `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted` y `customer.subscription.trial_will_end`;
   - `invoice.paid` e `invoice.payment_failed`.
3. Activar el portal de cliente: Dashboard → Settings → Billing → Customer portal.
4. Dar acceso al proyecto Supabase `rvkfzqdyjclfmnxwmuga` (el conector actual no tiene permiso) y autorizar que se aplique el SQL candidato en una base de pruebas.

## Siguiente

1. Ficha 05: inicio de sesión del personal con segundo factor (emite `rs_session`) y adaptador Supabase del almacenamiento. Con eso, las rutas dejan de responder 503 en Preview.
2. Connect: alta de restaurantes con Accounts v2 y onboarding integrado. Después, FS11 con cargos directos.
3. Extras por uso (mensajes, generación de contenido) con contadores de Billing.
