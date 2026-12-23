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
- `server/billing-store-supabase.mjs`: almacenamiento duradero en Supabase (PostgREST, sin dependencias) con la clave secreta del servidor `SUPABASE_SECRET_KEY`, que nunca va al navegador. Aplicar un evento repetido no tiene efecto (clave única en `billing_stripe_events`).
- **Quién puede contratar:** el usuario de Supabase Auth con el que se entra al Studio en modo nube (`?cloud=1`), y solo si es el **dueño** del restaurante (`restaurant_projects.owner_id`). El navegador envía su token; el servidor lo valida con Supabase. Un restaurante ajeno responde igual que uno inexistente (404). Con `BILLING_REQUIRE_MFA=1` exige además segundo factor (`aal2`).
- `server/billing-http.mjs` y `api/billing/{checkout,portal,webhook}.js`: **apagados por defecto**. Responden 503 sin `BILLING_ENABLED=1`, sin una clave `sk_` o `rk_` (fuera de Production, solo de prueba: `_test_`), sin `PUBLIC_BASE_URL` https o sin almacenamiento duradero. En Production exigen además `BILLING_ALLOW_PRODUCTION=1`. Devuelven JSON `{url}` con la página de Stripe.
- `api/billing/sync.js`: al volver de Checkout, el Studio pide al servidor que lea el alta directamente en Stripe (misma comprobación que el webhook: sesión propia, suscripción fresca y producto del catálogo). No depende de que el webhook llegue; el webhook mantiene el estado después (renovaciones, cambios de plan, cancelaciones, impagos).
- Webhook rechazado: la respuesta y los registros de Vercel indican la causa sin mostrar secretos (`secret-missing`, `secret-format`, `signature-missing`, `signature-expired`, `body-empty`, `signature-mismatch`).
- `studio-billing.mjs`: bloque «Plan del restaurante» dentro del panel Proyecto del Studio en modo nube. Muestra el estado (leído de Supabase con RLS: solo el dueño), abre Checkout o el portal, y al volver de Checkout espera a que el webhook confirme; volver no da el pago por hecho.
- `supabase/migrations/20261216130000_billing_saas.sql`: tablas `billing_restaurants`, `billing_operations` y `billing_stripe_events`, y la función `billing_apply` (evento y estado en una transacción, solo `service_role`). **Aplicada en el proyecto de pruebas `rvkfzqdyjclfmnxwmuga`** con autorización del propietario; RLS activado y el navegador solo puede leer el plan de sus restaurantes.

## Pruebas

- `node tests/billing-stripe.mjs` → 15/15 con Stripe y Supabase simulados (incluye cambio de plan desde el portal y confirmación al volver de Checkout): petición reintentada, reintento tras completar, webhook duplicado, webhook antiguo tras uno nuevo, webhook antes de terminar el guardado, desajustes, firma, almacenamiento Supabase, usuario de Supabase, cliente REST y puerta HTTP (solo el dueño contrata).
- `tests/restaurant-cloud-preview-e2e.mjs` comprueba además que el bloque «Plan del restaurante» aparece en el Studio en modo nube.
- **Verificación real en modo de prueba:** se creó con el MCP de Stripe una sesión de Checkout con exactamente los parámetros que genera el código. Stripe la aceptó: `mode=subscription`, 14 días de prueba, `automatic_tax` activado, `client_reference_id` y metadatos propios.

## Ensayo P2 en modo de prueba (23/12/2026) · factura, renovación, impago y devolución

Se ha hecho con el conector de Stripe sobre la cuenta de prueba `acct_1UnFLh5odAZluPeZ` (`livemode: false`). No se han usado claves reales, cobros reales ni Producción, y la Preview no se ha tocado. Para aislarlo todo se creó un reloj de prueba, `clock_1UpcoO5odAZluPeZFoCgWISv`.

| Caso | Qué se hizo | Qué contestó Stripe |
|---|---|---|
| Alta con prueba | Dos clientes ficticios con prueba de 14 días en el plan Básico (49 €/mes): A con la tarjeta `pm_card_visa`, B con `pm_card_chargeCustomerFail` | Las dos suscripciones nacen en `trialing` (`sub_1Upcp45…`, `sub_1Upcp65…`) |
| Factura pagada | Se adelantó el fin de la prueba (`trial_end=now`) | A pasa a `active`. Su factura `AHQY0N7T-0003` sale `paid`: 49,00 €, 1 intento |
| Impago | Lo mismo con B | B pasa a `past_due`. Su factura `AHQY0N7T-0004` queda `open` con 1 intento fallido y el siguiente intento programado: Stripe reintenta solo |
| Devolución | Devolución completa del pago de A (`re_3Upcpc5…`) | `succeeded` por 49,00 €. **La suscripción sigue `active`**: devolver dinero no la cancela |
| Cancelación | Cancelación inmediata de A y B | Las dos pasan a `canceled` |
| Renovación | `billing_cycle_anchor=now` sobre A | Stripe no emitió una factura nueva, porque el ciclo acababa de empezar. Primer intento sin renovación. **Vista el 23/12 por la mañana sin reloj:** suscripción C `sub_1UpjuD5odAZluPeZxR2KS6kv` (cliente ficticio `cus_VrSpBCeOWTuX8T`, 49 €/mes) con el ancla del ciclo 2,5 minutos después del alta y `proration_behavior=none`. Al pasar el ancla, Stripe abrió sola la factura del ciclo `AHQY0N7T-0005` (`billing_reason: subscription_cycle`, periodo nuevo de un mes, 49,00 €) y **la cobró sola** con la tarjeta de prueba una hora después (`paid`, 1 intento). La suscripción quedó `active` todo el rato. Después, C cancelada |

Después, `tests/billing-ciclo-prueba.mjs` (7/7, sin red) pasa esos estados reales por `billingService.handleEvent`, en el orden en que llegarían los webhooks, y comprueba qué acceso queda en el Studio:

- prueba → con acceso;
- factura pagada → con acceso;
- renovación → con acceso, y el aviso repetido no se aplica dos veces;
- impago → `grace` (periodo de gracia);
- cancelación → sin acceso, y un `invoice.paid` antiguo que llegue tarde no lo reabre;
- devolución → se ignora y el acceso no cambia;
- una suscripción ajena → no toca el acceso.

El paso va en el workflow «Facturación SaaS · Stripe (simulado)».

**Lo que queda sin probar o pide decisión:**

- ~~**Renovación real:** está probada en la simulación, pero no en Stripe.~~ **Vista en Stripe de prueba el 23/12** (suscripción C, arriba): factura del ciclo abierta y cobrada sola, suscripción siempre `active`. Lo que `billingService` hace con esos avisos ya está en `tests/billing-ciclo-prueba.mjs`. Sigue sin probar el webhook de punta a punta en la Preview: Stripe no llega a una Preview protegida sin dejarle un enlace de acceso, y ese enlace no se guarda en Stripe.
- **Webhook de punta a punta en la Preview:** ~~no está hecho~~ **(corrección del 23/12, mediodía): sí se probó el 16/12.** En el sandbox, `billing_stripe_events` tiene 7 avisos procesados y `billing_restaurants` una suscripción `active` con acceso, el último del 16/12 a las 13:42 UTC. El endpoint de prueba `we_1UnHXL…` («Facturación SaaS en Preview») sigue activo, pero apunta al alias de una rama antigua (`…-git-c28d43-…`), con el bypass de la Preview dentro de la URL. Los avisos de la renovación del 23/12 no cambian el sandbox, porque eran de clientes ficticios sin restaurante allí. Para repetirlo con el código de hoy, el endpoint debe apuntar a una Preview actual: ver «Lo que necesito de Juan en Stripe».
- **Decisión de Juan: ¿una devolución debe quitar el acceso?** Ahora no lo hace: el acceso solo depende de la suscripción. Recomendación: dejarlo así. Una devolución de cortesía no debe cortar el servicio; si es una baja, se cancela la suscripción en el portal o en el Dashboard.
- **Decisión de Juan: cuánto dura la gracia de un impago.** Lo decide la configuración de reintentos de Stripe («Manage failed payments» en el Dashboard), no el código. Recomendación: 4 reintentos en 2 semanas y luego cancelar la suscripción. Mientras tanto el Studio muestra el aviso de gracia.
- **Limpieza:** las dos suscripciones están canceladas. El conector no puede borrar el reloj de prueba; Stripe lo borra solo hacia el 22/01/2027 (`deletes_after`), y con él los tres clientes ficticios. También se puede borrar antes desde el Dashboard de prueba.

## Observado en la cuenta (por decidir)

- **Managed Payments aparece activado** en la sesión de Checkout (`managed_payments.enabled: true`). En ese modo Stripe actúa como vendedor oficial: asume el IVA y el fraude de las ventas del SaaS. El plan se generó con el modelo clásico y Stripe Tax. Hay que decidir cuál se quiere antes de cobrar de verdad.
- Adaptive Pricing está activado (precio local para compradores de otros países).

## Lo que tiene que hacer el propietario (nunca pegar claves en el chat)

1. En Vercel, **solo en Preview**, estas variables (hechas salvo las dos últimas):
   - `STRIPE_SECRET_KEY`: clave **restringida** de prueba `rk_test_…`;
   - `PUBLIC_BASE_URL`: la URL https de Preview;
   - `BILLING_ENABLED=1`;
   - `SUPABASE_SECRET_KEY` (Secret): clave secreta del proyecto `rvkfzqdyjclfmnxwmuga`;
   - `STRIPE_WEBHOOK_SECRET` (Secret): `whsec_…` del paso 2.
   - `SESSION_SECRET` ya no se usa: se puede borrar.
2. En el Dashboard de Stripe (modo de prueba), crear un endpoint de webhook apuntando a `<PUBLIC_BASE_URL>/api/billing/webhook` con estos eventos:
   - `checkout.session.completed`;
   - `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted` y `customer.subscription.trial_will_end`;
   - `invoice.paid` e `invoice.payment_failed`.
   Si Preview está protegido por Vercel Authentication, Stripe no puede entrar: hace falta el bypass gratuito de «Protection Bypass for Automation» añadido a la URL del webhook.
3. Activar el portal de cliente: Dashboard → Settings → Billing → Customer portal.

## Lo que necesito de Juan en Stripe (23/12/2026, mediodía)

Comprobado en la cuenta de prueba: el portal de cliente está activado (`bpc_1UnHx5…`), pero sin enlaces de privacidad ni de condiciones; hay dos endpoints de webhook de prueba (`/api/payments/events` de Producción, para Connect, y `we_1UnHXL…` de facturación en una Preview antigua).

**Para seguir en modo de prueba (nada de dinero real):**
1. ~~**OK para reapuntar el webhook de prueba `we_1UnHXL…`**~~ **Hecho el 23/12 con el OK de Juan en el chat** (ver «Webhook de punta a punta con el código de hoy»). **Queda para Juan (Muse, 23/12 10:19: no dejarlo guardado sin rotar):** rotar el bypass de la Preview en Vercel → Project Settings → Deployment Protection → «Protection Bypass for Automation» → regenerar (lo hace él; el valor nuevo no se pega en el chat ni en el repo). Después avisa y Claude cambia la URL del endpoint de prueba `we_1UnHXL…` con el valor nuevo, que lee del propio Vercel. Mientras tanto, el bypass viejo sigue guardado en ese endpoint de prueba.
2. **Decisión: ¿una devolución quita el acceso?** Recomendación: no.
3. **Reintentos de los impagos:** elegir y guardarlo tú en el Dashboard → Billing → «Manage failed payments». Recomendación: 4 reintentos en 2 semanas y luego cancelar.
4. **Managed Payments** (Stripe como vendedor oficial: IVA y fraude a su cargo) **o el modelo clásico con Stripe Tax.** Decide antes de vender.
5. **Precios:** 49/99/199 € (catálogo de Stripe) o 19/39/69 € (C08). Hasta que decidas, no se crean precios nuevos.
6. **Logo e icono** de la marca en Stripe (Configuración → Marca); depende del nombre y dominio.

**Para cobrar de verdad (solo tú, en este orden):**
7. Activar la cuenta en modo real: datos de la empresa, identidad y cuenta bancaria. Claude no los introduce.
8. Datos legales de M16 (titular, NIF, dirección): con ellos se ponen los enlaces de privacidad y condiciones en el portal y en Checkout.
9. Con el precio decidido, crear los productos y precios reales (puedo hacerlo yo con tu OK en el chat).
10. Clave restringida real (`rk_live_…`) y secreto del webhook real en Vercel, **solo en Production**, pegados por ti en Vercel, nunca en el chat. Y tu decisión expresa de encender la facturación en Producción (`BILLING_ENABLED` y `BILLING_ALLOW_PRODUCTION`).

## Webhook de punta a punta con el código de hoy (23/12/2026, mediodía)

- **OK de Juan en el chat:** «Sí, reapúntalo».
- **Preview fija:** rama `ensayo/facturacion-23-12` (el código de `main` `a95082a` más un commit vacío, porque Vercel no despliega una rama nueva sobre el mismo commit que `main`). Alias `restaurant-class20-review-git-ea5e89-…`. **La rama se queda** como destino fijo del webhook de prueba: si se borra, Stripe empieza a acumular fallos.
- **Endpoint de prueba `we_1UnHXL…`** reapuntado a `<alias>/api/billing/webhook`, con el mismo bypass que ya tenía. Sin firma responde 400 `signature-missing`: llega a la función.
- **Recorrido con Casa Prueba** (`e5a13000-…ca5a`), cliente ficticio `cus_VrUZRsHI3SDnzO`, Básico con 14 días de prueba:
  - alta → Stripe avisa → el sandbox guarda Casa Prueba `trialing` con acceso **activado**;
  - cancelación → `canceled` con acceso **desactivado**;
  - 3 avisos procesados (7 → 10), con la firma verificada y la suscripción releída en Stripe.
- **Retirado:** la fila de Casa Prueba en `billing_restaurants` y los 3 avisos del ensayo en `billing_stripe_events`. La suscripción quedó cancelada en Stripe.
- **Sin probar:** el alta desde el botón del Studio (Checkout), porque pide la sesión de un dueño. Lo hace Juan iniciando sesión.

## Siguiente

1. Prueba completa en Preview con la tarjeta 4242 4242 4242 4242.
2. Connect: alta de restaurantes con Accounts v2 y onboarding integrado. Después, FS11 con cargos directos.
3. Extras por uso (mensajes, generación de contenido) con contadores de Billing.

## Embudo de pago (16 dic 2026)

- Página de pago: `locale: es`, marca provisional «Restaurant Studio» (colores del Studio, `branding_settings`), `billing_address_collection: auto` (solo los datos que el impuesto necesita). Probado en modo de prueba con el MCP de Stripe.
- Con **Managed Payments** activado Stripe no admite `custom_text` ni `automatic_tax.address_collection_precision`: el mensaje «hoy 0 €, cancela cuando quieras» va en el Studio, junto al botón.
- Portal: un cambio de plan durante la prueba **mantiene la prueba** (`trial_update_behavior: continue_trial`); cabecera «Restaurant Studio · Tu plan, facturas y tarjeta».
- Pendiente del propietario: logo e icono (Configuración → Marca en Stripe) y decidir Managed Payments.

## Studio · cambio de restaurante (16 dic 2026)

- `studio-restaurants.mjs`: selector «Cambiar de restaurante» en la cabecera del Studio (modo nube), visible desde cualquier panel; guarda antes de salir. Escape cierra solo la lista.
- La lista de inicio y el selector muestran el plan de cada restaurante y la última edición; si dos se llaman igual, también la fecha de creación. Los botones de creación dicen «Nuevo restaurante · plantilla …».
- Los botones de Plan y del selector se anclan bajo `#studio`, porque la regla `#studio button` los dejaba blanco sobre blanco.

## Decisión del propietario (16 dic 2026)

- **Managed Payments: sí.** Stripe (Link) actúa como vendedor oficial de las cuotas del SaaS: gestiona IVA, fraude y disputas. Consecuencia aceptada: la pasarela muestra la marca de Link y no admite texto propio junto al botón; el mensaje «hoy 0 €» va en el Studio.
